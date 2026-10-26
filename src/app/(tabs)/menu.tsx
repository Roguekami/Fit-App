import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../hooks/useAuth'

export default function MenuScreen() {
  const { session } = useAuth()

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Menu</Text>
      <Text style={styles.email}>{session?.user.email}</Text>

      <TouchableOpacity style={styles.signOut} onPress={() => supabase.auth.signOut()}>
        <Text style={styles.signOutText}>Sign out</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F2EDE4', paddingHorizontal: 32 },
  title: { fontSize: 24, fontWeight: '500', color: '#1F1A15', marginBottom: 8 },
  email: { fontSize: 14, color: '#78685A', marginBottom: 32 },
  signOut: { backgroundColor: '#6B2737', borderRadius: 12, paddingVertical: 14, paddingHorizontal: 32 },
  signOutText: { color: '#F2EDE4', fontSize: 15, fontWeight: '500' },
})
