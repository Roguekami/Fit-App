import { useEffect, useRef } from 'react'
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native'
import type { BottomTabBarProps } from 'expo-router/js-tabs'
import { ChartLine, Dumbbell, House, Menu, Users, type LucideIcon } from 'lucide-react-native'
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { useKeyboardOpen } from '../../hooks/useKeyboardOpen'
import { easeOut, fade } from '../../theme/motion'
import { colors, layout, radius } from '../../theme/tokens'
import { NAV_HEIGHT, useNavBottom } from './metrics'
import QuickLog from './QuickLog'

const TABS: Record<string, { label: string; Icon: LucideIcon }> = {
  index: { label: 'Home', Icon: House },
  plans: { label: 'Plans', Icon: Dumbbell },
  social: { label: 'Social', Icon: Users },
  progress: { label: 'Progress', Icon: ChartLine },
  menu: { label: 'Menu', Icon: Menu },
}

const ITEM = layout.touch
const PAD = 5
const SLIDE_MS = 200

export default function FloatingNav({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const bottom = useNavBottom()
  const keyboardOpen = useKeyboardOpen()
  const { width } = useWindowDimensions()
  // Narrow phones give up the gap so the pill never reaches the plus button.
  const gap = width >= 360 ? 4 : 0

  if (keyboardOpen) return null

  const routes = state.routes.filter((route) => route.name in TABS)
  const focusedKey = state.routes[state.index]?.key
  const active = Math.max(0, routes.findIndex((route) => route.key === focusedKey))

  return (
    <View style={styles.overlay}>
      <View style={[styles.pill, { bottom, gap }]} role="tablist">
        <ActiveCircle x={active * (ITEM + gap)} />
        {routes.map((route, i) => (
          <TabItem
            key={route.key}
            {...TABS[route.name]}
            focused={i === active}
            onPress={() => {
              const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true })
              if (i !== active && !event.defaultPrevented) navigateToTab(route.key)
            }}
          />
        ))}
      </View>
      <QuickLog bottom={bottom} />
    </View>
  )
}

/** The dark circle: slides to the new tab, bounces once, then stays still. */
function ActiveCircle({ x }: { x: number }) {
  const reduced = useReducedMotion()
  const left = useSharedValue(x)
  const scale = useSharedValue(1)
  const opacity = useSharedValue(1)
  const previous = useRef(x)

  useEffect(() => {
    if (previous.current === x) return
    previous.current = x
    if (reduced) {
      left.set(x)
      opacity.set(0)
      opacity.set(fade(1))
      return
    }
    left.set(withTiming(x, { duration: SLIDE_MS, easing: easeOut }))
    scale.set(
      withDelay(
        SLIDE_MS,
        withSequence(
          withTiming(1.18, { duration: 140, easing: easeOut }),
          withTiming(0.95, { duration: 90 }),
          withTiming(1, { duration: 70 }),
        ),
      ),
    )
  }, [x, reduced, left, scale, opacity])

  const animated = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ translateX: left.get() }, { scale: scale.get() }],
  }))

  return <Animated.View style={[styles.circle, animated]} />
}

type TabItemProps = { label: string; Icon: LucideIcon; focused: boolean; onPress: () => void }

function TabItem({ label, Icon, focused, onPress }: TabItemProps) {
  const reduced = useReducedMotion()
  const on = useSharedValue(focused ? 1 : 0)
  const lift = useSharedValue(0)
  const wasFocused = useRef(focused)

  useEffect(() => {
    if (wasFocused.current === focused) return
    wasFocused.current = focused
    const to = focused ? 1 : 0
    on.set(reduced ? fade(to) : withTiming(to, { duration: SLIDE_MS }))
    if (reduced || !focused) return
    // Dips, rises 5 px, settles, in step with the circle's bounce.
    lift.set(
      withDelay(
        SLIDE_MS,
        withSequence(
          withTiming(2, { duration: 60 }),
          withTiming(-5, { duration: 110, easing: easeOut }),
          withTiming(0, { duration: 130 }),
        ),
      ),
    )
  }, [focused, reduced, on, lift])

  const moveStyle = useAnimatedStyle(() => ({ transform: [{ translateY: lift.get() }] }))
  const greyStyle = useAnimatedStyle(() => ({ opacity: 1 - on.get() }))
  const creamStyle = useAnimatedStyle(() => ({ opacity: on.get() }))

  return (
    <Pressable onPress={onPress} role="tab" aria-label={label} aria-selected={focused} style={styles.item}>
      <Animated.View style={[styles.iconBox, moveStyle]}>
        <Animated.View style={[styles.iconLayer, greyStyle]}>
          <Icon size={22} color={colors.textSecondary} />
        </Animated.View>
        <Animated.View style={[styles.iconLayer, creamStyle]}>
          <Icon size={22} color={colors.bg} />
        </Animated.View>
      </Animated.View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  // Covers the screen so Quick log can open over the current tab.
  overlay: { ...StyleSheet.absoluteFill, pointerEvents: 'box-none' },
  pill: {
    position: 'absolute',
    left: layout.side,
    height: NAV_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: PAD,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.button,
  },
  circle: {
    position: 'absolute',
    left: PAD,
    top: PAD,
    width: ITEM,
    height: ITEM,
    borderRadius: ITEM / 2,
    backgroundColor: colors.text,
  },
  item: { width: ITEM, height: ITEM, alignItems: 'center', justifyContent: 'center' },
  iconBox: { width: 22, height: 22 },
  iconLayer: { position: 'absolute' },
})
