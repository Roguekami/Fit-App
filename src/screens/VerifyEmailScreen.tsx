import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native'
import { supabase } from '../lib/supabase'
import { useSubmitLock } from '../hooks/useSubmitLock'

type Props = { email: string; onBack: () => void }

// Must match Authentication → Providers → Email → Email OTP Length in the
// Supabase dashboard. The Verify button gates on an exact-length match, so a
// mismatch leaves it permanently disabled.
const CODE_LENGTH = 6

export default function VerifyEmailScreen({ email, onBack }: Props) {
  const [code, setCode] = useState('')
  // Separate locks: resending a code must not be blocked by a verify still in
  // flight, and neither may fire twice.
  const { submitting: loading, run: runVerify } = useSubmitLock()
  const { submitting: resending, run: runResend } = useSubmitLock()

  async function handleVerify() {
    await runVerify(async () => {
      // 'email' verifies a passwordless OTP sign-in code. On first sign-in this
      // also creates the user and persists the onboarding data passed to
      // signInWithOtp.
      const { error } = await supabase.auth.verifyOtp({
        email,
        token: code,
        type: 'email',
      })
      // On success verifyOtp sets the session, which fires onAuthStateChange
      // and lets the root layout move off this screen on its own.
      if (error) Alert.alert('Could not verify', error.message)
    })
  }

  async function handleResend() {
    await runResend(async () => {
      // Passwordless resend is just another OTP request; auth.resend only
      // covers signup/email-change/phone confirmations, not sign-in codes.
      const { error } = await supabase.auth.signInWithOtp({ email })
      if (error) Alert.alert('Could not resend', error.message)
      else Alert.alert('Code sent', `We sent a new code to ${email}.`)
    })
  }

  const canSubmit = code.length === CODE_LENGTH && !loading

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={styles.content}>
        <Text style={styles.brand}>FitApp</Text>
        <Text style={styles.title}>Check your email</Text>
        <Text style={styles.subtitle}>
          We sent a {CODE_LENGTH}-digit code to{'\n'}
          <Text style={styles.email}>{email}</Text>
        </Text>

        <TextInput
          style={styles.codeInput}
          placeholder={'0'.repeat(CODE_LENGTH)}
          placeholderTextColor="#D6C9B6"
          value={code}
          onChangeText={(text) => setCode(text.replace(/\D/g, '').slice(0, CODE_LENGTH))}
          keyboardType="number-pad"
          maxLength={CODE_LENGTH}
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
          autoFocus
        />

        <TouchableOpacity
          style={[styles.button, !canSubmit && styles.buttonDisabled]}
          onPress={handleVerify}
          disabled={!canSubmit}
        >
          {loading ? (
            <ActivityIndicator color="#F2EDE4" />
          ) : (
            <Text style={styles.buttonText}>Verify</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={handleResend} disabled={resending} style={styles.link}>
          <Text style={styles.linkText}>{resending ? 'Sending...' : 'Resend code'}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={onBack} style={styles.link}>
          <Text style={styles.linkTextMuted}>Use a different email</Text>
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
  email: { color: '#1F1A15', fontWeight: '500' },
  codeInput: { backgroundColor: '#FBF7EF', borderRadius: 12, padding: 16, fontSize: 28, color: '#1F1A15', marginBottom: 20, textAlign: 'center', letterSpacing: 8, fontWeight: '500' },
  button: { backgroundColor: '#6B2737', borderRadius: 12, padding: 16, alignItems: 'center', marginBottom: 20 },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#F2EDE4', fontSize: 16, fontWeight: '500' },
  link: { alignItems: 'center', paddingVertical: 8 },
  linkText: { color: '#6B2737', fontSize: 14, fontWeight: '500' },
  linkTextMuted: { color: '#78685A', fontSize: 14 },
})
