import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'
import { logError } from '../lib/errors'
import { applyPendingOnboarding, fetchProfile, profileNeedsOnboarding } from '../lib/profile'
import { clearPendingOnboarding, readPendingOnboarding } from '../lib/pendingOnboarding'
import { checkUser, isDeletedUserError, signOutStaleSession } from '../lib/session'

// signed-out  no session; the auth flow owns the screen
// checking    reading (and possibly backfilling) the profile row
// incomplete  signed in but date_of_birth or goal is missing -> 8 questions
// complete    free to use the app
// underage    post-auth age gate failed; terminal, user has been signed out
// error       the profile could not be read; retry rather than guess
export type GateStatus = 'signed-out' | 'checking' | 'incomplete' | 'complete' | 'underage' | 'error'

type Outcome = 'incomplete' | 'complete' | 'error'

type ProfileGate = {
  status: GateStatus
  /** Re-runs the profile check. Used by the retry button. */
  recheck: () => void
  /** Called when post-auth onboarding finishes successfully. */
  markComplete: () => void
  /** Under-18 answered after sign-in: sign out and stick on the age gate. */
  blockUnderage: () => void
}

const ProfileGateContext = createContext<ProfileGate>({
  status: 'checking',
  recheck: () => {},
  markComplete: () => {},
  blockUnderage: () => {},
})

export function ProfileGateProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const userId = session?.user.id ?? null
  const [attempt, setAttempt] = useState(0)
  const [underage, setUnderage] = useState(false)
  // Keyed by user + attempt so a new user or a retry reads as 'checking'
  // again without having to clear state from inside an effect.
  const [result, setResult] = useState<{ key: string; outcome: Outcome } | null>(null)

  const key = `${userId ?? ''}:${attempt}`

  useEffect(() => {
    if (!userId) return

    let active = true

    ;(async () => {
      let outcome: Outcome
      try {
        // Validate against the server before touching the profile. A session
        // cached for a user that has since been deleted still decodes fine,
        // and the first write would fail on profiles_id_fkey.
        if ((await checkUser()) === 'stale') {
          await signOutStaleSession()
          // No result is recorded: the sign-out clears the session, which
          // re-renders this provider with no user and lands on the slides.
          return
        }

        let profile = await fetchProfile(userId)

        // Answers stashed before an OAuth/email sign-up land here, on the
        // first session that follows. Only missing fields are filled, so a
        // returning user's real data is never overwritten.
        const pending = await readPendingOnboarding()
        if (pending) {
          profile = await applyPendingOnboarding(userId, profile, pending)
          await clearPendingOnboarding()
        }

        outcome = profileNeedsOnboarding(profile) ? 'incomplete' : 'complete'
      } catch (err) {
        // The backfill can hit the same dead user if it was deleted between
        // the check above and the write.
        if (isDeletedUserError(err)) {
          logError('[profile gate] session outlived its user', err)
          await signOutStaleSession()
          return
        }
        // The retry screen is deliberately vague; the real reason (missing
        // grant, RLS, offline) only shows up here.
        logError('[profile gate] check failed', err)
        outcome = 'error'
      }
      if (active) setResult({ key, outcome })
    })()

    return () => {
      active = false
    }
  }, [userId, key])

  const recheck = useCallback(() => setAttempt((n) => n + 1), [])
  const markComplete = useCallback(() => setResult({ key, outcome: 'complete' }), [key])
  const blockUnderage = useCallback(() => {
    setUnderage(true)
    // The latch survives the sign-out this triggers, so the age gate stays up.
    void supabase.auth.signOut()
  }, [])

  const status: GateStatus = underage
    ? 'underage'
    : !userId
      ? 'signed-out'
      : result?.key === key
        ? result.outcome
        : 'checking'

  return (
    <ProfileGateContext.Provider value={{ status, recheck, markComplete, blockUnderage }}>
      {children}
    </ProfileGateContext.Provider>
  )
}

export function useProfileGate() {
  return useContext(ProfileGateContext)
}
