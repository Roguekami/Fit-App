import { useState } from 'react'
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import OptionCard from '../onboarding/OptionCard'
import {
  BodyArea,
  Laterality,
  OTHER_AREAS,
  PAIRED_AREAS,
  bodyAreaLabel,
} from '../../lib/injuries'

/**
 * Result shape the picker emits. `notesSeed` is set only for the "Something
 * else" path — the parent uses it to pre-fill the Notes field so the user's
 * description survives into the inserted row.
 */
export type OtherPicked = {
  body_area: BodyArea
  laterality: Laterality
  notesSeed?: string
}

type Props = {
  visible: boolean
  onClose: () => void
  onPick: (picked: OtherPicked) => void
}

// Three sub-steps inside the modal: list → (laterality for paired areas, or
// freetext for "Something else"). Centre-line choices skip straight to onPick.
type Step =
  | { kind: 'list' }
  | { kind: 'laterality'; area: BodyArea }
  | { kind: 'freetext' }

const LATERALITY_OPTIONS: { value: Laterality; label: string; helper: string }[] = [
  { value: 'left',      label: 'Left',       helper: 'Left side only.' },
  { value: 'right',     label: 'Right',      helper: 'Right side only.' },
  { value: 'bilateral', label: 'Both sides', helper: 'Left and right together.' },
]

export default function OtherAreaPicker({ visible, onClose, onPick }: Props) {
  const [step, setStep] = useState<Step>({ kind: 'list' })
  const [description, setDescription] = useState('')

  // Reset back to the list each time the modal re-opens, so returning doesn't
  // leave the user mid-flow in whatever branch they visited last. Wired via
  // Modal.onShow (below) rather than a useEffect, which would be synchronous
  // setState inside an effect — flagged by react-hooks/set-state-in-effect.
  function resetToList() {
    setStep({ kind: 'list' })
    setDescription('')
  }

  function pickFromList(area: BodyArea) {
    if (PAIRED_AREAS.has(area)) {
      setStep({ kind: 'laterality', area })
      return
    }
    // Center-line areas in the Other list (trapezius, obliques, groin) go
    // straight through as bilateral.
    onPick({ body_area: area, laterality: 'bilateral' })
    onClose()
  }

  function pickLaterality(l: Laterality) {
    if (step.kind !== 'laterality') return
    onPick({ body_area: step.area, laterality: l })
    onClose()
  }

  function submitFreetext() {
    const trimmed = description.trim()
    if (trimmed.length === 0) return
    onPick({ body_area: 'other', laterality: 'bilateral', notesSeed: trimmed })
    onClose()
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      onShow={resetToList}
    >
      <View style={styles.scrim}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.sheetWrap}
        >
          <View style={styles.sheet}>
            {/* Header: back arrow only when drilled in. Cancel always visible. */}
            <View style={styles.header}>
              {step.kind === 'list' ? (
                <View style={styles.headerSpacer} />
              ) : (
                <TouchableOpacity onPress={() => setStep({ kind: 'list' })} hitSlop={12}>
                  <Text style={styles.headerLink}>← Back</Text>
                </TouchableOpacity>
              )}
              <Text style={styles.headerTitle}>
                {step.kind === 'list' && 'Pick an area'}
                {step.kind === 'laterality' && `Which side? (${bodyAreaLabel(step.area)})`}
                {step.kind === 'freetext' && 'Describe it'}
              </Text>
              <TouchableOpacity onPress={onClose} hitSlop={12}>
                <Text style={styles.headerLink}>Cancel</Text>
              </TouchableOpacity>
            </View>

            {step.kind === 'list' && (
              <ScrollView contentContainerStyle={styles.listBody} keyboardShouldPersistTaps="handled">
                {OTHER_AREAS.map((area) => (
                  <TouchableOpacity
                    key={area}
                    style={styles.row}
                    onPress={() => pickFromList(area)}
                  >
                    <Text style={styles.rowLabel}>{bodyAreaLabel(area)}</Text>
                    <Text style={styles.rowChevron}>›</Text>
                  </TouchableOpacity>
                ))}
                <TouchableOpacity
                  style={[styles.row, styles.rowFreeText]}
                  onPress={() => setStep({ kind: 'freetext' })}
                >
                  <Text style={styles.rowLabel}>Something else</Text>
                  <Text style={styles.rowChevron}>›</Text>
                </TouchableOpacity>
              </ScrollView>
            )}

            {step.kind === 'laterality' && (
              <View style={styles.lateralityBody}>
                {LATERALITY_OPTIONS.map((o) => (
                  <OptionCard
                    key={o.value}
                    label={o.label}
                    helper={o.helper}
                    selected={false}
                    onPress={() => pickLaterality(o.value)}
                  />
                ))}
              </View>
            )}

            {step.kind === 'freetext' && (
              <View style={styles.freetextBody}>
                <Text style={styles.freetextHint}>
                  Short description — e.g. &quot;jaw&quot;, &quot;ribs&quot;, &quot;tailbone&quot;. We&apos;ll store it in notes.
                </Text>
                <TextInput
                  style={styles.freetextInput}
                  placeholder="What hurts?"
                  placeholderTextColor="#A0907D"
                  value={description}
                  onChangeText={setDescription}
                  autoFocus
                  returnKeyType="done"
                  onSubmitEditing={submitFreetext}
                />
                <TouchableOpacity
                  style={[styles.primaryButton, description.trim() === '' && styles.primaryButtonDisabled]}
                  onPress={submitFreetext}
                  disabled={description.trim() === ''}
                >
                  <Text style={styles.primaryButtonText}>Add</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(31, 26, 21, 0.45)', justifyContent: 'flex-end' },
  sheetWrap: { width: '100%' },
  sheet: {
    backgroundColor: '#F2EDE4',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
    paddingBottom: 24,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E8DFD0',
  },
  headerSpacer: { width: 60 },
  headerTitle: { fontSize: 15, fontWeight: '500', color: '#1F1A15', flex: 1, textAlign: 'center' },
  headerLink: { fontSize: 15, color: '#6B2737', fontWeight: '500', minWidth: 60 },

  listBody: { paddingHorizontal: 20, paddingVertical: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#E8DFD0',
  },
  rowFreeText: { marginTop: 8, borderTopWidth: 1, borderTopColor: '#E8DFD0' },
  rowLabel: { fontSize: 16, color: '#1F1A15' },
  rowChevron: { fontSize: 18, color: '#A0907D' },

  lateralityBody: { paddingHorizontal: 20, paddingVertical: 16 },

  freetextBody: { paddingHorizontal: 20, paddingVertical: 20 },
  freetextHint: { fontSize: 13, color: '#78685A', marginBottom: 10, lineHeight: 18 },
  freetextInput: {
    backgroundColor: '#FBF7EF',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1F1A15',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E8DFD0',
  },
  primaryButton: {
    backgroundColor: '#6B2737',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  primaryButtonDisabled: { opacity: 0.5 },
  primaryButtonText: { color: '#F2EDE4', fontSize: 16, fontWeight: '500' },
})
