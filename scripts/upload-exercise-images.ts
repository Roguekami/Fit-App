#!/usr/bin/env node
// Uploads the exercise catalogue images into Supabase Storage.
//
// Reads scripts/data/exercise-seed.json, downloads each exercise's source images
// from free-exercise-db (see scripts/data/SOURCES.md) and puts them in the public
// `exercise-images` bucket at <slug>/0.jpg and <slug>/1.jpg. Those same paths are
// what the seed file carries in image_paths, so this script and seed-exercises.ts
// have to agree on them; both take them from the seed file rather than recomputing.
//
// Reruns are cheap: anything already in the bucket is skipped, so a failed run can
// just be repeated. Pass --force to re-upload regardless.
//
// Needs SUPABASE_SERVICE_ROLE_KEY in .env. Creating a bucket is an admin action.
//
// Usage:
//   npm run seed:exercise-images [-- --force]

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const BUCKET = 'exercise-images'
const RAW_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises'
const CONCURRENCY = 6

type SeedRow = {
  name: string
  image_paths: string[]
  source_images: string[]
}

type Outcome = { path: string; status: 'uploaded' | 'skipped' | 'failed'; reason?: string }

main().catch((err) => {
  console.error(err?.message ?? err)
  process.exitCode = 1
})

async function main() {
  const force = process.argv.slice(2).includes('--force')
  const admin = adminClient()
  const rows = readSeed()

  await ensureBucket(admin)

  // One listing per exercise folder rather than per file: 120 calls instead of 240,
  // and it is the only way the storage API will tell us what is already there.
  const existing = force ? new Set<string>() : await listExisting(admin, rows)
  if (!force) console.log(`${existing.size} file(s) already in ${BUCKET}, those will be skipped.`)

  const jobs: { row: SeedRow; storagePath: string; sourcePath: string }[] = []
  for (const row of rows) {
    row.image_paths.forEach((storagePath, i) => {
      const sourcePath = row.source_images[i]
      if (sourcePath) jobs.push({ row, storagePath, sourcePath })
    })
  }

  console.log(`${jobs.length} image(s) to consider across ${rows.length} exercises.\n`)

  const results: Outcome[] = []
  let done = 0
  await pool(jobs, CONCURRENCY, async (job) => {
    const result = existing.has(job.storagePath)
      ? ({ path: job.storagePath, status: 'skipped' } as Outcome)
      : await upload(admin, job.sourcePath, job.storagePath)
    results.push(result)
    done++
    if (result.status === 'failed') {
      console.log(`  [${done}/${jobs.length}] FAILED ${job.storagePath}: ${result.reason}`)
    } else if (done % 20 === 0 || done === jobs.length) {
      console.log(`  [${done}/${jobs.length}] ...`)
    }
  })

  const by = (s: Outcome['status']) => results.filter((r) => r.status === s)
  console.log()
  console.log(`uploaded: ${by('uploaded').length}`)
  console.log(`skipped:  ${by('skipped').length}`)
  console.log(`failed:   ${by('failed').length}`)

  const failures = by('failed')
  if (failures.length) {
    console.log('\nFailures:')
    for (const f of failures) console.log(`  ${f.path}: ${f.reason}`)
    process.exitCode = 1
  }
}

async function ensureBucket(admin: SupabaseClient) {
  const { data, error } = await admin.storage.getBucket(BUCKET)
  if (data && !error) {
    if (!data.public) {
      throw new Error(
        `Bucket "${BUCKET}" exists but is private. The app reads these images without ` +
          `auth, so make it public in the dashboard (Storage -> ${BUCKET} -> Settings).`,
      )
    }
    console.log(`Bucket "${BUCKET}" already exists and is public.`)
    return
  }

  const { error: createError } = await admin.storage.createBucket(BUCKET, {
    public: true,
    allowedMimeTypes: ['image/jpeg'],
  })
  if (createError) throw new Error(`createBucket failed: ${createError.message}`)
  console.log(`Created public bucket "${BUCKET}".`)
}

async function listExisting(admin: SupabaseClient, rows: SeedRow[]) {
  const found = new Set<string>()
  const folders = [...new Set(rows.flatMap((r) => r.image_paths.map((p) => p.split('/')[0])))]

  await pool(folders, CONCURRENCY, async (folder) => {
    const { data, error } = await admin.storage.from(BUCKET).list(folder, { limit: 100 })
    // A folder that does not exist yet simply lists empty, so an error here is a real
    // problem and worth surfacing rather than silently re-uploading everything.
    if (error) throw new Error(`list ${folder} failed: ${error.message}`)
    for (const entry of data ?? []) found.add(`${folder}/${entry.name}`)
  })

  return found
}

async function upload(
  admin: SupabaseClient,
  sourcePath: string,
  storagePath: string,
): Promise<Outcome> {
  try {
    const res = await fetch(`${RAW_BASE}/${encodeURI(sourcePath)}`)
    if (!res.ok) {
      return { path: storagePath, status: 'failed', reason: `download HTTP ${res.status}` }
    }
    const body = new Uint8Array(await res.arrayBuffer())
    if (body.byteLength === 0) {
      return { path: storagePath, status: 'failed', reason: 'downloaded 0 bytes' }
    }

    const { error } = await admin.storage.from(BUCKET).upload(storagePath, body, {
      contentType: 'image/jpeg',
      upsert: true,
    })
    if (error) return { path: storagePath, status: 'failed', reason: `upload: ${error.message}` }

    return { path: storagePath, status: 'uploaded' }
  } catch (err: unknown) {
    const reason = err instanceof Error ? err.message : String(err)
    return { path: storagePath, status: 'failed', reason }
  }
}

async function pool<T>(items: T[], size: number, worker: (item: T) => Promise<void>) {
  let cursor = 0
  const runners = Array.from({ length: Math.min(size, items.length) }, async () => {
    while (cursor < items.length) {
      const item = items[cursor++]
      await worker(item)
    }
  })
  await Promise.all(runners)
}

function readSeed(): SeedRow[] {
  const path = join(here(), 'data', 'exercise-seed.json')
  const rows = JSON.parse(readFileSync(path, 'utf8')) as SeedRow[]
  if (!Array.isArray(rows) || rows.length === 0) throw new Error(`${path} is empty.`)
  return rows
}

function adminClient() {
  const env = loadEnv()
  const url = env.EXPO_PUBLIC_SUPABASE_URL
  const serviceRole = env.SUPABASE_SERVICE_ROLE_KEY
  if (!url) throw new Error('EXPO_PUBLIC_SUPABASE_URL is missing from .env.')
  if (!serviceRole) throw new Error('SUPABASE_SERVICE_ROLE_KEY is missing from .env.')
  return createClient(url, serviceRole, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

function loadEnv() {
  const envPath = join(here(), '..', '.env')
  try {
    return Object.fromEntries(
      readFileSync(envPath, 'utf8')
        .split(/\r?\n/)
        .filter((line) => line && !line.startsWith('#') && line.includes('='))
        .map((line) => {
          const i = line.indexOf('=')
          return [line.slice(0, i).trim(), line.slice(i + 1).trim()]
        }),
    )
  } catch {
    throw new Error(`Could not read ${envPath}. Create it first with your Supabase keys.`)
  }
}

function here() {
  return dirname(fileURLToPath(import.meta.url))
}
