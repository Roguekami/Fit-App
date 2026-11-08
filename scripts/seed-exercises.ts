#!/usr/bin/env node
// Seeds public.exercises from the curated catalogue in scripts/data/exercise-seed.json.
//
// The seed file is derived from free-exercise-db; scripts/data/SOURCES.md records the
// provenance, the licence and what we changed. Images live in Supabase Storage and are
// put there by scripts/upload-exercise-images.ts, which must run first: this script
// refuses any row whose image_paths are empty.
//
// Safety rules this script keeps to:
//   - Every row is validated BEFORE anything is written. One bad row and nothing goes in.
//   - Upserts on `name`, which is unique, so rerunning updates instead of duplicating.
//   - Never deletes. Rows already in the table that are not in the seed file are left
//     exactly as they are.
//
// loaded_areas is the field worth being careful about: it drives injury flagging, so a
// missing joint means we recommend an exercise to someone it could hurt. It is validated
// as non-empty and strictly against the body_area enum, but the values themselves are a
// judgement call made in the seed file, not something this script can check.
//
// Needs SUPABASE_SERVICE_ROLE_KEY in .env. That key bypasses RLS, so NEVER prefix it
// with EXPO_PUBLIC_ and never commit it.
//
// Usage:
//   npm run seed:exercises -- --dry-run    validate and summarise, write nothing
//   npm run seed:exercises                 validate, then upsert

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { createClient } from '@supabase/supabase-js'
import type { Database } from '../src/types/database.types'

type ExerciseInsert = Database['public']['Tables']['exercises']['Insert']
type Category = Database['public']['Enums']['exercise_category']
type Pattern = Database['public']['Enums']['movement_pattern']
type BodyArea = Database['public']['Enums']['body_area']
type Difficulty = Database['public']['Enums']['exercise_difficulty']

// Kept in step with the database enums by hand, the same way database.types.ts is:
// type generation does not run on Windows here. If a migration adds an enum value,
// add it in both places.
const CATEGORIES: Category[] = ['push', 'pull', 'legs', 'core', 'cardio', 'full_body']
const PATTERNS: Pattern[] = [
  'hinge',
  'squat',
  'push_horizontal',
  'push_vertical',
  'pull_horizontal',
  'pull_vertical',
  'carry',
  'lunge',
  'rotation',
  'isolation',
  'core',
]
const BODY_AREAS: BodyArea[] = [
  'knee',
  'hip',
  'ankle',
  'foot',
  'lower_back',
  'upper_back',
  'neck',
  'shoulder',
  'elbow',
  'wrist',
  'chest',
  'abs_core',
  'hamstring',
  'groin',
  'calf',
  'shin',
  'biceps',
  'triceps',
  'forearm',
  'trapezius',
  'lats',
  'obliques',
  'glutes',
  'quads',
  'hand',
  'other',
]
const DIFFICULTIES: Difficulty[] = ['beginner', 'intermediate', 'advanced']

const MIN_CUES = 3
const MAX_CUES = 5
const CHUNK = 40

// The shape on disk. source_id and source_images are for traceability and for the image
// uploader; neither is a column on public.exercises, so both are dropped before writing.
type SeedRow = ExerciseInsert & {
  source_id: string
  source_images: string[]
}

main().catch((err) => {
  console.error(err?.message ?? err)
  process.exitCode = 1
})

async function main() {
  const dryRun = process.argv.slice(2).includes('--dry-run')
  const rows = readSeed()

  const failures = validate(rows)
  if (failures.length) {
    console.error(`\n${failures.length} validation failure(s). Nothing was written.\n`)
    for (const f of failures) console.error(`  - ${f}`)
    process.exitCode = 1
    return
  }
  console.log(`${rows.length} row(s) validated.`)
  summarise(rows)

  if (dryRun) {
    console.log('\n--dry-run: nothing written.')
    return
  }

  const admin = createClient(...adminArgs())
  const payload: ExerciseInsert[] = rows.map(({ source_id, source_images, ...row }) => row)

  let written = 0
  for (let i = 0; i < payload.length; i += CHUNK) {
    const slice = payload.slice(i, i + CHUNK)
    const { error } = await admin
      .from('exercises')
      .upsert(slice, { onConflict: 'name', ignoreDuplicates: false })
    if (error) throw new Error(`upsert failed at row ${i + 1}: ${error.message}`)
    written += slice.length
    console.log(`  upserted ${written}/${payload.length}`)
  }

  const { count, error: countError } = await admin
    .from('exercises')
    .select('*', { count: 'exact', head: true })
  if (countError) throw new Error(`count failed: ${countError.message}`)

  console.log(`\nDone. ${written} row(s) upserted. public.exercises now holds ${count} row(s).`)
  console.log('No rows were deleted.')
}

function validate(rows: SeedRow[]) {
  const failures: string[] = []
  const names = new Set<string>()

  rows.forEach((row, i) => {
    const at = `row ${i + 1} (${row.name ?? 'unnamed'})`
    const bad = (msg: string) => failures.push(`${at}: ${msg}`)

    if (!row.name || !row.name.trim()) bad('missing name')
    else if (names.has(row.name)) bad('duplicate name, the upsert would collide with itself')
    else names.add(row.name)

    if (!CATEGORIES.includes(row.category)) bad(`invalid category "${row.category}"`)
    if (!PATTERNS.includes(row.movement_pattern)) {
      bad(`invalid movement_pattern "${row.movement_pattern}"`)
    }
    if (!row.difficulty || !DIFFICULTIES.includes(row.difficulty)) {
      bad(`invalid difficulty "${row.difficulty}"`)
    }

    if (!row.equipment?.length) bad('equipment is empty')

    // Safety critical: an exercise with no loaded areas is invisible to injury
    // filtering, so it would be offered to everyone regardless of their injuries.
    if (!row.loaded_areas?.length) bad('loaded_areas is empty')
    for (const area of row.loaded_areas ?? []) {
      if (!BODY_AREAS.includes(area)) bad(`invalid body_area "${area}"`)
    }

    const cues = row.cues ?? []
    if (cues.length < MIN_CUES || cues.length > MAX_CUES) {
      bad(`${cues.length} cues, expected ${MIN_CUES}-${MAX_CUES}`)
    }

    // image_paths empty means the uploader has not run, or ran and failed for this
    // exercise. Either way the library screen would render a blank card.
    if (!row.image_paths?.length) bad('image_paths is empty, run the image upload first')
  })

  return failures
}

function summarise(rows: SeedRow[]) {
  const tally = (pick: (r: SeedRow) => string | string[]) => {
    const counts: Record<string, number> = {}
    for (const row of rows) {
      for (const key of [pick(row)].flat()) counts[key] = (counts[key] ?? 0) + 1
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1])
  }

  const show = (label: string, entries: [string, number][]) => {
    console.log(`\n${label}`)
    for (const [key, n] of entries) console.log(`  ${key.padEnd(18)} ${n}`)
  }

  show('by movement_pattern', tally((r) => r.movement_pattern))
  show('by difficulty', tally((r) => r.difficulty ?? 'unset'))
  show('by category', tally((r) => r.category))
  show('by equipment', tally((r) => r.equipment ?? []))
}

function readSeed(): SeedRow[] {
  const path = join(here(), 'data', 'exercise-seed.json')
  let parsed: unknown
  try {
    parsed = JSON.parse(readFileSync(path, 'utf8'))
  } catch (err: unknown) {
    throw new Error(`Could not read ${path}: ${err instanceof Error ? err.message : String(err)}`)
  }
  if (!Array.isArray(parsed) || parsed.length === 0) throw new Error(`${path} is empty.`)
  return parsed as SeedRow[]
}

function adminArgs(): [string, string, { auth: { autoRefreshToken: false; persistSession: false } }] {
  const env = loadEnv()
  const url = env.EXPO_PUBLIC_SUPABASE_URL
  const serviceRole = env.SUPABASE_SERVICE_ROLE_KEY
  if (!url) throw new Error('EXPO_PUBLIC_SUPABASE_URL is missing from .env.')
  if (!serviceRole) {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY is missing from .env.\n\n' +
        'Get it from the Supabase dashboard:\n' +
        '  https://supabase.com/dashboard/project/_/settings/api-keys\n' +
        '  -> "service_role" row -> Reveal -> copy.\n\n' +
        'Add this exact line to .env (no EXPO_PUBLIC_ prefix, which would ship\n' +
        'the key to the mobile app):\n\n' +
        '  SUPABASE_SERVICE_ROLE_KEY=<paste-here>\n',
    )
  }
  return [url, serviceRole, { auth: { autoRefreshToken: false, persistSession: false } }]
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
