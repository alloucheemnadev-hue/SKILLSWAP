
import { Ionicons } from '@expo/vector-icons';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import BottomNavigation from '../components/BottomNavigation';

const options = [
  { title: 'Modifier mon profil', icon: 'person-outline' },
  { title: 'Mes compétences', icon: 'book-outline' },
  { title: 'Mes rendez-vous', icon: 'calendar-outline' },
  { title: 'Notifications', icon: 'notifications-outline' },
  { title: 'Confidentialité et sécurité', icon: 'shield-checkmark-outline' },
  { title: 'Signaler un problème', icon: 'flag-outline' },
];

export default function ProfileScreen() {
  return (
    <View style={styles.page}>
      <ScrollView>
        <Text style={styles.heading}>Mon profil</Text>

        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={42} color="#7556D8" />
          </View>
          <Text style={styles.name}>Mon compte étudiant</Text>
          <Text style={styles.email}>email@example.com</Text>
          <TouchableOpacity style={styles.edit}>
            <Text style={styles.editText}>Modifier mon profil</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.section}>Paramètres du compte</Text>

        {options.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.option}
            onPress={() => Alert.alert(item.title, 'Cette fonctionnalité sera développée dans une prochaine étape.')}
          >
            <Ionicons name={item.icon as any} size={21} color="#7556D8" />
            <Text style={styles.optionText}>{item.title}</Text>
            <Ionicons name="chevron-forward" size={19} color="#AAA" />
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={styles.logout}
          onPress={() => Alert.alert('Déconnexion', 'La déconnexion Supabase sera activée lors de la phase authentification.')}
        >
          <Ionicons name="log-out-outline" size={21} color="#D94D58" />
          <Text style={styles.logoutText}>Déconnexion</Text>
        </TouchableOpacity>
      </ScrollView>
      <BottomNavigation />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FFFFFF' },
  heading: { fontSize: 26, fontWeight: '800', margin: 22, color: '#252239' },
  profile: { alignItems: 'center', padding: 20, backgroundColor: '#F8F6FC', marginHorizontal: 20, borderRadius: 20 },
  avatar: { width: 85, height: 85, borderRadius: 45, backgroundColor: '#EAE4FC', alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 17, fontWeight: '800', color: '#252239', marginTop: 12 },
  email: { color: '#898694', marginTop: 5, fontSize: 13 },
  edit: { backgroundColor: '#7556D8', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 10, marginTop: 15 },
  editText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  section: { margin: 22, marginBottom: 10, fontWeight: '800', fontSize: 16, color: '#252239' },
  option: { flexDirection: 'row', alignItems: 'center', padding: 17, borderBottomWidth: 1, borderBottomColor: '#F0EFF3', marginHorizontal: 20, gap: 12 },
  optionText: { flex: 1, color: '#393647', fontSize: 13, fontWeight: '600' },
  logout: { flexDirection: 'row', alignItems: 'center', gap: 12, margin: 22, padding: 15 },
  logoutText: { color: '#D94D58', fontWeight: '700' },
});
