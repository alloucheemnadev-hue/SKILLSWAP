
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { supabase } from '../../services/supabase';

export default function AdminStudents() {
  const router = useRouter();
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAdmin();
  }, []);

  const checkAdmin = async () => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      router.replace('/admin/login');
      return;
    }

    const { data, error } = await supabase.rpc('is_admin');

    if (error || !data) {
      router.replace('/explore');
      return;
    }

    loadStudents();
  };

  const loadStudents = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, bio, role, created_at')
      .eq('role', 'student')
      .order('created_at', { ascending: false });

    if (error) {
      Alert.alert('Erreur', error.message);
    } else {
      setStudents(data || []);
    }

    setLoading(false);
  };

  const filteredStudents = students.filter(student => {
    const term = search.toLowerCase();

    return (
      (student.full_name || '').toLowerCase().includes(term) ||
      (student.bio || '').toLowerCase().includes(term) ||
      student.id.toLowerCase().includes(term)
    );
  });

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.muted}>Chargement des étudiants...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={() => router.replace('/admin/dashboard')}>
        <Text style={styles.back}>← Tableau de bord</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Gestion des étudiants</Text>
      <Text style={styles.subtitle}>
        Consultez les profils des membres de SkillSwap.
      </Text>

      <View style={styles.statCard}>
        <Text style={styles.statNumber}>{students.length}</Text>
        <Text style={styles.muted}>Étudiants inscrits</Text>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Rechercher par nom, bio ou identifiant..."
        value={search}
        onChangeText={setSearch}
      />

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Liste des étudiants</Text>
        <TouchableOpacity onPress={loadStudents}>
          <Text style={styles.refresh}>Actualiser ↻</Text>
        </TouchableOpacity>
      </View>

      {filteredStudents.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.cardTitle}>Aucun étudiant trouvé</Text>
          <Text style={styles.muted}>Essayez une autre recherche.</Text>
        </View>
      ) : (
        filteredStudents.map(student => (
          <View key={student.id} style={styles.card}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {(student.full_name || 'E').charAt(0).toUpperCase()}
              </Text>
            </View>

            <View style={styles.studentInfo}>
              <Text style={styles.cardTitle}>
                {student.full_name || 'Nom non renseigné'}
              </Text>

              <Text style={styles.bio}>
                {student.bio || 'Aucune présentation disponible.'}
              </Text>

              <Text style={styles.date}>
                Inscription : {student.created_at
                  ? new Date(student.created_at).toLocaleDateString('fr-FR')
                  : 'Non disponible'}
              </Text>

              <Text style={styles.idText}>
                ID : {student.id}
              </Text>
            </View>

            <Text style={styles.role}>Étudiant</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F7FB' },
  content: { padding: 24, maxWidth: 1100, width: '100%', alignSelf: 'center' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  back: { color: '#2563EB', fontWeight: '700', marginBottom: 22 },
  title: { fontSize: 28, fontWeight: '800', color: '#172554' },
  subtitle: { color: '#64748B', marginTop: 7, marginBottom: 22 },
  statCard: {
    backgroundColor: '#FFFFFF', padding: 20, borderRadius: 14,
    borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 20,
  },
  statNumber: { fontSize: 30, fontWeight: '800', color: '#2563EB' },
  muted: { color: '#64748B', marginTop: 6 },
  search: {
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0',
    borderRadius: 11, padding: 14, marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 14,
  },
  sectionTitle: { fontSize: 19, fontWeight: '800', color: '#172554' },
  refresh: { color: '#2563EB', fontWeight: '700' },
  card: {
    backgroundColor: '#FFFFFF', borderRadius: 14, padding: 18,
    marginBottom: 12, borderWidth: 1, borderColor: '#E2E8F0',
    flexDirection: 'row', alignItems: 'flex-start', gap: 13,
  },
  avatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: '#DBEAFE', alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#1D4ED8', fontSize: 19, fontWeight: '800' },
  studentInfo: { flex: 1 },
  cardTitle: { color: '#172554', fontSize: 16, fontWeight: '800' },
  bio: { color: '#64748B', marginTop: 7, lineHeight: 20 },
  date: { color: '#64748B', fontSize: 12, marginTop: 10 },
  idText: { color: '#94A3B8', fontSize: 10, marginTop: 6 },
  role: {
    color: '#2563EB', backgroundColor: '#EFF6FF',
    padding: 7, borderRadius: 7, fontSize: 11, fontWeight: '700',
  },
  empty: {
    backgroundColor: '#FFFFFF', borderRadius: 14,
    padding: 25, alignItems: 'center',
  },
});
