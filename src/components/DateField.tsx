import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Platform } from 'react-native'
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker'
import { parseIsoDate, formatIsoDate, yearsAgo } from '../lib/date'

type Props = {
  value: string
  onChange: (iso: string) => void
  placeholder?: string
}

// Nobody picking a birth date wants to start at today and scroll back decades.
const SEED_AGE = 25
const OLDEST_AGE = 120

/**
 * Date entry with two paths onto one value: type YYYY-MM-DD directly, or pick
 * day/month/year from the native wheels. `value` stays the single source of
 * truth so the two can never drift apart.
 */
export default function DateField({ value, onChange, placeholder = 'YYYY-MM-DD' }: Props) {
  const [showIosPicker, setShowIosPicker] = useState(false)

  const today = new Date()
  const selected = parseIsoDate(value)
  const seed = selected ?? yearsAgo(SEED_AGE, today)
  const minimumDate = yearsAgo(OLDEST_AGE, today)

  function openPicker() {
    if (Platform.OS === 'android') {
      // The library recommends the imperative API on Android, where the picker
      // is a dialog rather than an inline view.
      DateTimePickerAndroid.open({
        value: seed,
        mode: 'date',
        display: 'spinner',
        maximumDate: today,
        minimumDate,
        // onValueChange fires only when the user picks a value (not on dismiss),
        // and the date is guaranteed non-null — unlike the deprecated onChange,
        // which fired on dismiss too with an undefined date.
        onValueChange: (_event, date) => {
          onChange(formatIsoDate(date))
        },
      })
      return
    }
    setShowIosPicker(true)
  }

  return (
    <View>
      <TextInput
        style={styles.input}
        placeholder={placeholder}
        placeholderTextColor="#A0907D"
        value={value}
        onChangeText={onChange}
        keyboardType="numbers-and-punctuation"
        autoCorrect={false}
      />

      {/* The native picker has no web version; there the date is typed. */}
      {Platform.OS !== 'web' && (
        <TouchableOpacity style={styles.pickButton} onPress={openPicker}>
          <Text style={styles.pickButtonText}>Pick a date</Text>
        </TouchableOpacity>
      )}

      {showIosPicker && (
        <View style={styles.pickerWrap}>
          <DateTimePicker
            value={seed}
            mode="date"
            display="spinner"
            maximumDate={today}
            minimumDate={minimumDate}
            onValueChange={(_event, date) => onChange(formatIsoDate(date))}
            onDismiss={() => setShowIosPicker(false)}
          />
          <TouchableOpacity style={styles.done} onPress={() => setShowIosPicker(false)}>
            <Text style={styles.doneText}>Done</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  input: { backgroundColor: '#FBF7EF', borderRadius: 12, padding: 16, fontSize: 16, color: '#1F1A15', marginBottom: 12, textAlign: 'center' },
  pickButton: { backgroundColor: '#FBF7EF', borderRadius: 12, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: '#E8DFD0', marginBottom: 16 },
  pickButtonText: { color: '#1F1A15', fontSize: 15, fontWeight: '500' },
  pickerWrap: { backgroundColor: '#FBF7EF', borderRadius: 12, marginBottom: 16, paddingBottom: 8 },
  done: { alignItems: 'center', paddingVertical: 12 },
  doneText: { color: '#6B2737', fontSize: 15, fontWeight: '500' },
})
