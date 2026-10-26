import { ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuth } from '../../hooks/useAuth'

function greetingForNow(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function formatToday(): string {
  return new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

function Card({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>
}

export default function HomeScreen() {
  const { session } = useAuth()
  const displayName =
    (session?.user?.user_metadata?.display_name as string | undefined)?.trim() || 'there'

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Greeting */}
        <View style={styles.header}>
          <Text style={styles.greeting}>
            {greetingForNow()}, {displayName}
          </Text>
          <Text style={styles.date}>{formatToday()}</Text>
        </View>

        {/* Today's workout */}
        <Card>
          <Text style={styles.cardLabel}>Today&apos;s workout</Text>
          <Text style={styles.cardHeadline}>No session yet today</Text>
          <TouchableOpacity activeOpacity={0.85} style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Start a workout</Text>
          </TouchableOpacity>
        </Card>

        {/* Active injuries */}
        <Card>
          <Text style={styles.cardLabel}>Active injuries</Text>
          <Text style={styles.cardSubhead}>No active injuries</Text>
          <Text style={styles.cardMuted}>Log one if something&apos;s bothering you.</Text>
        </Card>

        {/* Daily intention */}
        <Card>
          <Text style={styles.cardLabel}>Today&apos;s focus</Text>
          <Text style={styles.cardSubhead}>Set today&apos;s focus</Text>
          <TextInput
            style={styles.intentionInput}
            placeholder="What matters most today?"
            placeholderTextColor="#A0907D"
            multiline
          />
        </Card>

        {/* Habits */}
        <Card>
          <Text style={styles.cardLabel}>Habits</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.habitRow}
          >
            <TouchableOpacity activeOpacity={0.85} style={styles.habitAddChip}>
              <Text style={styles.habitAddChipText}>+ Add a habit</Text>
            </TouchableOpacity>
          </ScrollView>
        </Card>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F2EDE4' },
  scroll: { padding: 20, paddingBottom: 32 },
  header: { marginBottom: 20 },
  greeting: { fontSize: 24, fontWeight: '500', color: '#1F1A15' },
  date: { fontSize: 14, color: '#78685A', marginTop: 4 },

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
  cardHeadline: { fontSize: 18, fontWeight: '500', color: '#1F1A15' },
  cardSubhead: { fontSize: 16, fontWeight: '500', color: '#1F1A15' },
  cardMuted: { fontSize: 14, color: '#78685A', marginTop: 4, lineHeight: 20 },

  primaryButton: {
    backgroundColor: '#6B2737',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  primaryButtonText: { color: '#F2EDE4', fontSize: 15, fontWeight: '500' },

  intentionInput: {
    marginTop: 12,
    minHeight: 44,
    fontSize: 15,
    color: '#1F1A15',
    textAlignVertical: 'top',
  },

  habitRow: { paddingVertical: 4, gap: 10 },
  habitAddChip: {
    borderWidth: 1,
    borderColor: '#E8DFD0',
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#F2EDE4',
  },
  habitAddChipText: { fontSize: 14, fontWeight: '500', color: '#6B2737' },
})
