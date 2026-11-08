import { useCallback, useState } from 'react'
import {
  Alert,
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { useFocusEffect } from 'expo-router'
import { useSafeNavigate } from '../../hooks/useSafeNavigate'
import { useHabits, type HabitWithStats } from '../../hooks/useHabits'
import { MAX_HABITS, truncateHabitName } from '../../lib/habits'

export default function HabitsStrip() {
  const { habits, loading, error, refetch, toggleCheckIn, isToggling } = useHabits()
  const { push } = useSafeNavigate()

  // The shared store already updates on create and toggle, so this is only a
  // freshness top-up: it catches check-ins made on another device, and the day
  // rolling over while the app sat in the background.
  useFocusEffect(
    useCallback(() => {
      refetch()
    }, [refetch]),
  )

  async function handleToggle(habitId: string) {
    const message = await toggleCheckIn(habitId)
    if (message) Alert.alert("Couldn't save that", message)
  }

  // Stub detail view: the real screen comes with habit editing.
  function handleOpenDetail(habit: HabitWithStats) {
    Alert.alert(
      habit.name,
      `Current streak: ${habit.streak} ${habit.streak === 1 ? 'day' : 'days'}\n` +
        `All-time check-ins: ${habit.total}`,
    )
  }

  return (
    <View style={styles.card}>
      <Text style={styles.cardLabel}>Habits</Text>

      {error !== null && <Text style={styles.error}>{error}</Text>}

      {/* No spinner on first load: habits arrive fast and the empty state is a
          single pill, so a spinner would flash more than it informs. */}
      {habits.length === 0 ? (
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => push('/habits/create')}
          style={styles.addChip}
          disabled={loading}
        >
          <Text style={styles.addChipText}>+ Add a habit</Text>
        </TouchableOpacity>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.row}
        >
          {habits.map((habit) => (
            <HabitChip
              key={habit.id}
              habit={habit}
              pending={isToggling(habit.id)}
              onToggle={() => handleToggle(habit.id)}
              onOpen={() => handleOpenDetail(habit)}
            />
          ))}

          {habits.length < MAX_HABITS && (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => push('/habits/create')}
              style={styles.addChip}
            >
              <Text style={styles.addChipText}>+ Add</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      )}
    </View>
  )
}

type ChipProps = {
  habit: HabitWithStats
  /** Check-in write in flight: the circle is inert and dimmed. */
  pending: boolean
  onToggle: () => void
  onOpen: () => void
}

function HabitChip({ habit, pending, onToggle, onOpen }: ChipProps) {
  // RN's own Animated, not Reanimated: a one-shot scale needs no worklet, and
  // this avoids depending on the Reanimated babel transform being wired up.
  // Held in lazy state rather than a ref because the project's react-hooks/refs
  // rule forbids reading ref.current during render.
  const [scale] = useState(() => new Animated.Value(1))

  function bounce() {
    scale.setValue(1)
    Animated.sequence([
      Animated.timing(scale, { toValue: 1.25, duration: 90, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, friction: 4, tension: 140, useNativeDriver: true }),
    ]).start()
  }

  return (
    <View style={styles.chip}>
      {/* Name + streak open the (stub) detail view. */}
      <TouchableOpacity activeOpacity={0.7} onPress={onOpen} style={styles.chipText}>
        <Text style={styles.chipName} numberOfLines={1}>
          {truncateHabitName(habit.name)}
        </Text>
        <Text style={styles.chipStreak}>
          {habit.streak === 0 ? 'No streak yet' : `${habit.streak}-day streak`}
        </Text>
      </TouchableOpacity>

      {/* Only the circle toggles, so opening the detail view can't check a
          habit off by accident. */}
      <TouchableOpacity
        activeOpacity={0.7}
        hitSlop={8}
        disabled={pending}
        onPress={() => {
          bounce()
          onToggle()
        }}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: habit.checkedToday, disabled: pending }}
        accessibilityLabel={`Mark ${habit.name} ${habit.checkedToday ? 'not done' : 'done'} today`}
      >
        <Animated.View
          style={[
            styles.circle,
            habit.checkedToday && styles.circleChecked,
            pending && styles.circlePending,
            { transform: [{ scale }] },
          ]}
        >
          {habit.checkedToday && <Text style={styles.tick}>✓</Text>}
        </Animated.View>
      </TouchableOpacity>
    </View>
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
  error: { fontSize: 13, color: '#6B2737', marginBottom: 8 },

  row: { paddingVertical: 4, gap: 10 },

  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#E8DFD0',
    borderRadius: 999,
    paddingLeft: 16,
    paddingRight: 12,
    paddingVertical: 10,
    backgroundColor: '#F2EDE4',
  },
  chipText: { maxWidth: 140 },
  chipName: { fontSize: 14, fontWeight: '500', color: '#1F1A15' },
  chipStreak: { fontSize: 11, color: '#78685A', marginTop: 2 },

  circle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#A0907D',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleChecked: { backgroundColor: '#6B2737', borderColor: '#6B2737' },
  circlePending: { opacity: 0.6 },
  tick: { color: '#F2EDE4', fontSize: 15, fontWeight: '600', lineHeight: 18 },

  addChip: {
    borderWidth: 1,
    borderColor: '#E8DFD0',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#F2EDE4',
    alignSelf: 'flex-start',
    justifyContent: 'center',
  },
  addChipText: { fontSize: 14, fontWeight: '500', color: '#6B2737' },
})
