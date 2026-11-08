import { useCallback, useRef, useState } from 'react'

/**
 * Runs a submit handler at most once at a time.
 *
 * `submitting` drives the disabled styling; the ref is what actually blocks a
 * second tap. State is not enough on its own: both taps of a double-tap can be
 * dispatched before React re-renders, so both would read `submitting === false`
 * and both would fire the request. The ref flips synchronously inside the
 * first call, so the second one returns immediately.
 */
export function useSubmitLock() {
  const inFlight = useRef(false)
  const [submitting, setSubmitting] = useState(false)

  const run = useCallback(async (task: () => void | Promise<void>) => {
    if (inFlight.current) return
    inFlight.current = true
    setSubmitting(true)
    try {
      await task()
    } finally {
      inFlight.current = false
      // A handler that navigates away leaves this component unmounted, where
      // the update is a no-op rather than an error.
      setSubmitting(false)
    }
  }, [])

  return { submitting, run }
}
