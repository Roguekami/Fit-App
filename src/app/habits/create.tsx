import { Redirect } from 'expo-router'
import { useAuth } from '../../hooks/useAuth'
import CreateHabitScreen from '../../screens/habits/CreateHabitScreen'

// Thin route wrapper; the screen owns the curated list and the insert.
export default function CreateHabitRoute() {
  const { session, loading } = useAuth()
  if (loading) return null
  if (!session) return <Redirect href="/sign-in" />
  return <CreateHabitScreen />
}
