
import { useRouter } from 'expo-router';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import BottomNavigation from '../components/BottomNavigation';

const popularSkills = [
  { title: 'Python', category: 'Programmation', user: 'Ahmed' },
  { title: 'UI/UX Design', category: 'Design', user: 'Sarah' },
  { title: 'Anglais', category: 'Langues', user: 'Mariem' },
];

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.logo}>SkillSwap</Text>

        <Text style={styles.greeting}>Bienvenue sur SkillSwap ! 👋</Text>
        <Text style={styles.subtitle}>
          Apprends, partage et développe tes compétences avec d'autres étudiants.
        </Text>

        <TouchableOpacity
          style={styles.mainButton}
          onPress={() => router.push('/explore')}
        >
          <Text style={styles.mainButtonText}>Explorer les compétences</Text>
        </TouchableOpacity>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/add-skill')}
          >
            <Text style={styles.actionIcon}>＋</Text>
            <Text style={styles.actionTitle}>Partager</Text>
            <Text style={styles.actionDescription}>
              Proposer une compétence
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => router.push('/explore')}
          >
            <Text style={styles.actionIcon}>⌕</Text>
            <Text style={styles.actionTitle}>Apprendre</Text>
            <Text style={styles.actionDescription}>
              Découvrir de nouvelles compétences
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Compétences populaires</Text>

        {popularSkills.map((skill, index) => (
          <View key={index} style={styles.skillCard}>
            <Text style={styles.skillTitle}>{skill.title}</Text>
            <Text style={styles.category}>{skill.category}</Text>
            <Text style={styles.user}>Proposé par {skill.user}</Text>
          </View>
        ))}

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={() => router.push('/register')}
        >
          <Text style={styles.secondaryButtonText}>Créer un compte</Text>
        </TouchableOpacity>
      </ScrollView>

      <BottomNavigation />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 20, paddingBottom: 30 },
  logo: { fontSize: 27, fontWeight: 'bold', color: '#2563EB' },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#172554',
    marginTop: 25,
  },
  subtitle: { color: '#64748B', marginTop: 10, lineHeight: 22 },
  mainButton: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 12,
    marginTop: 25,
    alignItems: 'center',
  },
  mainButtonText: { color: '#FFFFFF', fontWeight: 'bold' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 20 },
  actionCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  actionIcon: { fontSize: 28, color: '#2563EB' },
  actionTitle: { fontWeight: 'bold', color: '#172554', marginTop: 8 },
  actionDescription: { color: '#64748B', fontSize: 12, marginTop: 5 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#172554',
    marginTop: 30,
    marginBottom: 15,
  },
  skillCard: {
    backgroundColor: '#FFFFFF',
    padding: 17,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  skillTitle: { fontSize: 17, fontWeight: 'bold', color: '#172554' },
  category: { color: '#2563EB', marginTop: 5 },
  user: { color: '#64748B', marginTop: 8 },
  secondaryButton: {
    borderWidth: 1,
    borderColor: '#2563EB',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 15,
  },
  secondaryButtonText: { color: '#2563EB', fontWeight: 'bold' },
});
