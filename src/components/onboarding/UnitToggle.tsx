import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'

type Props<T extends string> = {
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}

export default function UnitToggle<T extends string>({ value, options, onChange }: Props<T>) {
  return (
    <View style={styles.row}>
      {options.map((opt) => {
        const selected = opt.value === value
        return (
          <TouchableOpacity
            key={opt.value}
            activeOpacity={0.8}
            onPress={() => onChange(opt.value)}
            style={[styles.chip, selected && styles.chipSelected]}
          >
            <Text style={[styles.label, selected && styles.labelSelected]}>{opt.label}</Text>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', backgroundColor: '#FBF7EF', borderRadius: 12, padding: 4, borderWidth: 1, borderColor: '#E8DFD0' },
  chip: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  chipSelected: { backgroundColor: '#6B2737' },
  label: { fontSize: 14, color: '#78685A', fontWeight: '500' },
  labelSelected: { color: '#F2EDE4' },
})
