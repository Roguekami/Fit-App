import { StyleSheet, Text, View } from 'react-native'
import { ArrowLeft } from 'lucide-react-native'
import { useSafeNavigate } from '../../hooks/useSafeNavigate'
import { colors, layout } from '../../theme/tokens'
import { type } from '../../theme/type'
import Pressable from './Pressable'

type Props = {
  /** Small text on the right. Pressable when onRightPress is given. */
  rightLabel?: string
  onRightPress?: () => void
  onBack?: () => void
}

export default function BackHeader({ rightLabel, onRightPress, onBack }: Props) {
  const { back } = useSafeNavigate()

  return (
    <View style={styles.header}>
      <Pressable onPress={onBack ?? (() => back())} aria-label="Back" style={styles.back}>
        <ArrowLeft size={22} color={colors.text} />
      </Pressable>
      {rightLabel != null &&
        (onRightPress ? (
          <Pressable onPress={onRightPress} style={styles.action}>
            <Text style={[type.label, styles.actionText]}>{rightLabel}</Text>
          </Pressable>
        ) : (
          <Text style={type.secondary}>{rightLabel}</Text>
        ))}
    </View>
  )
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: layout.touch,
  },
  back: {
    width: layout.touch,
    height: layout.touch,
    marginLeft: -12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  action: { minHeight: layout.touch, minWidth: layout.touch, alignItems: 'flex-end', justifyContent: 'center' },
  actionText: { color: colors.accent },
})
