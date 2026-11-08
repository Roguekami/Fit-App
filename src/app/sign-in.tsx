import { useState } from 'react'
import { Redirect } from 'expo-router'
import { useAuth } from '../hooks/useAuth'
import AuthScreen from '../screens/AuthScreen'
import OnboardingSlidesScreen from '../screens/onboarding/OnboardingSlidesScreen'
import ProfileQuestionsScreen from '../screens/onboarding/ProfileQuestionsScreen'
import { OnboardingData } from '../types/onboarding'

// Pre-auth state machine: slides -> (get started -> questions -> auth w/ data)
//                                -> (have account -> auth, no data)
// There is no signup vs sign-in distinction anymore: it's one passwordless OTP
// flow. The only difference is whether onboarding data rides along.
// The step state is in-memory, but the answers themselves are stashed in
// AsyncStorage by the questions screen before it hands off to auth, so they
// survive an OAuth round trip or a restart mid-sign-in. The profile gate in
// the root layout writes them to the profile once a session exists, and
// catches anyone who took "I already have an account" without an account.
type PreAuthStep =
  | { kind: 'slides' }
  | { kind: 'questions' }
  | { kind: 'auth'; data?: OnboardingData }

export default function SignIn() {
  const { session } = useAuth()
  const [preAuth, setPreAuth] = useState<PreAuthStep>({ kind: 'slides' })

  // Once the session lands (OTP or OAuth), leave the auth flow.
  if (session) return <Redirect href="/" />

  switch (preAuth.kind) {
    case 'slides':
      return (
        <OnboardingSlidesScreen
          onGetStarted={() => setPreAuth({ kind: 'questions' })}
          onHaveAccount={() => setPreAuth({ kind: 'auth' })}
        />
      )
    case 'questions':
      return (
        <ProfileQuestionsScreen
          onBack={() => setPreAuth({ kind: 'slides' })}
          onComplete={(data) => setPreAuth({ kind: 'auth', data })}
        />
      )
    case 'auth':
      return <AuthScreen onboardingData={preAuth.data} />
  }
}
