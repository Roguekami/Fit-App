import { View, Text, StyleSheet } from 'react-native'

type Props = { step: number; total: number }

export default function ProgressBar({ step, total }: Props) {
  const pct = Math.max(0, Math.min(1, step / total))
  return (
    <View style={styles.wrap}>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct * 100}%` }]} />
      </View>
      <Text style={styles.label}>Step {step} of {total}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 32 },
  track: { height: 4, backgroundColor: '#E8DFD0', borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4, backgroundColor: '#6B2737' },
  label: { fontSize: 13, color: '#78685A', marginTop: 8 },
})
