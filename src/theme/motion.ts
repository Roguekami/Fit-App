import { Easing, ReduceMotion, withTiming } from 'react-native-reanimated'

export const easeOut = Easing.out(Easing.cubic)
export const easeIn = Easing.in(Easing.cubic)

export const FADE_MS = 150

/**
 * The reduced-motion replacement for every animation. ReduceMotion.Never is
 * deliberate: by default Reanimated skips straight to the end value when the
 * system setting is on, which would drop the fade too.
 */
export function fade(to: number) {
  return withTiming(to, { duration: FADE_MS, reduceMotion: ReduceMotion.Never })
}
