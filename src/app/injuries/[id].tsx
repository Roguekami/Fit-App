import { Redirect } from 'expo-router'
import { useAuth } from '../../hooks/useAuth'
import InjuryDetailScreen from '../../screens/injuries/InjuryDetailScreen'

// Thin route wrapper. The id comes in via useLocalSearchParams inside the
// screen itself; this file only enforces the auth gate.
export default function InjuryDetailRoute() {
  const { session, loading } = useAuth()
  if (loading) return null
  if (!session) return <Redirect href="/sign-in" />
  return <InjuryDetailScreen />
}
