import { useCallback, useEffect, useState } from 'react'
import { useFocusEffect } from 'expo-router'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'
import type { Database } from '../types/database.types'

type InjuryRow = Database['public']['Tables']['injuries']['Row']

// Narrow projection — the home card never needs resolved_at/updated_at.
// `notes` is included because free-text 'other' injuries are labelled by their
// notes value instead of the enum label on the card.
// Expand this and the .select() string together if a consumer needs more.
export type ActiveInjury = Pick<
  InjuryRow,
  'id' | 'body_area' | 'laterality' | 'severity' | 'status' | 'started_at' | 'notes'
>

type State = {
  injuries: ActiveInjury[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

async function fetchActive(userId: string) {
  // The .eq('user_id', ...) is defense in depth: Supabase RLS should already
  // restrict rows to the signed-in user, but filtering client-side turns a
  // misconfigured policy into zero rows instead of someone else's data.
  return supabase
    .from('injuries')
    .select('id, body_area, laterality, severity, status, started_at, notes')
    .eq('user_id', userId)
    .in('status', ['active', 'healing'])
    .order('started_at', { ascending: false })
}

/**
 * Current user's active and healing injuries, newest-started first.
 */
export function useActiveInjuries(): State {
  const { session } = useAuth()
  const userId = session?.user?.id ?? null

  const [injuries, setInjuries] = useState<ActiveInjury[]>([])
  // Start loading only when there is a user to query for; otherwise the UI
  // would flash a spinner before settling into the empty state.
  const [loading, setLoading] = useState<boolean>(userId !== null)
  const [error, setError] = useState<string | null>(null)

  // Mount-time fetch runs with a cancellation flag so a stale response can't
  // clobber state after userId changes or the component unmounts. All setState
  // happens inside the .then() callback — synchronous setState in the effect
  // body would cause cascading renders.
  //
  // The null-userId branch is handled by the initial state (loading starts
  // false, injuries empty) and by the (tabs) layout's redirect: by the time
  // this hook mounts, session is guaranteed non-null, so a sign-out just
  // unmounts the subtree instead of flipping back to a loading state.
  useEffect(() => {
    if (!userId) return
    let cancelled = false
    fetchActive(userId).then(({ data, error: queryError }) => {
      if (cancelled) return
      if (queryError) {
        setError(queryError.message)
        setLoading(false)
        return
      }
      setInjuries(data ?? [])
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [userId])

  const refetch = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    setError(null)
    const { data, error: queryError } = await fetchActive(userId)
    if (queryError) {
      setError(queryError.message)
      setLoading(false)
      return
    }
    setInjuries(data ?? [])
    setLoading(false)
  }, [userId])

  // Refetch when the hosting screen gains focus. Covers the common case of
  // returning from the Log-Injury form: the new row needs to show up on Home
  // without a manual pull-to-refresh. useFocusEffect also fires once on mount,
  // which overlaps with the mount useEffect above, but Supabase can handle the
  // extra request and both resolutions converge on the same state.
  useFocusEffect(
    useCallback(() => {
      refetch()
    }, [refetch]),
  )

  return { injuries, loading, error, refetch }
}
