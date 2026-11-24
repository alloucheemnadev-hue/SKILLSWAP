
import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import BottomNavigation from '../components/BottomNavigation';

const chats = [
  { name: 'Ahmed Ben Ali', message: 'Bonjour ! On peut fixer un rendez-vous ?', time: '10:30' },
  { name: 'Sarah Mansour', message: 'Merci pour la séance !', time: 'Hier' },
  { name: 'Mariem Trabelsi', message: 'Je suis disponible demain.', time: 'Lundi' },
];

export default function MessagesScreen() {
  return (
    <View style={styles.page}>
      <ScrollView>
        <Text style={styles.heading}>Messages</Text>
        <Text style={styles.subtitle}>Tes conversations avec les autres étudiants.</Text>

        {chats.map((chat, index) => (
          <TouchableOpacity key={index} style={styles.card}>
            <View style={styles.avatar}>
              <Ionicons name="person-outline" size={25} color="#7556D8" />
            </View>
            <View style={styles.info}>
              <Text style={styles.name}>{chat.name}</Text>
              <Text style={styles.message} numberOfLines={1}>{chat.message}</Text>
            </View>
            <Text style={styles.time}>{chat.time}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <BottomNavigation />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FFFFFF' },
  heading: { fontSize: 26, fontWeight: '800', margin: 22, marginBottom: 5, color: '#252239' },
  subtitle: { color: '#898694', marginHorizontal: 22, marginBottom: 20 },
  card: { flexDirection: 'row', alignItems: 'center', padding: 15, marginHorizontal: 15, borderBottomWidth: 1, borderBottomColor: '#F0EFF3', gap: 12 },
  avatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#F1EDFC', alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1 },
  name: { fontWeight: '700', color: '#252239', fontSize: 14 },
  message: { color: '#898694', fontSize: 12, marginTop: 6 },
  time: { color: '#999', fontSize: 10 },
});
