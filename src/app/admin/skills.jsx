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
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../services/supabase';

export default function AdminSkills() {
  const router = useRouter();
  const [skills, setSkills] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Toutes');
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

    loadSkills();
  };

  const loadSkills = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from('skills')
      .select('id, user_id, title, category, type, level, description, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      Alert.alert('Erreur', error.message);
    } else {
      setSkills(data || []);
    }

    setLoading(false);
  };

  const categories = [
    'Toutes',
    ...new Set(skills.map(item => item.category).filter(Boolean)),
  ];

  const filteredSkills = skills.filter(item => {
    const term = search.toLowerCase();

    const matchesSearch =
      (item.title || '').toLowerCase().includes(term) ||
      (item.description || '').toLowerCase().includes(term) ||
      (item.category || '').toLowerCase().includes(term);

    const matchesCategory =
      category === 'Toutes' || item.category === category;

    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.muted}>Chargement des compétences...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView
    style={styles.safeArea}
    edges={['top', 'bottom']}
  >
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TouchableOpacity onPress={() => router.replace('/admin/dashboard')}>
        <Text style={styles.back}>← Tableau de bord</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Gestion des compétences</Text>
      <Text style={styles.subtitle}>
        Consultez les compétences proposées et recherchées par les étudiants.
      </Text>

      <View style={styles.statCard}>
        <Text style={styles.statNumber}>{skills.length}</Text>
        <Text style={styles.muted}>Compétences enregistrées</Text>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Rechercher une compétence..."
        value={search}
        onChangeText={setSearch}
      />

      <Text style={styles.label}>Filtrer par catégorie</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.filters}>
          {categories.map(item => (
            <TouchableOpacity
              key={item}
              onPress={() => setCategory(item)}
              style={[
                styles.filterButton,
                category === item && styles.activeFilter,
              ]}
            >
              <Text style={[
                styles.filterText,
                category === item && styles.activeFilterText,
              ]}>
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Compétences ({filteredSkills.length})</Text>
        <TouchableOpacity onPress={loadSkills}>
          <Text style={styles.refresh}>Actualiser ↻</Text>
        </TouchableOpacity>
      </View>

      {filteredSkills.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.cardTitle}>Aucune compétence trouvée</Text>
        </View>
      ) : (
        filteredSkills.map(item => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.category}>{item.category || 'Sans catégorie'}</Text>
            </View>

            <Text style={styles.description}>
              {item.description || 'Aucune description.'}
            </Text>

            <View style={styles.infoRow}>
              <Text style={styles.info}>Type : {item.type || 'Non précisé'}</Text>
              <Text style={styles.info}>Niveau : {item.level || 'Non précisé'}</Text>
            </View>

            <Text style={styles.idText}>Étudiant ID : {item.user_id}</Text>

            <Text style={styles.date}>
              Publiée le {item.created_at
                ? new Date(item.created_at).toLocaleDateString('fr-FR')
                : 'Date inconnue'}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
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
    borderRadius: 11, padding: 14, marginBottom: 16,
  },
  label: { color: '#475569', fontWeight: '700', marginBottom: 9 },
  filters: { flexDirection: 'row', gap: 8, marginBottom: 22 },
  filterButton: {
    backgroundColor: '#FFFFFF', padding: 10, borderRadius: 9,
    borderWidth: 1, borderColor: '#E2E8F0',
  },
  activeFilter: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  filterText: { color: '#475569', fontWeight: '600' },
  activeFilterText: { color: '#FFFFFF' },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 14,
  },
  sectionTitle: { fontSize: 19, fontWeight: '800', color: '#172554' },
  refresh: { color: '#2563EB', fontWeight: '700' },
  card: {
    backgroundColor: '#FFFFFF', padding: 18, borderRadius: 14,
    marginBottom: 12, borderWidth: 1, borderColor: '#E2E8F0',
  },
  cardTop: {
    flexDirection: 'row', justifyContent: 'space-between',
    flexWrap: 'wrap', gap: 8,
  },
  cardTitle: { color: '#172554', fontSize: 16, fontWeight: '800', flex: 1 },
  category: {
    color: '#1D4ED8', backgroundColor: '#EFF6FF',
    padding: 7, borderRadius: 7, fontSize: 11, fontWeight: '700',
  },
  description: { color: '#64748B', marginTop: 12, lineHeight: 21 },
  infoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 15, marginTop: 12 },
  info: { color: '#475569', fontSize: 12, fontWeight: '600' },
  idText: { color: '#94A3B8', fontSize: 10, marginTop: 12 },
  date: { color: '#94A3B8', fontSize: 12, marginTop: 7 },
  empty: {
    backgroundColor: '#FFFFFF', borderRadius: 14,
    padding: 25, alignItems: 'center',
  },
});
