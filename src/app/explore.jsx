
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BottomNavigation from '../components/BottomNavigation';
import { supabase } from '../services/supabase';

export default function ExploreScreen() {
  const router = useRouter();

  const [search, setSearch] = useState('');
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    loadSkills();
  }, []);

  const loadSkills = async () => {
    setLoading(true);
    setErrorMessage('');

    const { data: { user }, error: userError } =
      await supabase.auth.getUser();

    if (userError || !user) {
      setErrorMessage('Utilisateur non connecté.');
      setSkills([]);
      setLoading(false);
      return;
    }

    const { data: skillsData, error: skillsError } = await supabase
      .from('skills')
      .select('id, user_id, title, category, level, type, description')
      .eq('type', 'teach')
      .neq('user_id', user.id)
      .order('id', { ascending: false });

    if (skillsError) {
      setErrorMessage(skillsError.message);
      setSkills([]);
      setLoading(false);
      return;
    }

    if (!skillsData || skillsData.length === 0) {
      setSkills([]);
      setLoading(false);
      return;
    }

    const userIds = [
      ...new Set(skillsData.map(skill => skill.user_id))
    ];

    const { data: profilesData, error: profilesError } = await supabase
      .from('public_profiles')
      .select('id, full_name')
      .in('id', userIds);

    const namesById = {};

    if (!profilesError && profilesData) {
      profilesData.forEach(profile => {
        namesById[profile.id] = profile.full_name;
      });
    }

    const skillsWithNames = skillsData.map(skill => ({
      ...skill,
      user: namesById[skill.user_id] || 'Étudiant',
    }));

    setSkills(skillsWithNames);
    setLoading(false);
  };

  const openStudentProfile = (userId) => {
    router.push({
      pathname: '/student-profile',
      params: { userId },
    });
  };

  const filteredSkills = skills.filter(skill =>
    `${skill.title} ${skill.category} ${skill.level}`
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.container}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Explorer les compétences</Text>

          <Text style={styles.subtitle}>
            Trouve une compétence que tu souhaites apprendre.
          </Text>

          <TextInput
            style={styles.search}
            placeholder="Rechercher une compétence..."
            placeholderTextColor="#94A3B8"
            value={search}
            onChangeText={setSearch}
          />

          {loading && (
            <View style={styles.loading}>
              <ActivityIndicator size="large" color="#2563EB" />
              <Text style={styles.info}>
                Chargement des compétences...
              </Text>
            </View>
          )}

          {!loading && errorMessage !== '' && (
            <Text style={styles.error}>
              Erreur : {errorMessage}
            </Text>
          )}

          {!loading && errorMessage === '' && filteredSkills.map(skill => (
            <View key={skill.id} style={styles.card}>
              <Text style={styles.skillTitle}>{skill.title}</Text>

              <Text style={styles.category}>{skill.category}</Text>

              <Text style={styles.info}>
                Niveau : {skill.level}
              </Text>

              <Text style={styles.info}>
                Proposé par : {skill.user}
              </Text>

              {skill.description ? (
                <Text style={styles.description}>
                  {skill.description}
                </Text>
              ) : null}

              <TouchableOpacity
                style={styles.profileButton}
                onPress={() => openStudentProfile(skill.user_id)}
              >
                <Text style={styles.link}>Voir le profil →</Text>
              </TouchableOpacity>
            </View>
          ))}

          {!loading && errorMessage === '' && filteredSkills.length === 0 && (
            <Text style={styles.empty}>
              {search.trim()
                ? 'Aucune compétence trouvée.'
                : 'Aucune compétence proposée pour le moment.'}
            </Text>
          )}
        </ScrollView>

        <BottomNavigation />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    width: '100%',
    maxWidth: 900,
    alignSelf: 'center',
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#172554',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 8,
  },
  search: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 14,
    marginTop: 25,
    marginBottom: 20,
    fontSize: 15,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    width: '100%',
  },
  skillTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#172554',
  },
  category: {
    color: '#2563EB',
    marginTop: 5,
    fontSize: 15,
  },
  info: {
    color: '#64748B',
    marginTop: 7,
    fontSize: 14,
  },
  description: {
    color: '#475569',
    marginTop: 10,
    lineHeight: 20,
    fontSize: 14,
  },
  profileButton: {
    alignSelf: 'flex-start',
    marginTop: 12,
    paddingVertical: 5,
  },
  link: {
    color: '#2563EB',
    fontWeight: 'bold',
    fontSize: 15,
  },
  empty: {
    textAlign: 'center',
    color: '#64748B',
    marginTop: 30,
    fontSize: 14,
  },
  loading: {
    alignItems: 'center',
    marginTop: 30,
  },
  error: {
    color: '#DC2626',
    marginTop: 20,
  },
});
