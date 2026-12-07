import { useEffect, useState, type ReactNode } from 'react'
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native'
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { easeIn, easeOut, fade } from '../../theme/motion'
import { colors, layout, radius } from '../../theme/tokens'

type Props = { visible: boolean; onClose: () => void; children: ReactNode }

const CLOSE_MS = 160

export default function Sheet({ visible, onClose, children }: Props) {
  const insets = useSafeAreaInsets()
  const reduced = useReducedMotion()
  const window = useWindowDimensions()
  // Stays mounted past `visible` going false so the close can be seen.
  const [mounted, setMounted] = useState(visible)
  if (visible && !mounted) setMounted(true)

  const scrim = useSharedValue(0)
  const rise = useSharedValue(0)
  const height = useSharedValue(window.height)

  useEffect(() => {
    if (!mounted) return
    if (reduced) {
      scrim.set(fade(visible ? 1 : 0))
    } else if (visible) {
      scrim.set(withTiming(1, { duration: 200 }))
      rise.set(withTiming(1, { duration: 300, easing: easeOut }))
    } else {
      scrim.set(withTiming(0, { duration: CLOSE_MS, easing: easeIn }))
      rise.set(withTiming(0, { duration: CLOSE_MS, easing: easeIn }))
    }
    if (visible) return
    const timer = setTimeout(() => setMounted(false), CLOSE_MS)
    return () => clearTimeout(timer)
  }, [visible, mounted, reduced, scrim, rise])

  const scrimStyle = useAnimatedStyle(() => ({ opacity: scrim.get() }))
  const sheetStyle = useAnimatedStyle(() =>
    reduced ? { opacity: scrim.get() } : { transform: [{ translateY: (1 - rise.get()) * height.get() }] },
  )

  if (!mounted) return null

  return (
    <Modal transparent visible animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <View style={styles.root}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrimStyle]}>
          <Pressable style={styles.fill} onPress={onClose} aria-label="Close" />
        </Animated.View>
        <Animated.View
          onLayout={(event) => height.set(event.nativeEvent.layout.height)}
          style={[styles.sheet, { paddingBottom: insets.bottom + 16 }, sheetStyle]}
        >
          <View style={styles.handle} />
          {children}
        </Animated.View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  fill: { flex: 1 },
  scrim: { backgroundColor: colors.scrim },
  sheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    paddingHorizontal: layout.side,
    paddingTop: 8,
  },
  handle: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: 16 },
})
