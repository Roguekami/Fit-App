import { useEffect, useState, type ReactNode } from 'react'
import { StyleSheet, View, type DimensionValue, type StyleProp, type ViewStyle } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated'
import { fade } from '../../theme/motion'
import { colors } from '../../theme/tokens'

const DELAY_MS = 400

/**
 * Wrap SkeletonBlocks in this while loading. Nothing shows for the first 400 ms,
 * then every block pulses together.
 */
export default function Skeleton({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setShow(true), DELAY_MS)
    return () => clearTimeout(timer)
  }, [])

  if (!show) return null
  return <Pulse style={style}>{children}</Pulse>
}

function Pulse({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const reduced = useReducedMotion()
  const opacity = useSharedValue(reduced ? 0 : 1)

  useEffect(() => {
    // 1.4 s loop: 700 ms down to 60%, 700 ms back.
    opacity.set(reduced ? fade(1) : withRepeat(withTiming(0.6, { duration: 700 }), -1, true))
  }, [reduced, opacity])

  const animated = useAnimatedStyle(() => ({ opacity: opacity.get() }))

  return (
    <Animated.View aria-label="Loading" aria-busy style={[style, animated]}>
      {children}
    </Animated.View>
  )
}

type BlockProps = {
  width?: DimensionValue
  height?: number
  radius?: number
  style?: StyleProp<ViewStyle>
}

export function SkeletonBlock({ width = '100%', height = 16, radius = 8, style }: BlockProps) {
  return <View style={[styles.block, { width, height, borderRadius: radius }, style]} />
}

const styles = StyleSheet.create({
  block: { backgroundColor: colors.border },
})
