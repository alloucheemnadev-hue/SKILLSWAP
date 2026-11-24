
import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import BottomNavigation from '../components/BottomNavigation';

const skills = [
  { title: 'Python', category: 'Programmation', level: 'Débutant', user: 'Ahmed' },
  { title: 'UI/UX Design', category: 'Design', level: 'Intermédiaire', user: 'Sarah' },
  { title: 'Anglais', category: 'Langues', level: 'Débutant', user: 'Mariem' },
  { title: 'Réseaux informatiques', category: 'Réseaux', level: 'Avancé', user: 'Ali' },
  { title: 'Photoshop', category: 'Design', level: 'Intermédiaire', user: 'Sonia' },
];

export default function ExploreScreen() {
  const [search, setSearch] = useState('');

  const filteredSkills = skills.filter((skill) =>
    (skill.title + ' ' + skill.category)
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Explorer les compétences</Text>
        <Text style={styles.subtitle}>
          Trouve une compétence que tu souhaites apprendre.
        </Text>

        <TextInput
          style={styles.search}
          placeholder="Rechercher une compétence..."
          value={search}
          onChangeText={setSearch}
        />

        {filteredSkills.map((skill, index) => (
          <View key={index} style={styles.card}>
            <Text style={styles.skillTitle}>{skill.title}</Text>
            <Text style={styles.category}>{skill.category}</Text>
            <Text style={styles.info}>Niveau : {skill.level}</Text>
            <Text style={styles.info}>Proposé par : {skill.user}</Text>
            <Text style={styles.link}>Voir le profil →</Text>
          </View>
        ))}

        {filteredSkills.length === 0 && (
          <Text style={styles.empty}>Aucune compétence trouvée.</Text>
        )}
      </ScrollView>

      <BottomNavigation />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 20, paddingBottom: 30 },
  title: { fontSize: 25, fontWeight: 'bold', color: '#172554' },
  subtitle: { fontSize: 14, color: '#64748B', marginTop: 8 },
  search: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 14,
    marginTop: 25,
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  skillTitle: { fontSize: 18, fontWeight: 'bold', color: '#172554' },
  category: { color: '#2563EB', marginTop: 5 },
  info: { color: '#64748B', marginTop: 7 },
  link: { color: '#2563EB', fontWeight: 'bold', marginTop: 12 },
  empty: { textAlign: 'center', color: '#64748B', marginTop: 30 },
});
