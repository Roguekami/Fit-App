import { Redirect, Tabs } from 'expo-router'
import FloatingNav from '../../components/nav/FloatingNav'
import { useAuth } from '../../hooks/useAuth'
import { colors } from '../../theme/tokens'

export default function TabsLayout() {
  const { session } = useAuth()
  if (!session) return <Redirect href="/sign-in" />

  return (
    <Tabs
      tabBar={(props) => <FloatingNav {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="plans" options={{ title: 'Plans' }} />
      <Tabs.Screen name="social" options={{ title: 'Social' }} />
      <Tabs.Screen name="progress" options={{ title: 'Progress' }} />
      <Tabs.Screen name="menu" options={{ title: 'Menu' }} />
    </Tabs>
  )
}
