#!/usr/bin/env node
// Dev-only helper: unblocks a Supabase signup without needing to receive the
// confirmation email. Three cases, in priority order:
//
//   1. New email  → generateLink({type:'signup'}) → prints a 6-digit OTP for
//      the app's verification screen.
//   2. Existing unconfirmed  → admin-confirms the user directly, no OTP needed.
//      You just sign in with the password.
//   3. Existing confirmed  → prints a reminder to sign in with the password.
//
// Needs SUPABASE_SERVICE_ROLE_KEY in .env. That key bypasses RLS, so NEVER
// prefix it with EXPO_PUBLIC_ and never commit it.
//
// Usage:
//   npm run otp -- <email> [password] [YYYY-MM-DD]
//
// Omit the password and a strong policy-compliant one is generated and printed.
// That avoids quoting special characters through PowerShell, where $ ` & | < >
// are metacharacters that would silently mangle what you typed.

import { readFileSync } from 'node:fs'
import { randomInt } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { createClient } from '@supabase/supabase-js'

main().catch((err) => {
  console.error(err?.message ?? err)
  process.exitCode = 1
})

async function main() {
  const [email, ...rest] = process.argv.slice(2)
  if (!email) {
    throw new Error('Usage: npm run otp -- <email> [password] [YYYY-MM-DD]')
  }

  // A trailing YYYY-MM-DD is the dob; anything else in that slot is the
  // password. Both are optional and order-independent in practice.
  const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v ?? '')
  const dob = rest.find(isDate)
  const supplied = rest.find((v) => !isDate(v))
  const generated = supplied ? null : generatePassword()
  const password = supplied ?? generated

  const env = loadEnv()
  const url = env.EXPO_PUBLIC_SUPABASE_URL
  const serviceRole = env.SUPABASE_SERVICE_ROLE_KEY
  if (!url) throw new Error('EXPO_PUBLIC_SUPABASE_URL is missing from .env.')
  if (!serviceRole) {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY is missing from .env.\n\n' +
        'Get it from the Supabase dashboard:\n' +
        '  https://supabase.com/dashboard/project/_/settings/api-keys\n' +
        '  → "service_role" row → Reveal → copy.\n\n' +
        'Add this exact line to .env (no EXPO_PUBLIC_ prefix — that would ship\n' +
        'the key to the mobile app):\n\n' +
        '  SUPABASE_SERVICE_ROLE_KEY=<paste-here>\n',
    )
  }

  const admin = createClient(url, serviceRole, {
    auth: { autoRefreshToken: false, persistSession: false },
  })

  // Try the new-user path first.
  const { data, error } = await admin.auth.admin.generateLink({
    type: 'signup',
    email,
    password,
    options: dob ? { data: { date_of_birth: dob } } : undefined,
  })

  if (!error) {
    const otp = data?.properties?.email_otp
    if (!otp) throw new Error('No email_otp in the response.')
    printNewSignup(email, otp, generated)
    return
  }

  // The admin API gives no stable error code for "already exists", so match the
  // message. Any other error bubbles up to the catch.
  if (!/already (been )?registered|already exists/i.test(error.message)) {
    throw new Error(`generateLink failed: ${error.message}`)
  }

  // Existing user — look them up and resolve by confirmation state.
  const user = await findUserByEmail(admin, email)
  if (!user) {
    throw new Error(
      `Supabase says this email is registered, but it isn't on the first\n` +
        `page of users. Open Auth → Users in the dashboard to confirm it by hand.`,
    )
  }

  if (user.email_confirmed_at) {
    printAlreadyConfirmed(email)
    return
  }

  // Admin-confirm the unconfirmed user. Also update the password in case this
  // run's password differs from the one they used in the app.
  const { error: updErr } = await admin.auth.admin.updateUserById(user.id, {
    email_confirm: true,
    password,
    ...(dob ? { user_metadata: { ...user.user_metadata, date_of_birth: dob } } : {}),
  })
  if (updErr) throw new Error(`updateUserById failed: ${updErr.message}`)

  printAdminConfirmed(email, generated)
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
  const bar = (ch) => ch + '─'.repeat(width) + ch
  return [
    bar('┌').replace('┌', '┌').replace(/.$/, '┐'),
    ...lines.map((l) => '│  ' + l.padEnd(width - 2, ' ') + '│'),
    bar('└').replace('└', '└').replace(/.$/, '┘'),
  ].join('\n')
}

function generatePassword() {
  // Guarantees one of each required class, then shuffles so the classes do not
  // sit in predictable positions. Ambiguous glyphs (l/1/O/0) are left out so
  // the printed password is easy to retype into the app by hand.
  const lower = 'abcdefghijkmnpqrstuvwxyz'
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const digit = '23456789'
  const special = '!@#$%^&*?+='
  const pick = (set) => set[randomInt(set.length)]
  const chars = [pick(lower), pick(upper), pick(digit), pick(special)]
  const all = lower + upper + digit + special
  while (chars.length < 12) chars.push(pick(all))
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[chars[i], chars[j]] = [chars[j], chars[i]]
  }
  return chars.join('')
}

function printNewSignup(email, otp, generated) {
  console.log()
  console.log(box([`Signup code for ${email}:`, '', `   ${otp}`, '', `Type: 'signup'`]))
  console.log()
  if (generated) console.log(`Generated password: ${generated}`)
  console.log()
  console.log('In the app:')
  console.log('  1. Tap "Create account" with the same email + password.')
  console.log('  2. On the verification screen, type the code above.')
  console.log()
  console.log('If you tap Create account AFTER running this, a new code is')
  console.log('issued and this one stops working. Reach the verify screen first,')
  console.log('then run the script.')
}

function printAdminConfirmed(email, generated) {
  console.log()
  console.log(box([`${email} is now confirmed.`, '', 'Password updated to the one you passed.']))
  console.log()
  console.log('No OTP needed. In the app:')
  console.log('  1. If you are on the verification screen, tap "Use a different')
  console.log('     email" to get back to the form.')
  console.log('  2. Switch to "Sign in" (link at the bottom of the form).')
  console.log('  3. Sign in with the same email + password.')
}

function printAlreadyConfirmed(email) {
  console.log()
  console.log(box([`${email} is already confirmed.`]))
  console.log()
  console.log('Nothing to do. In the app, switch to "Sign in" and use your password.')
  console.log('If you forgot the password, delete the user from Auth → Users in')
  console.log('the dashboard and run this script again.')
}
