import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useAuth } from '../../hooks/useAuth'
import InjuriesCard from '../../components/home/InjuriesCard'
import IntentionCard from '../../components/home/IntentionCard'
import HabitsStrip from '../../components/home/HabitsStrip'
import { useNavClearance } from '../../components/nav/metrics'
import OfflineLine from '../../components/ui/OfflineLine'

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
  const navClearance = useNavClearance()
  const displayName =
    (session?.user?.user_metadata?.display_name as string | undefined)?.trim() || 'there'

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingBottom: navClearance }]} showsVerticalScrollIndicator={false}>
        {/* Greeting */}
        <View style={styles.header}>
          <OfflineLine />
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

        {/* Active injuries — live data, routes to /injuries/log on tap. */}
        <InjuriesCard />

        {/* Daily intention — live data, three states + habit stub. */}
        <IntentionCard />

        {/* Habits — live data: chips with streaks, check circles, + Add. */}
        <HabitsStrip />
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F2EDE4' },
  scroll: { padding: 20 },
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

})
