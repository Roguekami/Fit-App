import { useEffect, useState } from 'react'
import { BackHandler, Platform, Pressable as RNPressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { Bandage, Droplet, Plus, Scale, Target, Timer, Utensils, X, type LucideIcon } from 'lucide-react-native'
import Animated, {
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'
import { useSafeNavigate } from '../../hooks/useSafeNavigate'
import { easeIn, easeOut, FADE_MS, fade } from '../../theme/motion'
import { colors, layout, radius } from '../../theme/tokens'
import { type } from '../../theme/type'
import Pressable from '../ui/Pressable'
import { useToast } from '../ui/Toast'
import { NAV_HEIGHT } from './metrics'

type Row = {
  title: string
  subtitle: string
  Icon: LucideIcon
  /** Missing means the screen is not built yet. */
  href?: '/injuries/log' | '/habits/create'
}

const ROWS: Row[] = [
  { title: 'Food', subtitle: 'Log a meal', Icon: Utensils },
  { title: 'Water', subtitle: 'Glass, sachet or bottle', Icon: Droplet },
  { title: 'Weight', subtitle: 'Weekly check', Icon: Scale },
  { title: 'Start a fast', subtitle: '16:8, one meal a day and more', Icon: Timer },
  { title: 'Pain or injury', subtitle: 'FitApp adjusts your sessions', Icon: Bandage, href: '/injuries/log' },
  { title: 'Goal', subtitle: 'Add a goal', Icon: Target, href: '/habits/create' },
]

const ROW_HEIGHT = 64
const MENU_PAD = 8
const MENU_HEIGHT = ROWS.length * ROW_HEIGHT + MENU_PAD * 2 + 2
const MENU_GAP = 12
// Rows leave first (top one first, 18 ms apart, 120 ms), then the menu folds.
const ROWS_OUT_MS = (ROWS.length - 1) * 18 + 120
const FOLD_MS = 240
const CLOSE_MS = ROWS_OUT_MS + FOLD_MS

export default function QuickLog({ bottom }: { bottom: number }) {
  const reduced = useReducedMotion()
  const toast = useToast()
  const { push } = useSafeNavigate()
  const { width } = useWindowDimensions()
  const [open, setOpen] = useState(false)
  // True from opening until the close animation has finished.
  const [mounted, setMounted] = useState(false)

  const unfold = useSharedValue(0)
  const scrim = useSharedValue(0)
  const turn = useSharedValue(0)

  function toggle() {
    if (!open) setMounted(true)
    setOpen(!open)
  }

  useEffect(() => {
    if (!mounted) return
    if (reduced) {
      const to = open ? 1 : 0
      unfold.set(fade(to))
      scrim.set(fade(to))
      turn.set(fade(to))
    } else if (open) {
      unfold.set(withTiming(1, { duration: 300, easing: easeOut }))
      scrim.set(withTiming(1, { duration: 200 }))
      turn.set(withTiming(1, { duration: 220 }))
    } else {
      unfold.set(withDelay(ROWS_OUT_MS, withTiming(0, { duration: FOLD_MS, easing: easeIn })))
      scrim.set(withDelay(ROWS_OUT_MS, withTiming(0, { duration: 200 })))
      turn.set(withDelay(ROWS_OUT_MS, withTiming(0, { duration: 220 })))
    }
    if (open) return
    const timer = setTimeout(() => setMounted(false), reduced ? FADE_MS : CLOSE_MS)
    return () => clearTimeout(timer)
  }, [open, mounted, reduced, unfold, scrim, turn])

  useEffect(() => {
    if (!open || Platform.OS !== 'android') return
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setOpen(false)
      return true
    })
    return () => subscription.remove()
  }, [open])

  function pick(row: Row) {
    setOpen(false)
    if (row.href) push(row.href)
    else toast.show({ kind: 'plain', message: 'Coming in the next update' })
  }

  const scrimStyle = useAnimatedStyle(() => ({ opacity: scrim.get() }))
  const menuStyle = useAnimatedStyle(() => {
    const p = unfold.get()
    if (reduced) return { opacity: p, borderRadius: radius.card }
    return {
      opacity: Math.min(1, p * 6),
      borderRadius: interpolate(p, [0, 1], [MENU_HEIGHT / 2, radius.card]),
      transform: [{ scale: 0.05 + 0.95 * p }],
    }
  })
  const plusStyle = useAnimatedStyle(() =>
    reduced ? { opacity: 1 - turn.get() } : { transform: [{ rotate: `${45 * turn.get()}deg` }] },
  )
  const crossStyle = useAnimatedStyle(() => ({ opacity: reduced ? turn.get() : 0 }))

  // The menu grows out of the button's centre, given in the menu's own coordinates.
  const originX = width - layout.side * 2 - NAV_HEIGHT / 2
  const originY = MENU_HEIGHT + MENU_GAP + NAV_HEIGHT / 2

  return (
    <>
      {mounted && (
        <>
          <Animated.View style={[styles.scrim, scrimStyle]}>
            <RNPressable style={styles.fill} onPress={() => setOpen(false)} aria-label="Close quick log" />
          </Animated.View>
          <Animated.View
            role="menu"
            style={[
              styles.menu,
              { bottom: bottom + NAV_HEIGHT + MENU_GAP, transformOrigin: `${originX}px ${originY}px` },
              menuStyle,
            ]}
          >
            {ROWS.map((row, i) => (
              <QuickRow key={row.title} row={row} index={i} open={open} onPress={() => pick(row)} />
            ))}
          </Animated.View>
        </>
      )}
      <View style={[styles.fabSlot, { bottom }]}>
        <Pressable
          onPress={toggle}
          aria-label={open ? 'Close quick log' : 'Quick log'}
          aria-expanded={open}
          style={styles.fab}
        >
          <Animated.View style={plusStyle}>
            <Plus size={26} color={colors.bg} />
          </Animated.View>
          <Animated.View style={[styles.cross, crossStyle]}>
            <X size={26} color={colors.bg} />
          </Animated.View>
        </Pressable>
      </View>
    </>
  )
}

type QuickRowProps = { row: Row; index: number; open: boolean; onPress: () => void }

function QuickRow({ row, index, open, onPress }: QuickRowProps) {
  const reduced = useReducedMotion()
  const shown = useSharedValue(reduced ? 1 : 0)

  useEffect(() => {
    if (reduced) return
    shown.set(
      open
        ? // Rise in from the bottom row upwards.
          withDelay((ROWS.length - 1 - index) * 30, withTiming(1, { duration: 180, easing: easeOut }))
        : withDelay(index * 18, withTiming(0, { duration: 120, easing: easeIn })),
    )
  }, [open, index, reduced, shown])

  const animated = useAnimatedStyle(() => ({
    opacity: shown.get(),
    transform: [{ translateY: (1 - shown.get()) * 12 }],
  }))

  const { Icon } = row

  return (
    <Animated.View style={animated}>
      <Pressable onPress={onPress} role="menuitem" style={styles.row}>
        <View style={styles.rowIcon}>
          <Icon size={20} color={colors.accent} />
        </View>
        <View style={styles.rowText}>
          <Text style={type.rowTitle}>{row.title}</Text>
          <Text style={type.secondary}>{row.subtitle}</Text>
        </View>
      </Pressable>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: colors.quickLogScrim },
  menu: {
    position: 'absolute',
    left: layout.side,
    right: layout.side,
    height: MENU_HEIGHT,
    paddingVertical: MENU_PAD,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    overflow: 'hidden',
  },
  row: { height: ROW_HEIGHT, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 },
  rowIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.accentTint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: { flex: 1 },
  fabSlot: { position: 'absolute', right: layout.side },
  fab: {
    width: NAV_HEIGHT,
    height: NAV_HEIGHT,
    borderRadius: NAV_HEIGHT / 2,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cross: { position: 'absolute' },
})
