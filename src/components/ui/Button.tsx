import { ActivityIndicator, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native'
import { colors, layout, radius } from '../../theme/tokens'
import { type } from '../../theme/type'
import Pressable from './Pressable'

type Props = {
  label: string
  onPress: () => void
  variant?: 'primary' | 'secondary'
  disabled?: boolean
  /** Shown on the grey pill instead of the label, e.g. "Pick at least one". */
  disabledReason?: string
  loading?: boolean
  style?: StyleProp<ViewStyle>
}

export default function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  disabledReason,
  loading = false,
  style,
}: Props) {
  const primary = variant === 'primary'

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      aria-disabled={disabled || loading}
      aria-busy={loading}
      style={[styles.base, primary ? styles.primary : styles.secondary, disabled && styles.disabled, style]}
    >
      {loading ? (
        <ActivityIndicator color={primary ? colors.bg : colors.accent} />
      ) : (
        <Text style={[type.label, primary && styles.primaryText, disabled && styles.disabledText]}>
          {disabled ? (disabledReason ?? label) : label}
        </Text>
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  base: {
    minHeight: layout.buttonHeight,
    borderRadius: radius.button,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.accent },
  secondary: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  disabled: { backgroundColor: colors.border, borderWidth: 0 },
  primaryText: { color: colors.bg },
  disabledText: { color: colors.text, opacity: 0.65 },
})
