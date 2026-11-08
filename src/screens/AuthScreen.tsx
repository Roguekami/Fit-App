import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native'
import { supabase } from '../lib/supabase'
import { useSubmitLock } from '../hooks/useSubmitLock'
import { signInWithProvider } from '../lib/oauth'
import VerifyEmailScreen from './VerifyEmailScreen'
import { OnboardingData } from '../types/onboarding'

type Props = {
  onboardingData?: OnboardingData
}

export default function AuthScreen({ onboardingData }: Props) {
  const [email, setEmail] = useState('')
  const [pendingEmail, setPendingEmail] = useState<string | null>(null)
  // One lock for all three buttons: firing an OTP request and an OAuth round
  // trip at the same time would race two sign-ins against each other.
  const { submitting: loading, run } = useSubmitLock()

  async function handleEmailSubmit() {
    await run(async () => {
      // Passwordless OTP sign-in: Supabase emails a code that expires per the
      // dashboard's OTP Expiry setting. On first sign-in the new user is
      // created and options.data is attached to the user record.
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { data: onboardingData ?? {} },
      })
      if (error) Alert.alert('Error', error.message)
      else setPendingEmail(email)
    })
  }

  async function handleOAuth(provider: 'google' | 'apple') {
    await run(async () => {
      try {
        // A null result means the user cancelled, which needs no alert.
        await signInWithProvider(provider)
      } catch (err) {
        Alert.alert('Sign in failed', err instanceof Error ? err.message : String(err))
      }
    })
  }

  if (pendingEmail) {
    return <VerifyEmailScreen email={pendingEmail} onBack={() => setPendingEmail(null)} />
  }

  return ( 
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.content}>
        <Text style={styles.brand}>FitApp</Text>
        <Text style={styles.title}>Sign in to FitApp</Text>
        <Text style={styles.subtitle}>{"Enter your email and we'll send you a code."}</Text>

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#A0907D"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleEmailSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#F2EDE4" />
          ) : (
            <Text style={styles.buttonText}>Send code</Text>
          )}
        </TouchableOpacity>

        {/* OAuth is always offered now. Google and Apple cannot pass
            arbitrary metadata through the round trip, but the stepper stashes
            the 8 answers in AsyncStorage before sending the user here, and the
            profile gate writes them once a session exists. */}
        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or</Text>
          <View style={styles.dividerLine} />
        </View>

        <TouchableOpacity style={styles.socialButton} onPress={() => handleOAuth('google')} disabled={loading}>
          <Text style={styles.socialButtonText}>Continue with Google</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.socialButton} onPress={() => handleOAuth('apple')} disabled={loading}>
          <Text style={styles.socialButtonText}>Continue with Apple</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2EDE4' },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: 32 },
  brand: { fontSize: 20, fontWeight: '500', color: '#6B2737', textAlign: 'center', marginBottom: 40, letterSpacing: 1 },
  title: { fontSize: 28, fontWeight: '500', color: '#1F1A15', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 15, color: '#78685A', textAlign: 'center', marginBottom: 32, lineHeight: 22 },
  input: { backgroundColor: '#FBF7EF', borderRadius: 12, padding: 16, fontSize: 16, color: '#1F1A15', marginBottom: 12 },
  button: { backgroundColor: '#6B2737', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 8, marginBottom: 20 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#F2EDE4', fontSize: 16, fontWeight: '500' },
  divider: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#E8DFD0' },
  dividerText: { marginHorizontal: 12, color: '#A0907D', fontSize: 13 },
  socialButton: { backgroundColor: '#FBF7EF', borderRadius: 12, padding: 16, alignItems: 'center', marginBottom: 10, borderWidth: 1, borderColor: '#E8DFD0' },
  socialButtonText: { color: '#1F1A15', fontSize: 15, fontWeight: '500' },
})
