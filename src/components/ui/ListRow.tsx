import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { ChevronRight } from 'lucide-react-native'
import { colors, layout, radius } from '../../theme/tokens'
import { type } from '../../theme/type'
import Pressable from './Pressable'

type Props = {
  title: string
  subtitle?: string
  left?: ReactNode
  chevron?: boolean
  onPress?: () => void
}

export default function ListRow({ title, subtitle, left, chevron = false, onPress }: Props) {
  const content = (
    <>
      {left}
      <View style={styles.text}>
        <Text style={type.rowTitle}>{title}</Text>
        {subtitle != null && <Text style={type.secondary}>{subtitle}</Text>}
      </View>
      {chevron && <ChevronRight size={20} color={colors.textMuted} />}
    </>
  )

  if (!onPress) return <View style={styles.row}>{content}</View>

  return (
    <Pressable onPress={onPress} style={styles.row}>
      {content}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: layout.rowMinHeight,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.card,
  },
  text: { flex: 1 },
})
