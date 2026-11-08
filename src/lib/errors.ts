// Supabase throws two shapes. AuthError extends Error, so `err.message` works
// on it. PostgrestError does not: it is a plain object { message, details,
// hint, code }, so `String(err)` on it yields "[object Object]" and the only
// useful information is lost. Everything user-facing goes through here.

type ErrorLike = {
  message?: unknown
  code?: unknown
  details?: unknown
  hint?: unknown
}

/**
 * A message fit to show in an Alert: the message, plus Postgres's code,
 * details and hint when the error carries them. The hint is included because
 * PostgREST's is usually the single most actionable line (it names the missing
 * grant, the unknown column, the constraint).
 */
export function describeError(err: unknown): string {
  if (typeof err === 'string') return err

  if (err && typeof err === 'object') {
    const e = err as ErrorLike
    const parts: string[] = []
    const add = (label: string, value: unknown) => {
      if (value == null) return
      const text = typeof value === 'string' ? value : String(value)
      if (text.trim()) parts.push(label ? `${label}: ${text}` : text)
    }

    add('', e.message)
    add('code', e.code)
    add('details', e.details)
    add('hint', e.hint)

    if (parts.length) return parts.join('\n')

    // Unknown object shape: show its JSON rather than "[object Object]".
    try {
      return JSON.stringify(err)
    } catch {
      return String(err)
    }
  }

  return String(err)
}

/** Logs the full object to Metro, where it can be expanded and inspected. */
export function logError(label: string, err: unknown): void {
  console.error(label, err)
  // RN's console collapses some objects to [object Object]; a JSON snapshot
  // survives where the live object does not.
  try {
    console.error(`${label} (json)`, JSON.stringify(err, Object.getOwnPropertyNames(err ?? {})))
  } catch {
    // Circular or exotic: the line above already logged what there was.
  }
}
