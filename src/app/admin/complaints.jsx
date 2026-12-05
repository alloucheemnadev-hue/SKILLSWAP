import { SafeAreaView } from 'react-native-safe-area-context';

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

export default function AdminComplaints() {
  const router = useRouter();

  const [complaints, setComplaints] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    checkAdmin();
  }, []);

  useEffect(() => {
    let result = [...complaints];

    if (filter !== 'all') {
      result = result.filter(item => item.status === filter);
    }

    if (search.trim()) {
      const term = search.toLowerCase();

      result = result.filter(item =>
        item.subject.toLowerCase().includes(term) ||
        item.description.toLowerCase().includes(term) ||
        item.user_id.toLowerCase().includes(term)
      );
    }

    setFiltered(result);
  }, [complaints, filter, search]);

  const checkAdmin = async () => {
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      router.replace('/admin/login');
      return;
    }

    const { data, error } = await supabase.rpc('is_admin');

    if (error || !data) {
      Alert.alert('Accès refusé', 'Cette page est réservée à l’administrateur.');
      router.replace('/explore');
      return;
    }

    loadComplaints();
  };

  const loadComplaints = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from('complaints')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      Alert.alert('Erreur', error.message);
    } else {
      setComplaints(data || []);
    }

    setLoading(false);
  };

  const selectComplaint = (item) => {
    setSelected(item);
    setResponse(item.admin_response || '');
  };

  const updateComplaint = async (newStatus) => {
    if (!selected) return;

    if (!response.trim()) {
      Alert.alert(
        'Réponse obligatoire',
        'Veuillez écrire une réponse avant de traiter la réclamation.'
      );
      return;
    }

    setSaving(true);

    const { error } = await supabase
      .from('complaints')
      .update({
        status: newStatus,
        admin_response: response.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', selected.id);

    setSaving(false);

    if (error) {
      Alert.alert('Erreur', error.message);
      return;
    }

    Alert.alert(
      'Succès',
      newStatus === 'accepted'
        ? 'Réclamation acceptée.'
        : 'Réclamation refusée.'
    );

    setSelected(null);
    setResponse('');
    loadComplaints();
  };

  const statusLabel = (status) => {
    if (status === 'accepted') return 'Acceptée';
    if (status === 'rejected') return 'Refusée';
    return 'En attente';
  };

  const statusColor = (status) => {
    if (status === 'accepted') return '#15803D';
    if (status === 'rejected') return '#DC2626';
    return '#D97706';
  };

  const counts = {
    total: complaints.length,
    pending: complaints.filter(c => c.status === 'pending').length,
    accepted: complaints.filter(c => c.status === 'accepted').length,
    rejected: complaints.filter(c => c.status === 'rejected').length,
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.loadingText}>Chargement des réclamations...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView
    style={styles.safeArea}
    edges={['top', 'bottom']}
  >
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.replace('/admin/dashboard')}>
          <Text style={styles.back}>← Tableau de bord</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Gestion des réclamations</Text>
        <Text style={styles.subtitle}>
          Consultez et traitez les demandes des étudiants.
        </Text>
      </View>

      <View style={styles.stats}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{counts.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: '#D97706' }]}>
            {counts.pending}
          </Text>
          <Text style={styles.statLabel}>En attente</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: '#15803D' }]}>
            {counts.accepted}
          </Text>
          <Text style={styles.statLabel}>Acceptées</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: '#DC2626' }]}>
            {counts.rejected}
          </Text>
          <Text style={styles.statLabel}>Refusées</Text>
        </View>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Rechercher une réclamation..."
        value={search}
        onChangeText={setSearch}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.filters}>
          {[
            { value: 'all', label: 'Toutes' },
            { value: 'pending', label: 'En attente' },
            { value: 'accepted', label: 'Acceptées' },
            { value: 'rejected', label: 'Refusées' },
          ].map(item => (
            <TouchableOpacity
              key={item.value}
              style={[
                styles.filterButton,
                filter === item.value && styles.activeFilter,
              ]}
              onPress={() => setFilter(item.value)}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === item.value && styles.activeFilterText,
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Liste des réclamations</Text>
        <TouchableOpacity onPress={loadComplaints}>
          <Text style={styles.refresh}>Actualiser ↻</Text>
        </TouchableOpacity>
      </View>

      {filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>Aucune réclamation</Text>
          <Text style={styles.emptyText}>
            Aucune demande ne correspond à votre recherche.
          </Text>
        </View>
      ) : (
        filtered.map(item => (
          <TouchableOpacity
            key={item.id}
            style={[
              styles.complaintCard,
              selected?.id === item.id && styles.selectedCard,
            ]}
            onPress={() => selectComplaint(item)}
          >
            <View style={styles.cardTop}>
              <Text style={styles.subject}>{item.subject}</Text>
              <Text
                style={[
                  styles.status,
                  { color: statusColor(item.status) },
                ]}
              >
                {statusLabel(item.status)}
              </Text>
            </View>

            <Text style={styles.description} numberOfLines={2}>
              {item.description}
            </Text>

            <Text style={styles.userId}>
              Étudiant : {item.user_id}
            </Text>

            <Text style={styles.date}>
              {new Date(item.created_at).toLocaleDateString('fr-FR')}
            </Text>

            <Text style={styles.detailsLink}>Voir les détails →</Text>
          </TouchableOpacity>
        ))
      )}

      {selected && (
        <View style={styles.details}>
          <View style={styles.detailsHeader}>
            <Text style={styles.detailsTitle}>Détails de la réclamation</Text>
            <TouchableOpacity onPress={() => setSelected(null)}>
              <Text style={styles.close}>✕</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.fieldLabel}>Sujet</Text>
          <Text style={styles.detailValue}>{selected.subject}</Text>

          <Text style={styles.fieldLabel}>Description</Text>
          <Text style={styles.detailValue}>{selected.description}</Text>

          <Text style={styles.fieldLabel}>Identifiant de l'étudiant</Text>
          <Text style={styles.detailValue}>{selected.user_id}</Text>

          <Text style={styles.fieldLabel}>Date de création</Text>
          <Text style={styles.detailValue}>
            {new Date(selected.created_at).toLocaleString('fr-FR')}
          </Text>

          <Text style={styles.fieldLabel}>Statut actuel</Text>
          <Text
            style={[
              styles.detailValue,
              { color: statusColor(selected.status), fontWeight: '700' },
            ]}
          >
            {statusLabel(selected.status)}
          </Text>

          <Text style={styles.fieldLabel}>Réponse de l'administrateur</Text>
          <TextInput
            style={styles.responseInput}
            placeholder="Écrivez votre réponse à l'étudiant..."
            value={response}
            onChangeText={setResponse}
            multiline
            textAlignVertical="top"
          />

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.actionButton, styles.acceptButton]}
              disabled={saving}
              onPress={() => updateComplaint('accepted')}
            >
              <Text style={styles.actionText}>
                {saving ? 'Enregistrement...' : '✓ Accepter'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.rejectButton]}
              disabled={saving}
              onPress={() => updateComplaint('rejected')}
            >
              <Text style={styles.actionText}>
                {saving ? 'Enregistrement...' : '✕ Refuser'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
  },
  content: {
    padding: 24,
    maxWidth: 1100,
    width: '100%',
    alignSelf: 'center',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7FB',
  },
  loadingText: {
    marginTop: 12,
    color: '#64748B',
  },
  header: {
    marginBottom: 25,
  },
  back: {
    color: '#2563EB',
    fontWeight: '600',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#172554',
  },
  subtitle: {
    color: '#64748B',
    marginTop: 8,
    fontSize: 14,
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 22,
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    flexGrow: 1,
    minWidth: 130,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  statNumber: {
    fontSize: 27,
    fontWeight: '800',
    color: '#172554',
  },
  statLabel: {
    color: '#64748B',
    marginTop: 5,
    fontSize: 13,
  },
  search: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 14,
    marginBottom: 15,
  },
  filters: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  filterButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  activeFilter: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  filterText: {
    color: '#475569',
    fontWeight: '600',
  },
  activeFilterText: {
    color: '#FFFFFF',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#172554',
  },
  refresh: {
    color: '#2563EB',
    fontWeight: '600',
  },
  complaintCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  selectedCard: {
    borderColor: '#2563EB',
    borderWidth: 2,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  subject: {
    color: '#172554',
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  status: {
    fontWeight: '700',
    fontSize: 12,
  },
  description: {
    color: '#64748B',
    marginTop: 12,
    lineHeight: 21,
  },
  userId: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 12,
  },
  date: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 5,
  },
  detailsLink: {
    color: '#2563EB',
    fontWeight: '700',
    marginTop: 12,
  },
  empty: {
    backgroundColor: '#FFFFFF',
    padding: 30,
    borderRadius: 14,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#172554',
  },
  emptyText: {
    color: '#64748B',
    marginTop: 8,
    textAlign: 'center',
  },
  details: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 22,
    marginTop: 25,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  detailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  detailsTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#172554',
    flex: 1,
  },
  close: {
    fontSize: 20,
    color: '#64748B',
    paddingHorizontal: 8,
  },
  fieldLabel: {
    fontWeight: '700',
    color: '#475569',
    marginTop: 15,
    marginBottom: 7,
  },
  detailValue: {
    color: '#172554',
    lineHeight: 22,
  },
  responseInput: {
    minHeight: 120,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 13,
    color: '#172554',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 20,
  },
  actionButton: {
    flex: 1,
    minWidth: 130,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  acceptButton: {
    backgroundColor: '#15803D',
  },
  rejectButton: {
    backgroundColor: '#DC2626',
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  safeArea: {
  flex: 1,
  backgroundColor: '#F8FAFC',
},

container: {
  flex: 1,
  backgroundColor: '#F8FAFC',
},
});
