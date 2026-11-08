import { useRef, useState, type ComponentRef } from 'react'
import {
  Alert,
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router } from 'expo-router'
import { useSafeNavigate } from '../../hooks/useSafeNavigate'
import { useSubmitLock } from '../../hooks/useSubmitLock'
import OptionCard from '../../components/onboarding/OptionCard'
import { useHabits } from '../../hooks/useHabits'
import {
  CURATED_HABITS,
  HABIT_NAME_MAX,
  MAX_HABITS,
  isDuplicateHabitName,
  normalizeHabitName,
} from '../../lib/habits'

export default function CreateHabitScreen() {
  const { habits, createHabit } = useHabits()
  const [custom, setCustom] = useState('')
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null)
  const { submitting: saving, run } = useSubmitLock()
  const { back } = useSafeNavigate()

  const existingNames = habits.map((habit) => habit.name)
  const atLimit = habits.length >= MAX_HABITS

  /**
   * Shared path for both the curated cards and the custom input. Every v1
   * habit inserts with source='manual' — see createHabit in useHabits for why
   * the curated/custom distinction isn't stored.
   */
  async function add(rawName: string) {
    const name = normalizeHabitName(rawName)
    if (name.length === 0) return

    if (atLimit) {
      Alert.alert('That is a lot of habits', `You can track up to ${MAX_HABITS} at once.`)
      return
    }

    if (isDuplicateHabitName(existingNames, name)) {
      Alert.alert('Already tracking that', `"${name}" is already one of your habits.`)
      return
    }

    await run(async () => {
      const message = await createHabit(name)

      if (message) {
        Alert.alert("Couldn't add that habit", message)
        return
      }
      router.back()
    })
  }

  const customName = normalizeHabitName(custom)
  const canSubmitCustom = customName.length > 0 && !saving

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => back()} style={styles.backButton} hitSlop={12}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Add a habit</Text>
      </View>

      <KeyboardAvoidingView behavior="padding" style={styles.flex}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.body}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.intro}>
            Pick one to track daily. You check these off yourself for now — some will start
            checking themselves once the rest of the app catches up.
          </Text>

          {CURATED_HABITS.map((habit) => {
            const taken = isDuplicateHabitName(existingNames, habit.name)
            return (
              <View key={habit.key} style={taken && styles.taken}>
                <OptionCard
                  label={habit.name}
                  helper={taken ? 'Already tracking this one.' : habit.helper}
                  selected={false}
                  onPress={() => add(habit.name)}
                />
              </View>
            )
          })}

          <Text style={styles.sectionLabel}>Create your own</Text>
          <Text style={styles.sectionHint}>
            Keep it to training and nutrition — that&apos;s what this app can actually help you
            with.
          </Text>

          <TextInput
            style={styles.input}
            placeholder="e.g. Stretch after training"
            placeholderTextColor="#A0907D"
            value={custom}
            onChangeText={setCustom}
            maxLength={HABIT_NAME_MAX}
            returnKeyType="done"
            onSubmitEditing={() => add(custom)}
            onFocus={() => {
              // Deferred: on focus the keyboard frame (and so the scrollable
              // height) isn't settled yet, and scrolling immediately lands
              // short.
              setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 120)
            }}
          />

          <TouchableOpacity
            style={[styles.primaryButton, !canSubmitCustom && styles.primaryButtonDisabled]}
            onPress={() => add(custom)}
            disabled={!canSubmitCustom}
          >
            <Text style={styles.primaryButtonText}>{saving ? 'Adding…' : 'Add habit'}</Text>
          </TouchableOpacity>

          {atLimit && (
            <Text style={styles.limitNote}>
              You&apos;re tracking {MAX_HABITS} habits already. Remove one before adding another.
            </Text>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F2EDE4' },
  flex: { flex: 1 },

  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  backButton: { alignSelf: 'flex-start', paddingVertical: 6 },
  backText: { fontSize: 15, color: '#6B2737', fontWeight: '500' },
  title: { fontSize: 24, fontWeight: '500', color: '#1F1A15', marginTop: 8 },

  body: { paddingHorizontal: 20, paddingBottom: 120 },
  intro: { fontSize: 14, color: '#78685A', lineHeight: 20, marginBottom: 20 },

  taken: { opacity: 0.5 },

  sectionLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#A0907D',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 20,
    marginBottom: 6,
  },
  sectionHint: { fontSize: 13, color: '#78685A', lineHeight: 18, marginBottom: 12 },

  input: {
    backgroundColor: '#FBF7EF',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1F1A15',
    borderWidth: 1,
    borderColor: '#E8DFD0',
    marginBottom: 16,
  },

  primaryButton: {
    backgroundColor: '#6B2737',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  primaryButtonDisabled: { opacity: 0.5 },
  primaryButtonText: { color: '#F2EDE4', fontSize: 16, fontWeight: '500' },

  limitNote: { fontSize: 13, color: '#6B2737', marginTop: 12, lineHeight: 18 },
})
