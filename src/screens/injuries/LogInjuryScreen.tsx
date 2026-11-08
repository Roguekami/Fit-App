import { useState } from 'react'
import {
  ScrollView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { useSafeNavigate } from '../../hooks/useSafeNavigate'
import { useSubmitLock } from '../../hooks/useSubmitLock'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'
import { formatIsoDate } from '../../lib/date'
import OptionCard from '../../components/onboarding/OptionCard'
import DateField from '../../components/DateField'
import BodyGraphPicker, { BodySelection } from '../../components/injuries/BodyGraphPicker'
import type { Severity, InjuryStatus } from '../../lib/injuries'

const SEVERITIES: { value: Severity; label: string; helper: string }[] = [
  { value: 'mild',     label: 'Mild',     helper: 'Noticeable, doesn’t limit training.' },
  { value: 'moderate', label: 'Moderate', helper: 'Changes how you train or move.' },
  { value: 'severe',   label: 'Severe',   helper: 'Pain at rest, limits daily life.' },
]

const STATUSES: { value: InjuryStatus; label: string; helper: string }[] = [
  { value: 'active',   label: 'Active',   helper: 'Hurts now; not better yet.' },
  { value: 'healing',  label: 'Healing',  helper: 'Getting better, still mindful.' },
  { value: 'resolved', label: 'Resolved', helper: 'Done; logging for the record.' },
]

export default function LogInjuryScreen() {
  const { session } = useAuth()
  const userId = session?.user?.id ?? null

  const [body, setBody] = useState<BodySelection | null>(null)
  const [severity, setSeverity] = useState<Severity | null>(null)
  const [status, setStatus] = useState<InjuryStatus>('active') // required, default active
  const [notes, setNotes] = useState('')
  const [startedAt, setStartedAt] = useState<string>(() => formatIsoDate(new Date()))
  const { submitting, run } = useSubmitLock()
  const { back } = useSafeNavigate()

  async function handleSubmit() {
    // Guardrails first — surface the specific missing field so the user
    // knows what to touch.
    if (!userId) {
      Alert.alert('Not signed in', 'Please sign in again before logging an injury.')
      return
    }
    if (!body) {
      Alert.alert('Pick an area', 'Tap the body graph to choose where it hurts.')
      return
    }
    if (!severity) {
      Alert.alert('Pick a severity', 'Mild, moderate, or severe.')
      return
    }
    if (!startedAt) {
      Alert.alert('Pick a start date', 'When did this start?')
      return
    }

    await run(async () => {
      const { error } = await supabase.from('injuries').insert({
        user_id: userId,
        body_area: body.body_area,
        laterality: body.laterality,
        severity,
        status,
        started_at: startedAt,
        notes: notes.trim() === '' ? null : notes.trim(),
      })

      if (error) {
        Alert.alert('Could not save', error.message)
        return
      }
      // Home refetches on focus (useFocusEffect in useActiveInjuries), so just
      // pop back and the new row shows up on the card.
      router.back()
    })
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => back()} style={styles.backButton} hitSlop={12}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Log injury</Text>
        {/* Spacer so the title stays visually centered between back and nothing. */}
        <View style={styles.topRightSpacer} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <BodyGraphPicker
            value={body}
            onChange={(sel, notesSeed) => {
              setBody(sel)
              // "Something else" from the Other picker ships a description;
              // seed the Notes field so the user's words survive into the row.
              if (notesSeed) setNotes(notesSeed)
            }}
          />

          <Text style={styles.sectionLabel}>Severity</Text>
          {SEVERITIES.map((s) => (
            <OptionCard
              key={s.value}
              label={s.label}
              helper={s.helper}
              selected={severity === s.value}
              onPress={() => setSeverity(s.value)}
            />
          ))}

          <Text style={styles.sectionLabel}>Status</Text>
          {STATUSES.map((s) => (
            <OptionCard
              key={s.value}
              label={s.label}
              helper={s.helper}
              selected={status === s.value}
              onPress={() => setStatus(s.value)}
            />
          ))}

          <Text style={styles.sectionLabel}>Started</Text>
          <DateField value={startedAt} onChange={setStartedAt} placeholder="YYYY-MM-DD" />

          <Text style={styles.sectionLabel}>Notes (optional)</Text>
          <TextInput
            style={styles.notesInput}
            placeholder="Any additional context."
            placeholderTextColor="#A0907D"
            value={notes}
            onChangeText={setNotes}
            multiline
            textAlignVertical="top"
          />

          {/* Breathing room above the floating submit so the last field isn't
              behind it when the keyboard is dismissed. */}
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
              <Text style={styles.submitText}>Log injury</Text>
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

  scroll: { paddingHorizontal: 20, paddingBottom: 100 },

  sectionLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#A0907D',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 24,
    marginBottom: 10,
  },

  notesInput: {
    backgroundColor: '#FBF7EF',
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    color: '#1F1A15',
    minHeight: 100,
    borderWidth: 1,
    borderColor: '#E8DFD0',
  },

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
