import { useCallback, useEffect, useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router, useLocalSearchParams } from 'expo-router'
import { useSafeNavigate } from '../../hooks/useSafeNavigate'
import { useSubmitLock } from '../../hooks/useSubmitLock'
import { supabase } from '../../lib/supabase'
import { selectionLabel } from '../../lib/injuries'
import OptionCard from '../../components/onboarding/OptionCard'
import type { Database } from '../../types/database.types'

type InjuryRow = Database['public']['Tables']['injuries']['Row']
type InjuryStatus = Database['public']['Enums']['injury_status']
type Severity = Database['public']['Enums']['severity']

const SEVERITY_OPTIONS: { value: Severity; label: string; helper: string }[] = [
  { value: 'mild',     label: 'Mild',     helper: 'Noticeable, doesn’t limit training.' },
  { value: 'moderate', label: 'Moderate', helper: 'Changes how you train or move.' },
  { value: 'severe',   label: 'Severe',   helper: 'Pain at rest, limits daily life.' },
]

const STATUS_OPTIONS: { value: InjuryStatus; label: string; helper: string }[] = [
  { value: 'active',   label: 'Active',   helper: 'Hurts now; not better yet.' },
  { value: 'healing',  label: 'Healing',  helper: 'Getting better, still mindful.' },
  { value: 'resolved', label: 'Resolved', helper: 'Done; keep it in the record.' },
]

const SEVERITY_LABEL: Record<Severity, string> = {
  mild: 'Mild',
  moderate: 'Moderate',
  severe: 'Severe',
}

const STATUS_LABEL: Record<InjuryStatus, string> = {
  active: 'Active',
  healing: 'Healing',
  resolved: 'Resolved',
}

function formatStartedAt(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

/**
 * Edit buffer. Kept separate from the fetched row so Cancel can discard
 * without triggering a refetch. Seeded from the row on each enter-edit.
 */
type EditBuffer = {
  severity: Severity
  status: InjuryStatus
  notes: string
}

export default function InjuryDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [injury, setInjury] = useState<InjuryRow | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // Single "working" flag covers status change, delete, and edit-save so the
  // UI disables consistently during any mutation.
  // Named `working` because it gates every mutating button on this screen,
  // not just one submit.
  const { submitting: working, run } = useSubmitLock()

  const [editing, setEditing] = useState(false)
  const [edit, setEdit] = useState<EditBuffer | null>(null)

  async function fetchById(injuryId: string) {
    return supabase.from('injuries').select('*').eq('id', injuryId).single()
  }

  // Mount-time fetch with cancellation flag so a stale response can't clobber
  // state after id changes or the component unmounts. All setState happens
  // inside the async callback.
  useEffect(() => {
    if (!id) {
      let cancelled = false
      Promise.resolve().then(() => {
        if (cancelled) return
        setError('Missing injury id.')
        setLoading(false)
      })
      return () => {
        cancelled = true
      }
    }
    let cancelled = false
    fetchById(id).then(({ data, error: queryError }) => {
      if (cancelled) return
      if (queryError) {
        setError(queryError.message)
        setLoading(false)
        return
      }
      setInjury(data)
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [id])

  const retry = useCallback(async () => {
    if (!id) return
    setLoading(true)
    setError(null)
    const { data, error: queryError } = await fetchById(id)
    if (queryError) {
      setError(queryError.message)
      setLoading(false)
      return
    }
    setInjury(data)
    setLoading(false)
  }, [id])

  function enterEdit() {
    if (!injury) return
    setEdit({
      severity: injury.severity,
      status: injury.status,
      notes: injury.notes ?? '',
    })
    setEditing(true)
  }

  function cancelEdit() {
    setEditing(false)
    setEdit(null)
  }

  /**
   * Append to injury_status_history mirroring the quick-action buttons. Kept
   * as a shared helper so edit-save and the one-tap buttons both go through
   * one place. The brief listed `user_id` on the history row, but the schema
   * only exposes (id, injury_id, status, changed_at, notes) — writing what
   * exists. If a DB trigger already does this on injuries UPDATE, we double-
   * write; easier to detect than a silent missing audit entry.
   */
  async function appendHistory(injuryId: string, next: InjuryStatus, now: string) {
    const { error: histError } = await supabase
      .from('injury_status_history')
      .insert({ injury_id: injuryId, status: next, changed_at: now })
    if (histError && __DEV__) {
      console.warn('[injury-detail] audit insert failed:', histError.message)
    }
  }

  async function changeStatus(next: InjuryStatus) {
    if (!injury) return
    await run(async () => {
      const now = new Date().toISOString()
      const patch: Database['public']['Tables']['injuries']['Update'] = {
        status: next,
        ...(next === 'resolved' ? { resolved_at: now } : {}),
      }
      const { error: updateError } = await supabase
        .from('injuries')
        .update(patch)
        .eq('id', injury.id)
      if (updateError) {
        Alert.alert('Could not update', updateError.message)
        return
      }
      await appendHistory(injury.id, next, now)
      router.back()
    })
  }

  async function saveEdit() {
    if (!injury || !edit) return
    await run(async () => {
      const trimmedNotes = edit.notes.trim()
      const statusChanged = edit.status !== injury.status
      const now = new Date().toISOString()
      const patch: Database['public']['Tables']['injuries']['Update'] = {
        severity: edit.severity,
        status: edit.status,
        notes: trimmedNotes === '' ? null : trimmedNotes,
        // Mirror the quick-action resolved_at behavior so the resolved badge on
        // the detail view reflects the first time the user marked it resolved.
        ...(statusChanged && edit.status === 'resolved' ? { resolved_at: now } : {}),
      }
      const { error: updateError } = await supabase
        .from('injuries')
        .update(patch)
        .eq('id', injury.id)
      if (updateError) {
        Alert.alert('Could not save', updateError.message)
        return
      }
      if (statusChanged) await appendHistory(injury.id, edit.status, now)

      // Refetch to pick up any server-side changes (updated_at, trigger side-
      // effects) before dropping back to read-only, so the view reflects truth.
      const { data: fresh, error: fetchError } = await fetchById(injury.id)
      if (fetchError || !fresh) {
        // Non-fatal: the save succeeded, we just couldn't refetch. Fall back to
        // the local patch so the UI still updates.
        setInjury({
          ...injury,
          severity: edit.severity,
          status: edit.status,
          notes: trimmedNotes === '' ? null : trimmedNotes,
        })
      } else {
        setInjury(fresh)
      }
      setEditing(false)
      setEdit(null)
    })
  }

  function confirmDelete() {
    if (!injury) return
    Alert.alert(
      'Delete this injury?',
      'This removes the row permanently. The audit log stays.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: doDelete },
      ],
    )
  }

  async function doDelete() {
    if (!injury) return
    await run(async () => {
      const { error: deleteError } = await supabase
        .from('injuries')
        .delete()
        .eq('id', injury.id)
      if (deleteError) {
        Alert.alert('Could not delete', deleteError.message)
        return
      }
      router.back()
    })
  }

  // --- Render -------------------------------------------------------------

  if (loading) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <TopBar title="" />
        <View style={styles.center}>
          <ActivityIndicator color="#6B2737" />
        </View>
      </SafeAreaView>
    )
  }

  if (error || !injury) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <TopBar title="Not found" />
        <View style={styles.center}>
          <Text style={styles.errorText}>{error ?? 'Injury not found.'}</Text>
          <TouchableOpacity onPress={retry} style={styles.retryButton}>
            <Text style={styles.retryText}>Try again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  const title = selectionLabel(injury.body_area, injury.laterality, injury.notes)

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <TopBar title="Injury" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.heading}>{title}</Text>

          {/* Body area / laterality / started_at stay read-only even in edit
              mode — if those are wrong the brief says to delete and re-log. */}
          <Section label="Started">
            <Text style={styles.sectionValue}>{formatStartedAt(injury.started_at)}</Text>
          </Section>

          {editing && edit ? (
            <EditFields edit={edit} setEdit={setEdit} />
          ) : (
            <ReadOnlyFields injury={injury} />
          )}

          {!editing && injury.resolved_at && (
            <Section label="Resolved">
              <Text style={styles.sectionValue}>{formatStartedAt(injury.resolved_at)}</Text>
            </Section>
          )}

          <View style={styles.actionBlock}>
            {editing ? (
              <>
                <TouchableOpacity
                  style={[styles.actionButton, working && styles.actionButtonDisabled]}
                  onPress={saveEdit}
                  disabled={working}
                >
                  {working ? (
                    <ActivityIndicator color="#F2EDE4" />
                  ) : (
                    <Text style={styles.actionText}>Save</Text>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.cancelButton, working && styles.actionButtonDisabled]}
                  onPress={cancelEdit}
                  disabled={working}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                {injury.status === 'active' && (
                  <TouchableOpacity
                    style={[styles.actionButton, working && styles.actionButtonDisabled]}
                    onPress={() => changeStatus('healing')}
                    disabled={working}
                  >
                    <Text style={styles.actionText}>Mark as healing</Text>
                  </TouchableOpacity>
                )}
                {(injury.status === 'active' || injury.status === 'healing') && (
                  <TouchableOpacity
                    style={[styles.actionButton, working && styles.actionButtonDisabled]}
                    onPress={() => changeStatus('resolved')}
                    disabled={working}
                  >
                    <Text style={styles.actionText}>Mark as resolved</Text>
                  </TouchableOpacity>
                )}
                {/* Edit sits between the status quick actions and Delete:
                    secondary styling (ox-blood text on a bordered card) sets
                    it apart from the filled status buttons without competing
                    with the destructive Delete below it. */}
                <TouchableOpacity
                  style={[styles.secondaryButton, working && styles.actionButtonDisabled]}
                  onPress={enterEdit}
                  disabled={working}
                >
                  <Text style={styles.secondaryText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.deleteButton, working && styles.actionButtonDisabled]}
                  onPress={confirmDelete}
                  disabled={working}
                >
                  <Text style={styles.deleteText}>Delete</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

function ReadOnlyFields({ injury }: { injury: InjuryRow }) {
  return (
    <>
      <Section label="Severity">
        <Text style={styles.sectionValue}>{SEVERITY_LABEL[injury.severity]}</Text>
      </Section>
      <Section label="Status">
        <Text style={styles.sectionValue}>{STATUS_LABEL[injury.status]}</Text>
      </Section>
      <Section label="Notes">
        <Text style={injury.notes ? styles.sectionValue : styles.sectionMuted}>
          {injury.notes?.trim() || 'None.'}
        </Text>
      </Section>
    </>
  )
}

function EditFields({
  edit,
  setEdit,
}: {
  edit: EditBuffer
  setEdit: (next: EditBuffer) => void
}) {
  return (
    <>
      <Text style={styles.editGroupLabel}>Severity</Text>
      {SEVERITY_OPTIONS.map((o) => (
        <OptionCard
          key={o.value}
          label={o.label}
          helper={o.helper}
          selected={edit.severity === o.value}
          onPress={() => setEdit({ ...edit, severity: o.value })}
        />
      ))}

      <Text style={styles.editGroupLabel}>Status</Text>
      {STATUS_OPTIONS.map((o) => (
        <OptionCard
          key={o.value}
          label={o.label}
          helper={o.helper}
          selected={edit.status === o.value}
          onPress={() => setEdit({ ...edit, status: o.value })}
        />
      ))}

      <Text style={styles.editGroupLabel}>Notes</Text>
      <TextInput
        style={styles.notesInput}
        placeholder="Any additional context."
        placeholderTextColor="#A0907D"
        value={edit.notes}
        onChangeText={(t) => setEdit({ ...edit, notes: t })}
        multiline
        textAlignVertical="top"
      />
    </>
  )
}

function TopBar({ title }: { title: string }) {
  const { back } = useSafeNavigate()
  return (
    <View style={styles.topBar}>
      <TouchableOpacity onPress={() => back()} style={styles.backButton} hitSlop={12}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>
      <Text style={styles.topBarTitle}>{title}</Text>
      <View style={styles.topRightSpacer} />
    </View>
  )
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionLabel}>{label}</Text>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F2EDE4' },
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },

  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  backButton: { paddingVertical: 8, paddingHorizontal: 4, minWidth: 80 },
  backText: { color: '#6B2737', fontSize: 15, fontWeight: '500' },
  topBarTitle: { flex: 1, textAlign: 'center', fontSize: 18, fontWeight: '500', color: '#1F1A15' },
  topRightSpacer: { minWidth: 80 },

  scroll: { paddingHorizontal: 20, paddingBottom: 40 },

  heading: { fontSize: 28, fontWeight: '500', color: '#1F1A15', marginBottom: 24, marginTop: 4 },

  section: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E8DFD0',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#A0907D',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  sectionValue: { fontSize: 16, color: '#1F1A15' },
  sectionMuted: { fontSize: 15, color: '#A0907D', fontStyle: 'italic' },

  editGroupLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#A0907D',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 24,
    marginBottom: 10,
  },
  notesInput: {
    backgroundColor: '#FBF7EF',
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    color: '#1F1A15',
    minHeight: 100,
    borderWidth: 1,
    borderColor: '#E8DFD0',
  },

  errorText: { fontSize: 15, color: '#78685A', textAlign: 'center', marginBottom: 16 },

  actionBlock: { marginTop: 32, gap: 10 },
  actionButton: {
    backgroundColor: '#6B2737',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  actionButtonDisabled: { opacity: 0.6 },
  actionText: { color: '#F2EDE4', fontSize: 15, fontWeight: '500' },

  cancelButton: {
    backgroundColor: 'transparent',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8DFD0',
  },
  cancelText: { color: '#1F1A15', fontSize: 15, fontWeight: '500' },

  // Secondary action (Edit) — bordered, ox-blood text. Sits between the filled
  // status quick-actions and the destructive Delete to read as a lower-weight
  // "change multiple fields" option.
  secondaryButton: {
    backgroundColor: 'transparent',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#6B2737',
  },
  secondaryText: { color: '#6B2737', fontSize: 15, fontWeight: '500' },

  deleteButton: {
    backgroundColor: 'transparent',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8DFD0',
    marginTop: 8,
  },
  deleteText: { color: '#A83344', fontSize: 15, fontWeight: '500' },

  retryButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E8DFD0',
    backgroundColor: '#FBF7EF',
  },
  retryText: { color: '#6B2737', fontSize: 14, fontWeight: '500' },
})
