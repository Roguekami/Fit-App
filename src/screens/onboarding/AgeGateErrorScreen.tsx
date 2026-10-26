import { View, Text, StyleSheet } from 'react-native'

export default function AgeGateErrorScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>You must be 18 or older to use this app.</Text>
        <Text style={styles.subtitle}>
          FitApp is only available to adults. We hope to see you when you are old enough.
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2EDE4', justifyContent: 'center' },
  content: { paddingHorizontal: 32 },
  title: { fontSize: 24, fontWeight: '500', color: '#1F1A15', textAlign: 'center', marginBottom: 16, lineHeight: 32 },
  subtitle: { fontSize: 15, color: '#78685A', textAlign: 'center', lineHeight: 22 },
})
