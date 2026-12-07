import { useEffect } from 'react'
import { logError } from '../../lib/errors'
import { useToast } from '../ui/Toast'

/**
 * Registers dist/sw.js (production builds only) and offers an update when a new
 * version is waiting.
 */
export default function UpdatePrompt() {
  const { show } = useToast()

  useEffect(() => {
    if (__DEV__ || !('serviceWorker' in navigator)) return
    const container = navigator.serviceWorker
    let registration: ServiceWorkerRegistration | undefined
    // Only reload when the user asked. The first install also changes controller.
    let updating = false

    const offer = (worker: ServiceWorker) =>
      show({
        kind: 'plain',
        message: 'A new version of FitApp is ready',
        actionLabel: 'Update',
        onAction: () => {
          updating = true
          worker.postMessage({ type: 'SKIP_WAITING' })
        },
      })

    const onControllerChange = () => {
      if (updating) window.location.reload()
    }
    // An installed app is often resumed rather than reopened, so look again.
    const onVisible = () => {
      if (document.visibilityState === 'visible') registration?.update().catch(() => {})
    }

    container.addEventListener('controllerchange', onControllerChange)
    document.addEventListener('visibilitychange', onVisible)

    container
      .register('/sw.js')
      .then((reg) => {
        registration = reg
        if (reg.waiting && container.controller) offer(reg.waiting)
        reg.addEventListener('updatefound', () => {
          const worker = reg.installing
          worker?.addEventListener('statechange', () => {
            if (worker.state === 'installed' && container.controller) offer(worker)
          })
        })
      })
      .catch((err) => logError('[sw] registration failed', err))

    return () => {
      container.removeEventListener('controllerchange', onControllerChange)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [show])

  return null
}
