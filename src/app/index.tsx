
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import BottomNavigation from '../components/BottomNavigation';

const skills = [
  { title: 'Développement Python', category: 'Programmation', level: 'Intermédiaire', name: 'Ahmed', icon: 'code-slash-outline' },
  { title: 'Design UI/UX', category: 'Design', level: 'Débutant', name: 'Sarah', icon: 'color-palette-outline' },
  { title: 'Anglais', category: 'Langues', level: 'Avancé', name: 'Mariem', icon: 'language-outline' },
];

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.page}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <View>
              <Text style={styles.logo}>Skill<Text style={styles.purple}>Swap.</Text></Text>
              <Text style={styles.subtitle}>Partageons nos connaissances</Text>
            </View>
            <TouchableOpacity style={styles.notification}>
              <Ionicons name="notifications-outline" size={23} color="#252239" />
            </TouchableOpacity>
          </View>

          <View style={styles.welcome}>
            <Text style={styles.hello}>Bonjour 👋</Text>
            <Text style={styles.welcomeText}>
              Apprends quelque chose de nouveau aujourd'hui !
            </Text>
            <TouchableOpacity
              style={styles.exploreButton}
              onPress={() => router.push('/explore')}
            >
              <Text style={styles.buttonText}>Explorer les compétences</Text>
              <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionTitle}>Que souhaites-tu faire ?</Text>

          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push('/add-skill')}
            >
              <Ionicons name="add-circle-outline" size={30} color="#7556D8" />
              <Text style={styles.actionTitle}>Partager</Text>
              <Text style={styles.actionDescription}>Enseigner un skill</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push('/explore')}
            >
              <Ionicons name="book-outline" size={30} color="#7556D8" />
              <Text style={styles.actionTitle}>Apprendre</Text>
              <Text style={styles.actionDescription}>Découvrir un skill</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Compétences populaires</Text>
            <TouchableOpacity onPress={() => router.push('/explore')}>
              <Text style={styles.seeAll}>Voir tout</Text>
            </TouchableOpacity>
          </View>

          {skills.map((skill, index) => (
            <View key={index} style={styles.skillCard}>
              <View style={styles.skillIcon}>
                <Ionicons name={skill.icon as any} size={25} color="#7556D8" />
              </View>
              <View style={styles.skillInfo}>
                <Text style={styles.skillTitle}>{skill.title}</Text>
                <Text style={styles.skillMeta}>{skill.category} · {skill.level}</Text>
                <Text style={styles.skillUser}>Proposé par {skill.name}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#A4A1AE" />
            </View>
          ))}

          <View style={{ height: 25 }} />
        </ScrollView>

        <BottomNavigation />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFFFFF' },
  page: { flex: 1 },
  header: {
    padding: 22, flexDirection: 'row',
    justifyContent: 'space-between', alignItems: 'center',
  },
  logo: { fontSize: 25, fontWeight: '800', color: '#252239' },
  purple: { color: '#7556D8' },
  subtitle: { color: '#92909D', fontSize: 12, marginTop: 4 },
  notification: {
    backgroundColor: '#F5F2FC', padding: 11, borderRadius: 14,
  },
  welcome: {
    backgroundColor: '#7556D8', margin: 20, marginTop: 5,
    borderRadius: 22, padding: 23,
  },
  hello: { color: '#FFFFFF', fontSize: 25, fontWeight: '800' },
  welcomeText: { color: '#EAE4FC', marginTop: 9, fontSize: 14 },
  exploreButton: {
    backgroundColor: '#FFFFFF', borderRadius: 12,
    padding: 13, marginTop: 22, flexDirection: 'row',
    justifyContent: 'center', alignItems: 'center', gap: 10,
    alignSelf: 'flex-start',
  },
  buttonText: { color: '#7556D8', fontWeight: '700' },
  sectionTitle: {
    fontSize: 18, fontWeight: '800', color: '#252239',
    marginHorizontal: 21, marginTop: 18, marginBottom: 14,
  },
  actions: { flexDirection: 'row', gap: 12, marginHorizontal: 20 },
  actionCard: {
    flex: 1, backgroundColor: '#F7F5FC',
    padding: 17, borderRadius: 17,
  },
  actionTitle: { fontWeight: '700', fontSize: 15, marginTop: 12, color: '#252239' },
  actionDescription: { fontSize: 12, color: '#898694', marginTop: 5 },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginRight: 22,
  },
  seeAll: { color: '#7556D8', fontWeight: '700', fontSize: 13 },
  skillCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#FFFFFF', borderWidth: 1,
    borderColor: '#F0EFF3', borderRadius: 16,
    marginHorizontal: 20, marginBottom: 12, padding: 13,
  },
  skillIcon: {
    width: 48, height: 48, borderRadius: 14,
    backgroundColor: '#F1EDFC', justifyContent: 'center',
    alignItems: 'center',
  },
  skillInfo: { flex: 1, marginLeft: 12 },
  skillTitle: { fontSize: 14, fontWeight: '700', color: '#252239' },
  skillMeta: { fontSize: 11, color: '#898694', marginTop: 4 },
  skillUser: { fontSize: 11, color: '#7556D8', marginTop: 5 },
});
