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

export default function AdminExchanges() {
  const router = useRouter();

  const [exchanges, setExchanges] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Toutes');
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

    loadExchanges();
  };

 const loadExchanges = async () => {
  setLoading(true);

  try {
    // 1. Récupérer les demandes d'échange
    const { data: exchangesData, error: exchangesError } =
      await supabase
        .from('exchange_requests')
        .select(`
          id,
          requester_id,
          receiver_id,
          skill_id,
          offered_skill_id,
          message,
          status,
          created_at
        `)
        .order('created_at', { ascending: false });

    if (exchangesError) throw exchangesError;

    const requests = exchangesData || [];

    // 2. Récupérer les IDs des étudiants
    const studentIds = [
      ...new Set(
        requests.flatMap(item => [
          item.requester_id,
          item.receiver_id,
        ]).filter(Boolean)
      ),
    ];

    // 3. Récupérer les IDs des compétences
    const skillIds = [
      ...new Set(
        requests.flatMap(item => [
          item.skill_id,
          item.offered_skill_id,
        ]).filter(Boolean)
      ),
    ];

    // 4. Récupérer les noms des étudiants et les compétences
    const [profilesResult, skillsResult] = await Promise.all([
      studentIds.length
        ? supabase
            .from('public_profiles')
            .select('id, full_name')
            .in('id', studentIds)
        : Promise.resolve({ data: [], error: null }),

      skillIds.length
        ? supabase
            .from('skills')
            .select('id, title')
            .in('id', skillIds)
        : Promise.resolve({ data: [], error: null }),
    ]);

    if (profilesResult.error) throw profilesResult.error;
    if (skillsResult.error) throw skillsResult.error;

    // 5. Créer des correspondances ID / nom
    const profilesMap = {};

    (profilesResult.data || []).forEach(profile => {
      profilesMap[profile.id] = profile.full_name;
    });

    const skillsMap = {};

    (skillsResult.data || []).forEach(skill => {
      skillsMap[skill.id] = skill.title;
    });

    // 6. Ajouter les noms directement aux demandes
    const formattedExchanges = requests.map(item => ({
      ...item,
      requester_name:
        profilesMap[item.requester_id] || 'Étudiant introuvable',

      receiver_name:
        profilesMap[item.receiver_id] || 'Étudiant introuvable',

      skill_title:
        skillsMap[item.skill_id] || 'Compétence introuvable',

      offered_skill_title:
        item.offered_skill_id
          ? skillsMap[item.offered_skill_id] || 'Compétence introuvable'
          : 'Aucune',
    }));

    setExchanges(formattedExchanges);

  } catch (error) {
    Alert.alert('Erreur', error.message);
  } finally {
    setLoading(false);
  }
};
  const statuses = [
    'Toutes',
    ...new Set(exchanges.map(item => item.status).filter(Boolean)),
  ];

  const filteredExchanges = exchanges.filter(item => {
  const term = search.toLowerCase();

  const searchableText = [
    item.id,
    item.requester_name,
    item.receiver_name,
    item.skill_title,
    item.offered_skill_title,
    item.message,
  ].join(' ').toLowerCase();

  const matchesSearch = searchableText.includes(term);

  const matchesStatus =
    statusFilter === 'Toutes' || item.status === statusFilter;

  return matchesSearch && matchesStatus;
});

  const getStatusColor = (status) => {
    const value = (status || '').toLowerCase();

    if (value.includes('accept')) return '#15803D';
    if (value.includes('reject') || value.includes('refus')) return '#DC2626';
    if (value.includes('pending') || value.includes('attente')) return '#D97706';

    return '#2563EB';
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.muted}>Chargement des échanges...</Text>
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

      <Text style={styles.title}>Gestion des échanges</Text>
      <Text style={styles.subtitle}>
        Suivez les demandes d'échange entre les étudiants.
      </Text>

      <View style={styles.stats}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{exchanges.length}</Text>
          <Text style={styles.muted}>Total des demandes</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{filteredExchanges.length}</Text>
          <Text style={styles.muted}>Résultats affichés</Text>
        </View>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Rechercher par ID ou message..."
        value={search}
        onChangeText={setSearch}
      />

      <Text style={styles.label}>Filtrer par statut</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.filters}>
          {statuses.map(status => (
            <TouchableOpacity
              key={status}
              onPress={() => setStatusFilter(status)}
              style={[
                styles.filterButton,
                statusFilter === status && styles.activeFilter,
              ]}
            >
              <Text style={[
                styles.filterText,
                statusFilter === status && styles.activeFilterText,
              ]}>
                {status}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Demandes d'échange</Text>
        <TouchableOpacity onPress={loadExchanges}>
          <Text style={styles.refresh}>Actualiser ↻</Text>
        </TouchableOpacity>
      </View>

      {filteredExchanges.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.cardTitle}>Aucune demande trouvée</Text>
          <Text style={styles.muted}>Aucun résultat pour ces critères.</Text>
        </View>
      ) : (
        filteredExchanges.map(item => (
          <View key={item.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Demande d'échange</Text>
              <Text style={[
                styles.status,
                { color: getStatusColor(item.status) },
              ]}>
                {item.status || 'Non renseigné'}
              </Text>
            </View>

            <Text style={styles.label}>Étudiant demandeur</Text>
<Text style={styles.value}>{item.requester_name}</Text>

<Text style={styles.label}>Étudiant destinataire</Text>
<Text style={styles.value}>{item.receiver_name}</Text>

<Text style={styles.label}>Compétence demandée</Text>
<Text style={styles.value}>{item.skill_title}</Text>

<Text style={styles.label}>Compétence proposée</Text>
<Text style={styles.value}>{item.offered_skill_title}</Text>

            <Text style={styles.label}>Message</Text>
            <Text style={styles.message}>
              {item.message || 'Aucun message.'}
            </Text>

            <Text style={styles.date}>
              Créée le {item.created_at
                ? new Date(item.created_at).toLocaleString('fr-FR')
                : 'Date inconnue'}
            </Text>

            <Text style={styles.idText}>ID : {item.id}</Text>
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

  container: { flex: 1, backgroundColor: '#F5F7FB' },
  content: { padding: 24, maxWidth: 1100, width: '100%', alignSelf: 'center' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  back: { color: '#2563EB', fontWeight: '700', marginBottom: 22 },
  title: { fontSize: 28, fontWeight: '800', color: '#172554' },
  subtitle: { color: '#64748B', marginTop: 7, marginBottom: 22 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 20 },
  statCard: {
    flex: 1, minWidth: 150, backgroundColor: '#FFFFFF',
    padding: 19, borderRadius: 14, borderWidth: 1, borderColor: '#E2E8F0',
  },
  statNumber: { fontSize: 28, fontWeight: '800', color: '#2563EB' },
  muted: { color: '#64748B', marginTop: 6 },
  search: {
    backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0',
    borderRadius: 11, padding: 14, marginBottom: 18,
  },
  label: { color: '#64748B', fontSize: 12, fontWeight: '700', marginTop: 13, marginBottom: 6 },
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
    backgroundColor: '#FFFFFF', padding: 19, borderRadius: 14,
    marginBottom: 13, borderWidth: 1, borderColor: '#E2E8F0',
  },
  cardHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    flexWrap: 'wrap', gap: 8,
  },
  cardTitle: { color: '#172554', fontSize: 16, fontWeight: '800' },
  status: { fontSize: 12, fontWeight: '800' },
  value: { color: '#172554', fontSize: 12 },
  message: { color: '#475569', lineHeight: 21 },
  date: { color: '#64748B', fontSize: 12, marginTop: 15 },
  idText: { color: '#94A3B8', fontSize: 10, marginTop: 7 },
  empty: {
    backgroundColor: '#FFFFFF', borderRadius: 14,
    padding: 25, alignItems: 'center',
  },
  search: {
  backgroundColor: '#FFFFFF',
  color: '#172554',
  fontSize: 16,
  borderWidth: 1,
  borderColor: '#E2E8F0',
  borderRadius: 11,
  padding: 14,
  marginBottom: 18,
},
});
