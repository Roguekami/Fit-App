import { Pressable as RNPressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { fade } from '../../theme/motion'

const AnimatedPressable = Animated.createAnimatedComponent(RNPressable)

type Props = Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle> }

/** Pressable that shrinks to 0.97 while held. Reduced motion dims instead. */
export default function Pressable({ style, onPressIn, onPressOut, ...rest }: Props) {
  const reduced = useReducedMotion()
  const pressed = useSharedValue(0)

  const pressStyle = useAnimatedStyle(() =>
    reduced ? { opacity: 1 - 0.15 * pressed.get() } : { transform: [{ scale: 1 - 0.03 * pressed.get() }] },
  )

  const animate = (to: number) => pressed.set(reduced ? fade(to) : withTiming(to, { duration: 100 }))

  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...rest}
      onPressIn={(event) => {
        animate(1)
        onPressIn?.(event)
      }}
      onPressOut={(event) => {
        animate(0)
        onPressOut?.(event)
      }}
      style={[style, pressStyle]}
    />
  )
}
