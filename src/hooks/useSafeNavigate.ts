import { useCallback, useRef } from 'react'
import { router, usePathname, type Href } from 'expo-router'

type NavigationOptions = Parameters<typeof router.push>[1]
type TransitionOptions = Parameters<typeof router.back>[0]

// A tap landing within this window of the previous navigation is a double-tap
// and gets dropped. Long enough to outlast the push animation, short enough
// that a deliberate second trip to the same screen still works.
const LOCK_MS = 600

/**
 * router.push/replace with double-tap protection, for navigations fired by a
 * user tap. Two taps in the same frame would otherwise both dispatch, pushing
 * the same screen twice and leaving the user to press back twice.
 *
 * Not for programmatic navigation (auth redirects, the profile gate) — those
 * are driven by state, not by a finger, and must never be swallowed.
 */
export function useSafeNavigate() {
  const lastNavigatedAt = useRef(0)
  const pathname = usePathname()

  // A ref rather than state: setState does not change the value the current
  // frame reads, so two taps dispatched before the re-render would both see
  // an unlocked flag. The ref updates synchronously, so the second one loses.
  const takeLock = useCallback(() => {
    const now = Date.now()
    if (now - lastNavigatedAt.current < LOCK_MS) return false
    lastNavigatedAt.current = now
    return true
  }, [])

  const push = useCallback(
    (href: Href, options?: NavigationOptions) => {
      // Checked before the lock so a no-op tap does not start a cooldown.
      if (hrefPath(href) === pathname) return
      if (!takeLock()) return
      router.push(href, options)
    },
    [pathname, takeLock],
  )

  const replace = useCallback(
    (href: Href, options?: NavigationOptions) => {
      if (!takeLock()) return
      router.replace(href, options)
    },
    [takeLock],
  )

  const back = useCallback(
    (options?: TransitionOptions) => {
      // Checked before the lock: with nothing to pop this is a no-op, and a
      // no-op should not spend the cooldown.
      if (!router.canGoBack()) return
      if (!takeLock()) return
      router.back(options)
    },
    [takeLock],
  )

  return { push, replace, back }
}

/**
 * The concrete path an href points at, for comparison against usePathname().
 * Returns null when the shape is not recognised, which reads as "not the
 * current route" and lets the navigation through.
 */
function hrefPath(href: Href): string | null {
  if (typeof href === 'string') return href.split(/[?#]/)[0]

  if (href && typeof href === 'object' && 'pathname' in href) {
    const { pathname, params } = href as { pathname?: unknown; params?: Record<string, unknown> }
    if (typeof pathname !== 'string') return null

    // Substitute [id] and [...rest] from params, so '/injuries/[id]' can be
    // compared against the '/injuries/<uuid>' that usePathname() reports.
    return pathname.replace(/\[\.{0,3}(\w+)\]/g, (match, key: string) => {
      const value = params?.[key]
      if (value == null) return match
      return Array.isArray(value) ? value.join('/') : String(value)
    })
  }

  return null
}
