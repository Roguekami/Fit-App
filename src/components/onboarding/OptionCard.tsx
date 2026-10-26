import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'

type Props = {
  label: string
  helper?: string
  selected: boolean
  onPress: () => void
}

export default function OptionCard({ label, helper, selected, onPress }: Props) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[styles.card, selected && styles.cardSelected]}
    >
      <View style={styles.row}>
        <View style={[styles.bullet, selected && styles.bulletSelected]} />
        <View style={styles.text}>
          <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
          {helper && <Text style={styles.helper}>{helper}</Text>}
        </View>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FBF7EF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E8DFD0',
  },
  cardSelected: { backgroundColor: '#EDDEE2', borderColor: '#6B2737' },
  row: { flexDirection: 'row', alignItems: 'center' },
  bullet: {
    width: 16, height: 16, borderRadius: 8,
    borderWidth: 1.5, borderColor: '#A0907D',
    marginRight: 16,
  },
  bulletSelected: { borderColor: '#6B2737', backgroundColor: '#6B2737' },
  text: { flex: 1 },
  label: { fontSize: 16, fontWeight: '500', color: '#1F1A15' },
  labelSelected: { color: '#6B2737' },
  helper: { fontSize: 13, color: '#78685A', marginTop: 4, lineHeight: 18 },
})
