import { Redirect } from 'expo-router'
import { useAuth } from '../../hooks/useAuth'
import LogInjuryScreen from '../../screens/injuries/LogInjuryScreen'

// Thin route wrapper. Keeps the screen itself under src/screens/ per the
// project convention that src/app/ holds only route entry points.
export default function LogInjuryRoute() {
  const { session, loading } = useAuth()
  if (loading) return null
  if (!session) return <Redirect href="/sign-in" />
  return <LogInjuryScreen />
}
