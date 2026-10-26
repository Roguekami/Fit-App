import { View, Text, StyleSheet } from 'react-native'

type Props = { title: string; subtitle: string }

export default function TabPlaceholder({ title, subtitle }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F2EDE4', paddingHorizontal: 32 },
  title: { fontSize: 24, fontWeight: '500', color: '#1F1A15', marginBottom: 8 },
  subtitle: { fontSize: 15, color: '#78685A', textAlign: 'center', lineHeight: 22 },
})
