import type { ReactNode } from 'react'
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native'
import { SafeAreaView, type Edge } from 'react-native-safe-area-context'
import { colors, layout } from '../../theme/tokens'

type Props = { children: ReactNode; edges?: Edge[]; style?: StyleProp<ViewStyle> }

export default function Screen({ children, edges = ['top', 'bottom'], style }: Props) {
  return (
    <SafeAreaView edges={edges} style={[styles.screen, style]}>
      {children}
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: layout.side },
})
