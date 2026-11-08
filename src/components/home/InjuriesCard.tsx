import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { useSafeNavigate } from '../../hooks/useSafeNavigate'
import { useActiveInjuries, ActiveInjury } from '../../hooks/useActiveInjuries'
import { selectionLabel } from '../../lib/injuries'
import type { Database } from '../../types/database.types'

type Severity = Database['public']['Enums']['severity']
type InjuryStatus = Database['public']['Enums']['injury_status']

// Severity badge styling. Mild intentionally reads calmest so the eye lands on
// moderate/severe first in a list.
const SEVERITY_STYLE: Record<Severity, { bg: string; fg: string; label: string }> = {
  mild:     { bg: '#ECEEE1', fg: '#556B4A', label: 'Mild' },
  moderate: { bg: '#FBF3E0', fg: '#8A5A0E', label: 'Moderate' },
  severe:   { bg: '#F5E6E9', fg: '#6B2737', label: 'Severe' },
}

const STATUS_STYLE: Record<InjuryStatus, { bg: string; fg: string; label: string }> = {
  active:   { bg: '#FBF3E0', fg: '#8A5A0E', label: 'Active' },
  healing:  { bg: '#ECEEE1', fg: '#556B4A', label: 'Healing' },
  // Not shown by the hook, but typed completeness keeps the lookup total.
  resolved: { bg: '#ECE7DD', fg: '#78685A', label: 'Resolved' },
}

function LoadingState() {
  // Two skeleton bars at roughly the heights of the subhead and muted lines
  // the real content uses, so the card doesn't jump when data arrives.
  return (
    <View>
      <View style={[styles.skeleton, { width: '55%', height: 18, marginTop: 2 }]} />
      <View style={[styles.skeleton, { width: '80%', height: 14, marginTop: 10 }]} />
    </View>
  )
}

function EmptyState() {
  return (
    <>
      <Text style={styles.cardSubhead}>No active injuries</Text>
      <Text style={styles.cardMuted}>Log one if something&apos;s bothering you.</Text>
    </>
  )
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <>
      <Text style={styles.cardSubhead}>Couldn&apos;t load injuries</Text>
      <Text style={styles.cardMuted}>Check your connection and try again.</Text>
      <TouchableOpacity
        onPress={(e) => {
          // Stop the card's own onPress from firing when the user wanted to retry.
          e.stopPropagation()
          onRetry()
        }}
        style={styles.retryButton}
      >
        <Text style={styles.retryText}>Try again</Text>
      </TouchableOpacity>
    </>
  )
}

function InjuryRow({ injury }: { injury: ActiveInjury }) {
  const { push } = useSafeNavigate()
  // selectionLabel knows: 'other' with notes → use notes (truncated); otherwise
  // the enum-driven label with the Left/Right prefix for lateral areas.
  const title = selectionLabel(injury.body_area, injury.laterality, injury.notes)
  const sev = SEVERITY_STYLE[injury.severity]
  const stat = STATUS_STYLE[injury.status]
  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={() => push({ pathname: '/injuries/[id]', params: { id: injury.id } })}
      style={styles.row}
    >
      <Text style={styles.rowTitle} numberOfLines={1}>{title}</Text>
      <View style={styles.badges}>
        <View style={[styles.pill, { backgroundColor: sev.bg }]}>
          <Text style={[styles.pillText, { color: sev.fg }]}>{sev.label}</Text>
        </View>
        <View style={[styles.pill, { backgroundColor: stat.bg }]}>
          <Text style={[styles.pillText, { color: stat.fg }]}>{stat.label}</Text>
        </View>
      </View>
    </TouchableOpacity>
  )
}

export default function InjuriesCard() {
  const { injuries, loading, error, refetch } = useActiveInjuries()
  const { push } = useSafeNavigate()
  const openLog = () => push('/injuries/log')
  const hasRows = !loading && !error && injuries.length > 0

  // When the card has no rows (empty/loading/error), the whole surface is
  // tappable → Log form. When it has rows, individual rows are their own tap
  // targets (→ detail), and a small "Log another" link sits below so Log is
  // still reachable without hiding behind a row.
  const Shell: React.ElementType = hasRows ? View : TouchableOpacity
  const shellProps = hasRows ? {} : { activeOpacity: 0.85, onPress: openLog }

  return (
    <Shell style={styles.card} {...shellProps}>
      <Text style={styles.cardLabel}>Active injuries</Text>
      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState onRetry={refetch} />
      ) : injuries.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <View style={{ gap: 10 }}>
            {injuries.map((i) => (
              <InjuryRow key={i.id} injury={i} />
            ))}
          </View>
          <TouchableOpacity onPress={openLog} style={styles.logAnother} hitSlop={6}>
            <Text style={styles.logAnotherText}>+ Log another</Text>
          </TouchableOpacity>
        </>
      )}
    </Shell>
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
  cardSubhead: { fontSize: 16, fontWeight: '500', color: '#1F1A15' },
  cardMuted: { fontSize: 14, color: '#78685A', marginTop: 4, lineHeight: 20 },

  skeleton: { backgroundColor: '#ECE7DD', borderRadius: 6 },

  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  rowTitle: { fontSize: 15, fontWeight: '500', color: '#1F1A15', flexShrink: 1 },
  badges: { flexDirection: 'row', gap: 6 },
  pill: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  pillText: { fontSize: 12, fontWeight: '500' },

  logAnother: { marginTop: 14, alignSelf: 'flex-start' },
  logAnotherText: { color: '#6B2737', fontSize: 13, fontWeight: '500' },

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
  retryText: { color: '#6B2737', fontSize: 14, fontWeight: '500' },
})
