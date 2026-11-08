import { Redirect } from 'expo-router'
import { useAuth } from '../../hooks/useAuth'
import SetIntentionScreen from '../../screens/intentions/SetIntentionScreen'

// Thin route wrapper; the screen itself reads params and handles the upsert.
export default function SetIntentionRoute() {
  const { session, loading } = useAuth()
  if (loading) return null
  if (!session) return <Redirect href="/sign-in" />
  return <SetIntentionScreen />
}
