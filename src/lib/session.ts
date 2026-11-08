import { isAuthRetryableFetchError } from '@supabase/supabase-js'
import { supabase } from './supabase'
import { clearPendingOnboarding } from './pendingOnboarding'
import { logError } from './errors'

// A session persisted in AsyncStorage outlives the user it belongs to: delete
// the row from auth.users and the app still holds a token that looks valid.
// getSession() only decodes that token, so it keeps saying "signed in", and
// the first write fails on profiles.id -> auth.users(id) with 23503.

export const STALE_SESSION_MESSAGE = 'Your session expired, please sign in again.'

/**
 * Postgres foreign-key violation. On the profile save there is only one
 * foreign key it can be — profiles_id_fkey — so this means the auth user
 * behind the cached session is gone.
 */
export function isDeletedUserError(err: unknown): boolean {
  return !!err && typeof err === 'object' && (err as { code?: unknown }).code === '23503'
}

export type UserCheck =
  | 'valid' // the server confirmed this user
  | 'stale' // the server rejected the token, or there is no such user
  | 'unknown' // could not reach the server; the token may still be fine

/**
 * Validates the cached session against the server. Unlike getSession(), which
 * trusts whatever is in AsyncStorage, getUser() asks the API who the token
 * belongs to.
 */
export async function checkUser(): Promise<UserCheck> {
  const { data, error } = await supabase.auth.getUser()

  if (error) {
    // Offline or the request failed to go out at all. Signing the user out
    // here would log people out for losing signal, so treat it as unknown and
    // let the caller carry on; a genuinely dead token fails again next launch.
    if (isAuthRetryableFetchError(error)) return 'unknown'
    logError('[session] getUser rejected the cached session', error)
    return 'stale'
  }

  return data.user ? 'valid' : 'stale'
}

/**
 * Drops a session whose user no longer exists, along with any onboarding
 * answers stashed for it, so the app falls back to the marketing slides.
 */
export async function signOutStaleSession(): Promise<void> {
  await clearPendingOnboarding()
  // scope 'local' clears the stored session without calling the server to
  // revoke it. A global sign-out would need the token to still be valid,
  // which is exactly what is not true here.
  const { error } = await supabase.auth.signOut({ scope: 'local' })
  if (error) logError('[session] local sign-out failed', error)
}
