import { useCallback, useEffect, useState } from 'react'
import { useFocusEffect } from 'expo-router'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'
import { formatIsoDate } from '../lib/date'
import type { Database } from '../types/database.types'

type IntentionRow = Database['public']['Tables']['daily_intentions']['Row']
export type Intention = IntentionRow

type State = {
  intention: Intention | null
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

/**
 * The current user's intention for today, or null if none set yet.
 *
 * Keyed on `intention_date = today` (local YYYY-MM-DD). The row's uniqueness
 * on (user_id, intention_date) means .maybeSingle() returns 0 or 1 rows and
 * never surfaces a "multiple rows" error.
 */
export function useTodayIntention(): State {
  const { session } = useAuth()
  const userId = session?.user?.id ?? null

  const [intention, setIntention] = useState<Intention | null>(null)
  const [loading, setLoading] = useState<boolean>(userId !== null)
  const [error, setError] = useState<string | null>(null)

  // Mount-time fetch with a cancellation flag — same pattern as the other
  // user-scoped hooks in this project. setState happens inside the .then()
  // callback so the react-hooks/set-state-in-effect lint stays quiet.
  useEffect(() => {
    if (!userId) return
    let cancelled = false
    fetchToday(userId).then(({ data, error: queryError }) => {
      if (cancelled) return
      if (queryError) {
        setError(queryError.message)
        setLoading(false)
        return
      }
      setIntention(data)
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
    const { data, error: queryError } = await fetchToday(userId)
    if (queryError) {
      setError(queryError.message)
      setLoading(false)
      return
    }
    setIntention(data)
    setLoading(false)
  }, [userId])

  // Refetch when Home gains focus — covers returning from the Set-Intention
  // screen, same as useActiveInjuries does for the injuries card.
  useFocusEffect(
    useCallback(() => {
      refetch()
    }, [refetch]),
  )

  return { intention, loading, error, refetch }
}

async function fetchToday(userId: string) {
  return supabase
    .from('daily_intentions')
    .select('*')
    .eq('user_id', userId)
    .eq('intention_date', formatIsoDate(new Date()))
    .maybeSingle()
}
