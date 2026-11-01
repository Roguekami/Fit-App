import { ColorValue } from 'react-native'
import { Redirect, Tabs } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useAuth } from '../../hooks/useAuth'

type IconName = keyof typeof Ionicons.glyphMap

// RN 0.88 widened ColorValue to include null and processed (number) colors; Ionicons accepts neither.
function iconColor(color: ColorValue): Exclude<ColorValue, number | null> | undefined {
  return color == null || typeof color === 'number' ? undefined : color
}

function tabIcon(active: IconName, inactive: IconName) {
  const Icon = ({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) => (
    <Ionicons name={focused ? active : inactive} size={size} color={iconColor(color)} />
  )
  Icon.displayName = 'TabBarIcon'
  return Icon
}

export default function TabsLayout() {
  const { session } = useAuth()
  if (!session) return <Redirect href="/sign-in" />

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#6B2737',
        tabBarInactiveTintColor: '#A0907D',
        tabBarStyle: { backgroundColor: '#FBF7EF', borderTopColor: '#E8DFD0' },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '500' },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Home', tabBarIcon: tabIcon('home', 'home-outline') }}
      />
      <Tabs.Screen
        name="plans"
        options={{ title: 'Plans', tabBarIcon: tabIcon('barbell', 'barbell-outline') }}
      />
      <Tabs.Screen
        name="social"
        options={{ title: 'Social', tabBarIcon: tabIcon('people', 'people-outline') }}
      />
      <Tabs.Screen
        name="progress"
        options={{ title: 'Progress', tabBarIcon: tabIcon('stats-chart', 'stats-chart-outline') }}
      />
      <Tabs.Screen
        name="menu"
        options={{ title: 'Menu', tabBarIcon: tabIcon('menu', 'menu-outline') }}
      />
    </Tabs>
  )
}
