import { Alert } from 'react-native'
import { useAuth } from '../../hooks/useAuth'
import { useProfileGate } from '../../hooks/useProfileGate'
import ProfileQuestionsScreen from '../../screens/onboarding/ProfileQuestionsScreen'
import { logError } from '../../lib/errors'
import { saveOnboardingToProfile } from '../../lib/profile'
import { isDeletedUserError, signOutStaleSession, STALE_SESSION_MESSAGE } from '../../lib/session'
import { OnboardingData } from '../../types/onboarding'

// Post-auth onboarding: the profile gate routes here when a session exists but
// the profile is missing its date_of_birth or goal, which is what happens to
// anyone who signed in through "I already have an account" without an account.
// The gate keeps (tabs) unreachable until the save below succeeds.
export default function OnboardingProfile() {
  const { session } = useAuth()
  const { markComplete, blockUnderage } = useProfileGate()

  async function handleComplete(data: OnboardingData) {
    // Thrown rather than ignored so the stepper surfaces it; unreachable in
    // practice, since the gate only exposes this route with a session.
    if (!session) throw new Error('You are not signed in.')

    try {
      await saveOnboardingToProfile(session.user.id, data)
    } catch (err) {
      // 23503 on this write means the auth user behind the cached session is
      // gone. Handled here rather than rethrown so the stepper's generic
      // "Could not save" alert does not fire on top of this one.
      if (isDeletedUserError(err)) {
        logError('[onboarding] save hit a deleted user', err)
        await signOutStaleSession()
        Alert.alert('Signed out', STALE_SESSION_MESSAGE)
        return
      }
      throw err
    }

    // Flipping the guard is the navigation: Stack.Protected sends the user to
    // the anchor route (Home) once this screen is no longer reachable, and
    // drops it from history. Calling router.replace('/') here would race the
    // guard and bounce straight back.
    markComplete()
  }

  return (
    <ProfileQuestionsScreen
      mode="post-auth"
      onComplete={handleComplete}
      onUnderage={blockUnderage}
    />
  )
}
