import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router, useLocalSearchParams } from 'expo-router'
import { useSafeNavigate } from '../../hooks/useSafeNavigate'
import { useSubmitLock } from '../../hooks/useSubmitLock'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import { formatIsoDate } from '../../lib/date'

export default function SetIntentionScreen() {
  const { session } = useAuth()
  const userId = session?.user?.id ?? null

  // When editing an existing row, the Home card passes the current values via
  // params so the screen opens prefilled. Missing params = fresh entry.
  // `reminder` is preserved in params (and the DB column) even though the UI
  // doesn't expose a picker yet — notifications aren't built.
  const params = useLocalSearchParams<{ text?: string; reminder?: string }>()
  const [text, setText] = useState(params.text ?? '')
  const preservedReminder = params.reminder ?? null
  const { submitting, run } = useSubmitLock()
  const { back } = useSafeNavigate()

  async function handleSubmit() {
    if (!userId) {
      Alert.alert('Not signed in', 'Please sign in again before setting an intention.')
      return
    }
    const trimmed = text.trim()
    if (trimmed.length === 0) {
      Alert.alert('Write something', 'What matters most today?')
      return
    }

    await run(async () => {
      const today = formatIsoDate(new Date())
    // Upsert on (user_id, intention_date) so re-visiting the screen for today
    // edits the existing row instead of hitting the unique-constraint error.
    // reminder_time is passed through unchanged when editing, so a future
    // reminders feature preserves whatever's stored today.
      const { error } = await supabase
        .from('daily_intentions')
        .upsert(
          {
            user_id: userId,
            intention_date: today,
            intention_text: trimmed,
            reminder_time: preservedReminder,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id,intention_date' },
        )

      if (error) {
        Alert.alert('Could not save', error.message)
        return
      }
      router.back()
    })
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => back()} style={styles.backButton} hitSlop={12}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Today&apos;s focus</Text>
        <View style={styles.topRightSpacer} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <Text style={styles.sectionLabel}>Intention</Text>
          <TextInput
            style={styles.intentionInput}
            placeholder="What's your focus today?"
            placeholderTextColor="#A0907D"
            value={text}
            onChangeText={setText}
            multiline
            autoFocus
            textAlignVertical="top"
          />

          <Text style={styles.sectionLabel}>Reminder</Text>
          <Text style={styles.reminderComingSoon}>Reminders coming soon.</Text>

          <View style={{ height: 24 }} />
        </ScrollView>

        <View style={styles.submitWrap}>
          <TouchableOpacity
            style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#F2EDE4" />
            ) : (
              <Text style={styles.submitText}>Save intention</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F2EDE4' },
  flex: { flex: 1 },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  backButton: { paddingVertical: 8, paddingHorizontal: 4, minWidth: 80 },
  backText: { color: '#6B2737', fontSize: 15, fontWeight: '500' },
  title: { flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '500', color: '#1F1A15' },
  topRightSpacer: { minWidth: 80 },

  scroll: { paddingHorizontal: 20, paddingBottom: 32 },

  sectionLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#A0907D',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 20,
    marginBottom: 10,
  },

  intentionInput: {
    backgroundColor: '#FBF7EF',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1F1A15',
    minHeight: 120,
    borderWidth: 1,
    borderColor: '#E8DFD0',
  },

  reminderComingSoon: { color: '#A0907D', fontSize: 14, fontStyle: 'italic' },

  submitWrap: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#F2EDE4',
    borderTopWidth: 1,
    borderTopColor: '#E8DFD0',
  },
  submitButton: {
    backgroundColor: '#6B2737',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  submitButtonDisabled: { opacity: 0.6 },
  submitText: { color: '#F2EDE4', fontSize: 16, fontWeight: '500' },
})
