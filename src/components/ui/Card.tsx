import { StyleSheet, View, type ViewProps } from 'react-native'
import { colors, radius } from '../../theme/tokens'

export default function Card({ style, ...props }: ViewProps) {
  return <View {...props} style={[styles.card, style]} />
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.card,
    padding: 16,
  },
})
