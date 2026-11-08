const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

/**
 * Parses a strict YYYY-MM-DD string into a local Date, or null if it isn't one.
 *
 * Built from local components rather than `new Date(value)` for two reasons:
 * `new Date('1995-04-12')` is parsed as UTC, which shifts the day for anyone
 * behind UTC when compared against a local "today"; and it also accepts loose
 * input like '2024' or 'March 5 1990'. The round-trip check rejects dates that
 * look well-formed but don't exist, such as 2024-02-31.
 */
export function parseIsoDate(value: string): Date | null {
  if (!ISO_DATE.test(value)) return null

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null
  }
  return date
}

/** Formats a Date as YYYY-MM-DD from its local components. */
export function formatIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

/** Whole years between dob and today, accounting for month and day. */
export function calculateAge(dob: Date, today: Date = new Date()): number {
  let age = today.getFullYear() - dob.getFullYear()
  const monthDiff = today.getMonth() - dob.getMonth()
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--
  }
  return age
}

/** Shifts a date by whole years, used for the picker's bounds and seed. */
export function yearsAgo(years: number, from: Date = new Date()): Date {
  return new Date(from.getFullYear() - years, from.getMonth(), from.getDate())
}

/** Shifts a date by whole days. Negative deltas walk backwards. */
export function shiftDays(date: Date, delta: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + delta)
}
