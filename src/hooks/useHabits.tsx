import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'
import { formatIsoDate } from '../lib/date'
import { computeStreak, type HabitRow, type HabitSource } from '../lib/habits'

/** A habit plus the derived numbers the UI shows. */
export type HabitWithStats = Pick<HabitRow, 'id' | 'name' | 'source' | 'start_date' | 'created_at'> & {
  /** Whether today already has a met check-in. Drives the chip's circle. */
  checkedToday: boolean
  /** Consecutive days, per computeStreak's today/yesterday rule. */
  streak: number
  /** All-time count of met check-ins. */
  total: number
}

type HabitsState = {
  habits: HabitWithStats[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
  /** Adds or removes today's check-in. Resolves to an error message, or null. */
  toggleCheckIn: (habitId: string) => Promise<string | null>
  /** Inserts a habit. Resolves to an error message, or null. */
  createHabit: (name: string, source?: HabitSource) => Promise<string | null>
  /** True while this habit's check-in write is in flight. */
  isToggling: (habitId: string) => boolean
}

const HabitsContext = createContext<HabitsState>({
  habits: [],
  loading: false,
  error: null,
  refetch: async () => {},
  toggleCheckIn: async () => null,
  createHabit: async () => null,
  isToggling: () => false,
})

async function fetchHabits(userId: string) {
  // .eq('user_id') is defence in depth: RLS should already scope these rows,
  // so a misconfigured policy yields zero rows rather than someone else's.
  return supabase
    .from('habits')
    .select('id, name, source, start_date, created_at')
    .eq('user_id', userId)
    .is('archived_at', null)
    .order('created_at', { ascending: true })
}

/**
 * Single source of truth for the signed-in user's habits.
 *
 * This is a provider rather than a plain hook on purpose. Each call of a plain
 * hook gets its own state, so the Create screen and Home each held a separate
 * copy of the list: adding a habit updated the Create screen's copy, and Home's
 * copy only caught up when its focus effect happened to fire — which is why a
 * new habit appeared to need an app refresh. One shared store means the insert
 * updates the list Home is already rendering.
 *
 * Deliberately no navigation hooks in here. This provider sits above the
 * navigator in the root layout, and in SDK 58 useNavigation (which
 * useFocusEffect calls) throws outside a navigator. Focus-based refetching
 * belongs in the screen-level components instead — see HabitsStrip.
 */
export function HabitsProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const userId = session?.user?.id ?? null

  const [habits, setHabits] = useState<HabitWithStats[]>([])
  // Only start in a loading state when there is a user to query for, so the UI
  // doesn't flash a spinner before settling on the empty state.
  const [loading, setLoading] = useState<boolean>(userId !== null)
  const [error, setError] = useState<string | null>(null)

  /**
   * Habits with a check-in write in flight.
   *
   * Two copies on purpose. The ref is the gate: a double tap can fire twice in
   * one frame, and both calls would read the same state snapshot and sail
   * through a state-based check, which is how two inserts raced into
   * habit_check_ins_unique_day. The ref updates synchronously, so the second
   * tap sees the first. The state set exists only so the circle can render as
   * pending — refs don't trigger renders.
   */
  const inFlight = useRef<Set<string>>(new Set())
  const [togglingHabitIds, setTogglingHabitIds] = useState<ReadonlySet<string>>(new Set())

  /**
   * Habits plus their check-ins, folded into HabitWithStats.
   *
   * The check-ins are fetched wholesale rather than aggregated in Postgres.
   * All-time totals and backwards-walking streaks both need the full date set,
   * and a v1 user has at most 10 habits — a year of perfect check-ins is ~3,650
   * rows of three small columns. If that ever stops being cheap, the move is a
   * Postgres view or an RPC returning (habit_id, streak, total).
   */
  const load = useCallback(async (): Promise<{ data: HabitWithStats[]; error: string | null }> => {
    if (!userId) return { data: [], error: null }

    const { data: habitRows, error: habitsError } = await fetchHabits(userId)
    if (habitsError) return { data: [], error: habitsError.message }
    if (!habitRows || habitRows.length === 0) return { data: [], error: null }

    const { data: checkIns, error: checkInsError } = await supabase
      .from('habit_check_ins')
      .select('habit_id, check_in_date, met')
      .in(
        'habit_id',
        habitRows.map((habit) => habit.id),
      )
    if (checkInsError) return { data: [], error: checkInsError.message }

    // Group met check-in dates per habit. A row with met=false is a logged
    // miss, not a completion, so it neither counts nor breaks anything.
    const datesByHabit = new Map<string, Set<string>>()
    for (const row of checkIns ?? []) {
      if (!row.met) continue
      const set = datesByHabit.get(row.habit_id) ?? new Set<string>()
      set.add(row.check_in_date)
      datesByHabit.set(row.habit_id, set)
    }

    const today = formatIsoDate(new Date())
    return {
      error: null,
      data: habitRows.map((habit) => {
        const dates = datesByHabit.get(habit.id) ?? new Set<string>()
        return {
          ...habit,
          checkedToday: dates.has(today),
          streak: computeStreak(dates),
          total: dates.size,
        }
      }),
    }
  }, [userId])

  // Mount-time fetch with a cancellation flag so a stale response can't clobber
  // state after userId changes or the provider unmounts. All setState happens
  // in the .then() callback; synchronous setState in the effect body would
  // cascade renders and trip react-hooks/set-state-in-effect.
  useEffect(() => {
    if (!userId) {
      return
    }
    let cancelled = false
    load().then(({ data, error: loadError }) => {
      if (cancelled) return
      if (loadError) {
        setError(loadError)
        setLoading(false)
        return
      }
      setHabits(data)
      setLoading(false)
    })
    return () => {
      cancelled = true
    }
  }, [userId, load])

  const refetch = useCallback(async () => {
    if (!userId) return
    setError(null)
    const { data, error: loadError } = await load()
    if (loadError) {
      setError(loadError)
      setLoading(false)
      return
    }
    setHabits(data)
    setLoading(false)
  }, [userId, load])

  /**
   * Adds today's check-in, or removes it if one is already there.
   *
   * Decided from the habit's current `checkedToday` rather than a fresh read:
   * the strip is the only way to toggle, so the local view is authoritative in
   * practice. The delete is keyed on (habit_id, check_in_date) and so clears a
   * duplicate pair too, if one ever got in.
   */
  const toggleCheckIn = useCallback(
    async (habitId: string): Promise<string | null> => {
      const habit = habits.find((candidate) => candidate.id === habitId)
      if (!habit) return 'That habit is no longer available.'

      // Ignore the tap if this habit is already mid-write. Keyed per habit, so
      // toggling one chip never blocks another.
      if (inFlight.current.has(habitId)) return null
      inFlight.current.add(habitId)
      setTogglingHabitIds((previous) => new Set(previous).add(habitId))

      const today = formatIsoDate(new Date())

      // Optimistic flip so the circle responds immediately; the refetch below
      // replaces this guess with server truth either way.
      setHabits((current) =>
        current.map((candidate) =>
          candidate.id === habitId
            ? {
                ...candidate,
                checkedToday: !habit.checkedToday,
                streak: habit.checkedToday
                  ? Math.max(0, candidate.streak - 1)
                  : candidate.streak + 1,
                total: habit.checkedToday
                  ? Math.max(0, candidate.total - 1)
                  : candidate.total + 1,
              }
            : candidate,
        ),
      )

      try {
        const { error: writeError } = habit.checkedToday
          ? await supabase
              .from('habit_check_ins')
              .delete()
              .eq('habit_id', habitId)
              .eq('check_in_date', today)
          : await supabase
              .from('habit_check_ins')
              .insert({ habit_id: habitId, check_in_date: today, met: true })

        // 23505 is unique_violation on habit_check_ins_unique_day: today's row
        // already exists, which is the state this tap was trying to reach. Not
        // an error worth showing — the refetch below resyncs. Covers the case
        // the in-flight guard can't, another device checking the same day in.
        if (writeError && writeError.code !== '23505') {
          return writeError.message
        }
        return null
      } finally {
        // Always resync, then release the gate — the circle stays disabled
        // until local state matches the server, so a fast second tap can't act
        // on the optimistic guess.
        await refetch()
        inFlight.current.delete(habitId)
        setTogglingHabitIds((previous) => {
          const next = new Set(previous)
          next.delete(habitId)
          return next
        })
      }
    },
    [habits, refetch],
  )

  /**
   * Inserts a habit for the current user, then refreshes the shared list, so
   * Home shows it the moment this resolves — no focus event, no app refresh.
   *
   * `source` stays 'manual' for every v1 habit: habits.source is the
   * habit_source enum ('manual' | 'food_log' | 'session_log' | 'health_sync'),
   * which describes what checks the habit off, and nothing checks itself yet.
   * Duplicate names are rejected by the caller, which knows the existing list.
   */
  const createHabit = useCallback(
    async (name: string, source: HabitSource = 'manual'): Promise<string | null> => {
      if (!userId) return 'You need to be signed in to add a habit.'

      const { error: insertError } = await supabase.from('habits').insert({
        user_id: userId,
        name,
        source,
        start_date: formatIsoDate(new Date()),
      })
      if (insertError) return insertError.message

      await refetch()
      return null
    },
    [userId, refetch],
  )

  const isToggling = useCallback(
    (habitId: string) => togglingHabitIds.has(habitId),
    [togglingHabitIds],
  )

  return (
    <HabitsContext.Provider
      value={{ habits, loading, error, refetch, toggleCheckIn, createHabit, isToggling }}
    >
      {children}
    </HabitsContext.Provider>
  )
}

/** Reads the shared habits store. Must be used under a HabitsProvider. */
export function useHabits(): HabitsState {
  return useContext(HabitsContext)
}
