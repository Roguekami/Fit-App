import { useEffect } from 'react'
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Stack } from 'expo-router'
import { AuthProvider, useAuth } from '../hooks/useAuth'
import { HabitsProvider } from '../hooks/useHabits'
import { ProfileGateProvider, useProfileGate } from '../hooks/useProfileGate'
import AgeGateErrorScreen from '../screens/onboarding/AgeGateErrorScreen'
import InstallGuide from '../components/pwa/InstallGuide'
import UpdatePrompt from '../components/pwa/UpdatePrompt'
import { ToastProvider } from '../components/ui/Toast'
import '../lib/webAlert'
import { useAppFonts } from '../theme/fonts'
import { colors } from '../theme/tokens'

// Every screen is declared on one Stack that mounts once and stays mounted.
// Auth gating happens through <Redirect> inside (tabs)/_layout and sign-in,
// so the navigator is never torn down and rebuilt on sign-in — that rebuild is
// what left the app stuck on a blank screen. Profile completeness gating uses
// <Stack.Protected> for the same reason: the guards flip, the Stack does not
// remount.
function RootNavigator() {
  const { loading, callbackError } = useAuth()
  const { status, recheck } = useProfileGate()
  const fontsReady = useAppFonts()

  useEffect(() => {
    if (callbackError) Alert.alert('Sign in link problem', callbackError)
  }, [callbackError])

  if (!fontsReady || loading || status === 'checking') return <Splash />

  // Terminal: the user answered a DOB under 18 after signing in and has been
  // signed out. Nothing to navigate to.
  if (status === 'underage') return <AgeGateErrorScreen />

  // The profile could not be read. Guessing either way is worse than asking:
  // "complete" would let an empty profile into the app, "incomplete" would
  // walk a returning user back through the questions.
  if (status === 'error') return <ProfileCheckError onRetry={recheck} />

  const needsProfile = status === 'incomplete'

  return (
    <Stack screenOptions={{ headerShown: false, title: 'FitApp' }}>
      <Stack.Protected guard={needsProfile}>
        <Stack.Screen name="onboarding/profile" />
      </Stack.Protected>
      <Stack.Protected guard={!needsProfile} redirectTo="/onboarding/profile">
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="injuries/log" />
        <Stack.Screen name="injuries/[id]" />
        <Stack.Screen name="intentions/set" />
        <Stack.Screen name="habits/create" />
      </Stack.Protected>
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="auth-callback" />
    </Stack>
  )
}

function Splash() {
  return (
    <View style={styles.centered}>
      <ActivityIndicator size="large" color={colors.accent} />
    </View>
  )
}

function ProfileCheckError({ onRetry }: { onRetry: () => void }) {
  return (
    <View style={[styles.centered, styles.errorPad]}>
      <Text style={styles.errorTitle}>{"We couldn't load your profile."}</Text>
      <Text style={styles.errorBody}>Check your connection and try again.</Text>
      <TouchableOpacity style={styles.retry} onPress={onRetry} activeOpacity={0.85}>
        <Text style={styles.retryText}>Try again</Text>
      </TouchableOpacity>
    </View>
  )
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <ProfileGateProvider>
        <HabitsProvider>
          <ToastProvider>
            <RootNavigator />
            <UpdatePrompt />
            <InstallGuide />
          </ToastProvider>
        </HabitsProvider>
      </ProfileGateProvider>
    </AuthProvider>
  )
}

const styles = StyleSheet.create({
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F2EDE4' },
  errorPad: { paddingHorizontal: 32 },
  errorTitle: { fontSize: 20, fontWeight: '500', color: '#1F1A15', textAlign: 'center', marginBottom: 8 },
  errorBody: { fontSize: 15, color: '#78685A', textAlign: 'center', marginBottom: 24, lineHeight: 22 },
  retry: { backgroundColor: '#6B2737', borderRadius: 12, paddingVertical: 14, paddingHorizontal: 32 },
  retryText: { color: '#F2EDE4', fontSize: 16, fontWeight: '500' },
})
