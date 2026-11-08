#!/usr/bin/env node
// Dev-only helper: signs a test account in without an email ever being sent.
//
// Why this exists: the app is passwordless (signInWithOtp), and Resend in
// sandbox mode only delivers to the address the Resend account was created
// with. The app's own "Send code" therefore fails for every other address, and
// you never even reach the verification screen. This goes around the mail
// provider entirely by minting the code server-side with the service role key.
//
// What it does:
//   1. Creates the user if it does not exist, already email-confirmed.
//   2. Mints a magic link for it, printing both the 6-digit OTP and the link.
//
// Two ways to use the output, in order of reliability on a real phone:
//
//   A. The action link. Send it to the phone (chat app, notes, whatever) and
//      tap it. Supabase verifies it and redirects into the app, which turns it
//      into a session. Works for ANY address, including fake ones.
//   B. The 6-digit code, typed into the verification screen in the app. Only
//      works for an address Resend can deliver to, because reaching that
//      screen requires the app's own signInWithOtp to have succeeded first.
//
// The redirect target must be on Supabase's allow list:
//   Authentication -> URL Configuration -> Redirect URLs
// Run the app in dev and it logs the exact string: "[oauth] redirectTo =".
// Dev build: fitapp://auth-callback. Expo Go: exp://<lan-ip>:8081/--/auth-callback.
//
// Needs SUPABASE_SERVICE_ROLE_KEY in .env. That key bypasses RLS, so NEVER
// prefix it with EXPO_PUBLIC_ and never commit it.
//
// Usage:
//   npm run otp -- <email> [--redirect=<url>] [--dob=YYYY-MM-DD] [--delete]
//
//   --delete   removes the user instead, so a signup path can be re-run from
//              scratch. Deletes the auth user; the profiles row goes with it
//              if the foreign key cascades. Only accepts a test address:
//              @example.com, or one containing "+test".

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { createClient } from '@supabase/supabase-js'

const DEFAULT_REDIRECT = 'fitapp://auth-callback'

main().catch((err) => {
  console.error(err?.message ?? err)
  process.exitCode = 1
})

async function main() {
  const args = process.argv.slice(2)
  const email = args.find((a) => !a.startsWith('--'))
  const flag = (name) => {
    const hit = args.find((a) => a === `--${name}` || a.startsWith(`--${name}=`))
    if (!hit) return undefined
    const eq = hit.indexOf('=')
    return eq === -1 ? true : hit.slice(eq + 1)
  }

  if (!email) {
    throw new Error('Usage: npm run otp -- <email> [--redirect=<url>] [--dob=YYYY-MM-DD] [--delete]')
  }

  const dob = typeof flag('dob') === 'string' ? flag('dob') : undefined
  const redirectTo = typeof flag('redirect') === 'string' ? flag('redirect') : DEFAULT_REDIRECT
  const admin = adminClient()

  if (flag('delete')) {
    // Deleting is irreversible, so it is restricted to addresses that are
    // obviously throwaway. A real account can still be removed by hand from
    // Auth -> Users in the dashboard.
    if (!isDeletable(email)) {
      throw new Error(
        `Refusing to delete ${email}.\n\n` +
          '--delete only accepts a test address: one ending in @example.com,\n' +
          'or one containing "+test" (e.g. you+test1@gmail.com).\n\n' +
          'Delete anything else from the Supabase dashboard: Auth -> Users.',
      )
    }

    const existing = await findUserByEmail(admin, email)
    if (!existing) {
      console.log(`\nNo user with ${email}. Nothing to delete.\n`)
      return
    }
    const { error } = await admin.auth.admin.deleteUser(existing.id)
    if (error) throw new Error(`deleteUser failed: ${error.message}`)
    console.log()
    console.log(box([`Deleted ${email}.`, '', 'The next signup with this address starts clean.']))
    console.log()
    return
  }

  // Create the user up front so the magic link below always has a target:
  // generateLink({ type: 'magiclink' }) fails on an address with no user.
  let user = await findUserByEmail(admin, email)
  let created = false
  if (!user) {
    const { data, error } = await admin.auth.admin.createUser({
      email,
      email_confirm: true,
      ...(dob ? { user_metadata: { date_of_birth: dob } } : {}),
    })
    if (error) throw new Error(`createUser failed: ${error.message}`)
    user = data.user
    created = true
  }

  const { data, error } = await admin.auth.admin.generateLink({
    type: 'magiclink',
    email,
    options: { redirectTo },
  })
  if (error) throw new Error(`generateLink failed: ${error.message}`)

  const otp = data?.properties?.email_otp
  const link = data?.properties?.action_link
  if (!otp || !link) throw new Error('No email_otp / action_link in the response.')

  console.log()
  console.log(
    box([
      `${created ? 'Created' : 'Found'} ${email}`,
      `user id: ${user.id}`,
      '',
      `code:  ${otp}`,
    ]),
  )
  console.log()
  console.log('A. Open this on the phone (no email involved, any address works):')
  console.log()
  console.log(`   ${link}`)
  console.log()
  console.log(`   It redirects to ${redirectTo}, which has to be on the`)
  console.log('   Redirect URLs allow list or the link lands on an error page.')
  console.log()
  console.log('B. Or type the code above into the verification screen in the app.')
  console.log('   That only works for the address Resend can deliver to, since')
  console.log('   the app has to reach that screen first.')
  console.log()
  console.log('Links and codes are single-use and expire; re-run for a fresh one.')
  console.log()
  if (created && !dob) {
    console.log('This user has no date_of_birth, so the profile gate routes it to')
    console.log('the 8 questions after sign-in. That is the flow worth testing.')
    console.log()
  }
}

function adminClient() {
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
  return createClient(url, serviceRole, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

function loadEnv() {
  const envPath = join(dirname(fileURLToPath(import.meta.url)), '..', '.env')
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

function isDeletable(email) {
  const target = email.toLowerCase()
  return target.endsWith('@example.com') || target.includes('+test')
}

async function findUserByEmail(admin, email) {
  // listUsers has no email filter; pull a page and scan. Fine for dev scale.
  const target = email.toLowerCase()
  for (let page = 1; page <= 10; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 })
    if (error) throw new Error(`listUsers failed: ${error.message}`)
    const hit = data.users.find((u) => u.email?.toLowerCase() === target)
    if (hit) return hit
    if (data.users.length < 200) return null
  }
  return null
}

function box(lines) {
  const width = Math.max(...lines.map((l) => l.length)) + 4
  const bar = (l, r) => l + '─'.repeat(width) + r
  return [
    bar('┌', '┐'),
    ...lines.map((l) => '│  ' + l.padEnd(width - 2, ' ') + '│'),
    bar('└', '┘'),
  ].join('\n')
}
