import { formatIsoDate, shiftDays } from './date'
import type { Database } from '../types/database.types'

export type HabitRow = Database['public']['Tables']['habits']['Row']
export type HabitCheckInRow = Database['public']['Tables']['habit_check_ins']['Row']
export type HabitSource = Database['public']['Enums']['habit_source']

/**
 * A habit offered on the Create screen.
 *
 * `eventualSource` is where auto-checking will come from once that data exists
 * (food logging, session logging, health sync). It is NOT what gets written to
 * habits.source today: every v1 habit is checked by hand, so all of them insert
 * with source='manual'. When a data source lands, switch the insert for those
 * habits to this value and teach the hook to derive `checkedToday` from it.
 */
export type CuratedHabit = {
  key: string
  name: string
  helper: string
  eventualSource: HabitSource
}

/**
 * The curated list, in display order.
 *
 * Deliberately fitness and nutrition only. A custom habit's text can't be
 * policed, so this list does the work of setting the tone instead.
 */
export const CURATED_HABITS: CuratedHabit[] = [
  {
    key: 'water',
    name: 'Drink enough water',
    helper: 'Check it off yourself each day.',
    eventualSource: 'manual',
  },
  {
    key: 'protein',
    name: 'Hit protein target',
    helper: 'Manual for now — will check itself once food logging lands.',
    eventualSource: 'food_log',
  },
  {
    key: 'calories',
    name: 'Stay within calorie target',
    helper: 'Manual for now — will check itself once food logging lands.',
    eventualSource: 'food_log',
  },
  {
    key: 'training',
    name: 'Complete a workout',
    helper: 'Manual for now — will check itself from your sessions.',
    eventualSource: 'session_log',
  },
  {
    key: 'steps',
    name: 'Hit step goal',
    helper: 'Manual for now — will check itself once health sync lands.',
    eventualSource: 'health_sync',
  },
  {
    key: 'sleep',
    name: 'Get 7+ hours of sleep',
    helper: 'Manual for now — will check itself once health sync lands.',
    eventualSource: 'health_sync',
  },
]

/** Past this, the Home strip stops offering the "+ Add" chip. */
export const MAX_HABITS = 10

/** Chips are narrow; longer names are truncated for display only. */
const CHIP_NAME_MAX = 15

/** Guard against a pathological paste into the custom-habit input. */
export const HABIT_NAME_MAX = 80

/** Trims and collapses inner whitespace so " Drink  water " matches "Drink water". */
export function normalizeHabitName(name: string): string {
  return name.trim().replace(/\s+/g, ' ')
}

/**
 * Case-insensitive duplicate check against the user's existing habit names.
 * The DB has no unique constraint on (user_id, name), so this is the only thing
 * standing between a user and two identical chips.
 */
export function isDuplicateHabitName(existingNames: string[], candidate: string): boolean {
  const normalized = normalizeHabitName(candidate).toLowerCase()
  return existingNames.some((name) => normalizeHabitName(name).toLowerCase() === normalized)
}

/** "Stay within calorie target" -> "Stay within ca…" */
export function truncateHabitName(name: string, max: number = CHIP_NAME_MAX): string {
  return name.length > max ? `${name.slice(0, max)}…` : name
}

/**
 * Consecutive days checked off, counting backwards.
 *
 * The subtlety is the starting point. Counting from today would reset every
 * streak to 0 at midnight and only restore it once the user checked in, which
 * reads as "you lost your streak" for most of the day. So:
 *
 *  - today checked        -> count from today (today is included)
 *  - today not checked,
 *    yesterday checked    -> count from yesterday; the day isn't over yet, so
 *                            the streak is still alive
 *  - neither checked      -> 0
 *
 * Any missing day before the start point ends the count.
 *
 * Note on fasting: the PRD pauses eating-related habits (protein, calories)
 * during an active fast, so a fasted day shouldn't break those streaks. That is
 * deliberately not implemented — the fasting feature doesn't exist yet. When it
 * lands, the pause belongs here: pass the fast windows in and skip those dates
 * for eating-related habits rather than treating them as gaps.
 */
export function computeStreak(checkedDates: Iterable<string>, today: Date = new Date()): number {
  const dates = checkedDates instanceof Set ? checkedDates : new Set(checkedDates)
  if (dates.size === 0) return 0

  const todayIso = formatIsoDate(today)
  const yesterday = shiftDays(today, -1)

  let cursor: Date
  if (dates.has(todayIso)) {
    cursor = today
  } else if (dates.has(formatIsoDate(yesterday))) {
    cursor = yesterday
  } else {
    return 0
  }

  let streak = 0
  while (dates.has(formatIsoDate(cursor))) {
    streak++
    cursor = shiftDays(cursor, -1)
  }
  return streak
}
