import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native'
import { useSafeNavigate } from '../../hooks/useSafeNavigate'
import { useSubmitLock } from '../../hooks/useSubmitLock'
import { supabase } from '../../lib/supabase'
import { useTodayIntention, Intention } from '../../hooks/useTodayIntention'

const OXBLOOD = '#6B2737'
const MUTED_GREEN = '#556B4A'
const MUTED_GREEN_BG = '#ECEEE1'

export default function IntentionCard() {
  const { intention, loading, error, refetch } = useTodayIntention()
  const { submitting: toggling, run } = useSubmitLock()
  const { push } = useSafeNavigate()

  function openSet() {
    if (intention) {
      // Prefill the Set screen so returning to edit doesn't wipe the current
      // text — the screen reads these params with useLocalSearchParams.
      push({
        pathname: '/intentions/set',
        params: {
          text: intention.intention_text,
          ...(intention.reminder_time ? { reminder: intention.reminder_time } : {}),
        },
      })
    } else {
      push('/intentions/set')
    }
  }

  async function toggleComplete() {
    if (!intention) return
    await run(async () => {
      const nextCompleted = !intention.completed
      const { error: updateError } = await supabase
        .from('daily_intentions')
        .update({ completed: nextCompleted, updated_at: new Date().toISOString() })
        .eq('id', intention.id)
      if (updateError) {
        Alert.alert('Could not update', updateError.message)
        return
      }
      // Local refresh — the hook's useFocusEffect only fires on screen focus,
      // and we're already focused.
      refetch()
    })
  }

  function showHabitStub() {
    Alert.alert(
      'Habits coming soon',
      'This will convert your intention into a recurring habit.',
    )
  }

  return (
    <View style={styles.card}>
      <Text style={styles.cardLabel}>Today&apos;s focus</Text>

      {loading && (
        <View>
          <View style={[styles.skeleton, { width: '70%', height: 18, marginTop: 2 }]} />
          <View style={[styles.skeleton, { width: '45%', height: 14, marginTop: 10 }]} />
        </View>
      )}

      {!loading && error && (
        <>
          <Text style={styles.subhead}>Couldn&apos;t load today&apos;s focus</Text>
          <Text style={styles.muted}>Check your connection and try again.</Text>
          <TouchableOpacity onPress={refetch} style={styles.retryButton}>
            <Text style={styles.retryText}>Try again</Text>
          </TouchableOpacity>
        </>
      )}

      {!loading && !error && !intention && <EmptyState onAdd={openSet} />}

      {!loading && !error && intention && (
        <SetState
          intention={intention}
          onEdit={openSet}
          onToggleComplete={toggleComplete}
          onMakeHabit={showHabitStub}
          toggling={toggling}
        />
      )}
    </View>
  )
}

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <>
      <Text style={styles.subhead}>Set today&apos;s focus</Text>
      <Text style={styles.muted}>One thing that matters most today.</Text>
      <TouchableOpacity onPress={onAdd} style={styles.primaryButton}>
        <Text style={styles.primaryButtonText}>Add intention</Text>
      </TouchableOpacity>
    </>
  )
}

function SetState({
  intention,
  onEdit,
  onToggleComplete,
  onMakeHabit,
  toggling,
}: {
  intention: Intention
  onEdit: () => void
  onToggleComplete: () => void
  onMakeHabit: () => void
  toggling: boolean
}) {
  const done = intention.completed === true
  return (
    <>
      <View style={styles.intentionRow}>
        {done && (
          <View style={styles.checkBadge}>
            <Text style={styles.checkMark}>✓</Text>
          </View>
        )}
        <Text style={[styles.intentionText, done && styles.intentionTextDone]}>
          {intention.intention_text}
        </Text>
      </View>

      {done ? (
        <Text style={styles.doneLabel}>Done</Text>
      ) : (
        <TouchableOpacity
          onPress={onToggleComplete}
          disabled={toggling}
          style={[styles.primaryButton, toggling && styles.primaryButtonDisabled]}
        >
          {toggling ? (
            <ActivityIndicator color="#F2EDE4" />
          ) : (
            <Text style={styles.primaryButtonText}>Mark done</Text>
          )}
        </TouchableOpacity>
      )}

      <View style={styles.footerRow}>
        <TouchableOpacity onPress={onEdit} hitSlop={6}>
          <Text style={styles.footerLink}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onMakeHabit} hitSlop={6}>
          <Text style={styles.footerLink}>Make this a habit</Text>
        </TouchableOpacity>
      </View>
    </>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FBF7EF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E8DFD0',
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#A0907D',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  subhead: { fontSize: 16, fontWeight: '500', color: '#1F1A15' },
  muted: { fontSize: 14, color: '#78685A', marginTop: 4, lineHeight: 20 },

  skeleton: { backgroundColor: '#ECE7DD', borderRadius: 6 },

  intentionRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  intentionText: {
    flex: 1,
    fontSize: 16,
    color: '#1F1A15',
    fontWeight: '500',
    lineHeight: 22,
  },
  intentionTextDone: { color: '#78685A' },

  checkBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: MUTED_GREEN_BG,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  checkMark: { color: MUTED_GREEN, fontSize: 14, fontWeight: '600' },
  doneLabel: {
    marginTop: 12,
    color: MUTED_GREEN,
    fontSize: 14,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  primaryButton: {
    backgroundColor: OXBLOOD,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  primaryButtonDisabled: { opacity: 0.6 },
  primaryButtonText: { color: '#F2EDE4', fontSize: 15, fontWeight: '500' },

  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  footerLink: { color: OXBLOOD, fontSize: 13, fontWeight: '500' },

  retryButton: {
    marginTop: 12,
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E8DFD0',
    backgroundColor: '#F2EDE4',
  },
  retryText: { color: OXBLOOD, fontSize: 14, fontWeight: '500' },
})
