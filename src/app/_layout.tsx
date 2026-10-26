import { useEffect } from 'react'
import { ActivityIndicator, Alert, View } from 'react-native'
import { Stack } from 'expo-router'
import { AuthProvider, useAuth } from '../hooks/useAuth'

// Every screen is declared on one Stack that mounts once and stays mounted.
// Auth gating happens through <Redirect> inside (tabs)/_layout and sign-in,
// so the navigator is never torn down and rebuilt on sign-in — that rebuild is
// what left the app stuck on a blank screen.
function RootNavigator() {
  const { loading, callbackError } = useAuth()

  useEffect(() => {
    if (callbackError) Alert.alert('Sign in link problem', callbackError)
  }, [callbackError])

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F2EDE4' }}>
        <ActivityIndicator size="large" color="#6B2737" />
      </View>
    )
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="auth-callback" />
    </Stack>
  )
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  )
}
