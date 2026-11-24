
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import BottomNavigation from '../components/BottomNavigation';

const conversations = [
  { id: 1, name: 'Ahmed', message: 'Salut ! Je peux t’aider avec Python.', time: '10:30' },
  { id: 2, name: 'Sarah', message: 'Merci pour notre échange !', time: 'Hier' },
  { id: 3, name: 'Mariem', message: 'On peut programmer un rendez-vous ?', time: 'Lundi' },
];

export default function MessagesScreen() {
  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Messages</Text>
        <Text style={styles.subtitle}>
          Discute avec les autres étudiants.
        </Text>

        {conversations.map((conversation) => (
          <TouchableOpacity
            key={conversation.id}
            style={styles.card}
            onPress={() =>
              Alert.alert(
                'Conversation',
                'La messagerie sera connectée à Supabase dans une prochaine étape.'
              )
            }
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {conversation.name.charAt(0)}
              </Text>
            </View>

            <View style={styles.details}>
              <Text style={styles.name}>{conversation.name}</Text>
              <Text style={styles.message} numberOfLines={1}>
                {conversation.message}
              </Text>
            </View>

            <Text style={styles.time}>{conversation.time}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <BottomNavigation />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 20, paddingBottom: 30 },
  title: { fontSize: 25, fontWeight: 'bold', color: '#172554' },
  subtitle: { color: '#64748B', marginTop: 8, marginBottom: 20 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: '#2563EB', fontSize: 19, fontWeight: 'bold' },
  details: { flex: 1, marginLeft: 12 },
  name: { fontWeight: 'bold', color: '#172554' },
  message: { color: '#64748B', marginTop: 5, fontSize: 12 },
  time: { fontSize: 11, color: '#94A3B8' },
});
