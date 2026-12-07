import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors, layout } from '../../theme/tokens'

/**
 * Bottom action area with a solid bar behind it. Place it after the scroll view,
 * inside a Screen that leaves the bottom edge to this bar (edges={['top']}).
 */
export default function PinnedBar({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets()
  return <View style={[styles.bar, { paddingBottom: insets.bottom + 12 }]}>{children}</View>
}

const styles = StyleSheet.create({
  // The negative margin cancels Screen's side padding so the bar runs edge to edge.
  bar: {
    backgroundColor: colors.bg,
    marginHorizontal: -layout.side,
    paddingHorizontal: layout.side,
    paddingTop: 12,
    gap: 8,
  },
})
