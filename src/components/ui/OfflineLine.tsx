import { StyleSheet, Text, View } from 'react-native'
import { WifiOff } from 'lucide-react-native'
import { useOnline } from '../../hooks/useOnline'
import { colors } from '../../theme/tokens'
import { type } from '../../theme/type'

export default function OfflineLine() {
  const online = useOnline()
  if (online) return null

  return (
    <View style={styles.line} role="status">
      <WifiOff size={14} color={colors.textSecondary} />
      <Text style={type.secondary}>Offline</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', gap: 6 },
})
