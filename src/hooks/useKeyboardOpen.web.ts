import { useEffect, useState } from 'react'

// Browsers have no keyboard event. Treat it as open when a text field has focus
// and the visible area has lost more height than a collapsing toolbar would.
const KEYBOARD_MIN_PX = 150

export function useKeyboardOpen(): boolean {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const viewport = window.visualViewport
    if (!viewport) return
    let tallest = viewport.height

    const update = () => {
      tallest = Math.max(tallest, viewport.height)
      const tag = document.activeElement?.tagName
      const typing = tag === 'INPUT' || tag === 'TEXTAREA'
      setOpen(typing && tallest - viewport.height > KEYBOARD_MIN_PX)
    }

    viewport.addEventListener('resize', update)
    document.addEventListener('focusin', update)
    document.addEventListener('focusout', update)
    return () => {
      viewport.removeEventListener('resize', update)
      document.removeEventListener('focusin', update)
      document.removeEventListener('focusout', update)
    }
  }, [])

  return open
}
