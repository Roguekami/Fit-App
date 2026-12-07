import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { PanResponder, Platform, StyleSheet, Text, View, type ViewStyle } from 'react-native'
import { Check } from 'lucide-react-native'
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { easeIn, easeOut, FADE_MS, fade } from '../../theme/motion'
import { colors, layout, radius } from '../../theme/tokens'
import { type } from '../../theme/type'
import Pressable from './Pressable'

export type ToastOptions = {
  kind: 'success' | 'plain'
  message: string
  /** A toast with an action stays until it is used or swiped away. */
  actionLabel?: string
  onAction?: () => void
}

type ToastItem = ToastOptions & { id: number }

type ToastApi = { show: (options: ToastOptions) => void }

const ToastContext = createContext<ToastApi>({ show: () => {} })

const AUTO_HIDE_MS = 4000
const TOP = 44
const HEIGHT = 64
// Stops mobile browsers claiming the swipe up as a scroll.
const SWIPEABLE = Platform.OS === 'web' ? ({ touchAction: 'none' } as ViewStyle) : null

export function ToastProvider({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<ToastItem | null>(null)
  // An action toast (the update prompt) comes back after a passing toast has
  // covered it, so it cannot be lost by accident.
  const sticky = useRef<ToastItem | null>(null)
  const nextId = useRef(0)

  const show = useCallback((options: ToastOptions) => {
    nextId.current += 1
    const item = { ...options, id: nextId.current }
    if (item.actionLabel) sticky.current = item
    setCurrent(item)
  }, [])

  const dismissed = useCallback((id: number) => {
    if (sticky.current?.id === id) sticky.current = null
    setCurrent(sticky.current)
  }, [])

  const api = useMemo(() => ({ show }), [show])

  return (
    <ToastContext.Provider value={api}>
      {children}
      {current && <ToastView key={current.id} toast={current} onDismissed={dismissed} />}
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}

function ToastView({ toast, onDismissed }: { toast: ToastItem; onDismissed: (id: number) => void }) {
  const insets = useSafeAreaInsets()
  const reduced = useReducedMotion()
  const top = Math.max(TOP, insets.top + 8)
  const hiddenY = -(top + HEIGHT)

  const y = useSharedValue(reduced ? 0 : hiddenY)
  const scale = useSharedValue(reduced ? 1 : 0.6)
  const opacity = useSharedValue(0)
  const tick = useSharedValue(reduced ? 1 : 0)
  const leaving = useSharedValue(false)

  const leave = useCallback(() => {
    if (leaving.get()) return
    leaving.set(true)
    if (reduced) {
      opacity.set(fade(0))
    } else {
      y.set(withTiming(hiddenY, { duration: 150, easing: easeIn }))
      opacity.set(withTiming(0, { duration: 150, easing: easeIn }))
    }
    setTimeout(() => onDismissed(toast.id), FADE_MS)
  }, [leaving, reduced, hiddenY, y, opacity, onDismissed, toast.id])

  useEffect(() => {
    if (reduced) {
      opacity.set(fade(1))
      return
    }
    // Grows out of the top edge, overshoots by 3 px, settles. 420 ms in all.
    y.set(withSequence(withTiming(3, { duration: 320, easing: easeOut }), withTiming(0, { duration: 100 })))
    scale.set(withTiming(1, { duration: 320, easing: easeOut }))
    opacity.set(withTiming(1, { duration: 120 }))
    tick.set(withDelay(260, withTiming(1, { duration: 240, easing: easeOut })))
  }, [reduced, y, scale, opacity, tick])

  useEffect(() => {
    if (toast.actionLabel) return
    const timer = setTimeout(leave, AUTO_HIDE_MS)
    return () => clearTimeout(timer)
  }, [toast.actionLabel, leave])

  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_e, g) => g.dy < -6 && Math.abs(g.dy) > Math.abs(g.dx),
        onPanResponderRelease: (_e, g) => {
          if (g.dy < -20 || g.vy < -0.5) leave()
        },
      }),
    [leave],
  )

  const toastStyle = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ translateY: y.get() }, { scale: scale.get() }],
  }))
  const tickStyle = useAnimatedStyle(() => ({ width: 16 * tick.get() }))

  const success = toast.kind === 'success'

  return (
    <View style={[styles.host, { top }]}>
      <Animated.View
        {...pan.panHandlers}
        role="status"
        aria-live="polite"
        style={[styles.toast, success ? styles.success : styles.plain, SWIPEABLE, toastStyle]}
      >
        {success && (
          <View style={styles.circle}>
            <View style={styles.tickBox}>
              <Animated.View style={[styles.tickReveal, tickStyle]}>
                <Check size={16} color={colors.card} />
              </Animated.View>
            </View>
          </View>
        )}
        <Text style={[type.label, styles.message, success && styles.successText]}>{toast.message}</Text>
        {toast.actionLabel != null && (
          <Pressable
            onPress={() => {
              leave()
              toast.onAction?.()
            }}
            style={styles.action}
          >
            <Text style={[type.label, styles.actionText]}>{toast.actionLabel}</Text>
          </Pressable>
        )}
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  host: { position: 'absolute', left: layout.side, right: layout.side, zIndex: 100, pointerEvents: 'box-none' },
  toast: {
    minHeight: HEIGHT,
    borderRadius: radius.toast,
    borderWidth: 1,
    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    transformOrigin: 'top',
  },
  success: { backgroundColor: colors.successTint, borderColor: colors.successBorder },
  plain: { backgroundColor: colors.card, borderColor: colors.border },
  circle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tickBox: { width: 16, height: 16 },
  tickReveal: { height: 16, overflow: 'hidden' },
  message: { flex: 1, fontSize: 16 },
  successText: { color: colors.successText },
  action: { minWidth: 48, minHeight: 48, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center' },
  actionText: { color: colors.accent, fontSize: 16 },
})
