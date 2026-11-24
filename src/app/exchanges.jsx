
import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import BottomNavigation from '../components/BottomNavigation';

const initialRequests = [
  { id: 1, user: 'Ahmed', skill: 'Python', status: 'pending' },
  { id: 2, user: 'Sarah', skill: 'UI/UX Design', status: 'accepted' },
  { id: 3, user: 'Mariem', skill: 'Anglais', status: 'completed' },
];

export default function ExchangesScreen() {
  const [requests, setRequests] = useState(initialRequests);
  const [filter, setFilter] = useState('all');

  const updateStatus = (id, status) => {
    setRequests((previous) =>
      previous.map((request) =>
        request.id === id ? { ...request, status } : request
      )
    );

    Alert.alert('Mise à jour', 'Le statut de la demande a été modifié.');
  };

  const filteredRequests = requests.filter(
    (request) => filter === 'all' || request.status === filter
  );

  const labels = {
    pending: 'En attente',
    accepted: 'Acceptée',
    rejected: 'Refusée',
    completed: 'Terminée',
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Mes échanges</Text>
        <Text style={styles.subtitle}>
          Consulte et gère tes demandes de partage.
        </Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filters}>
            {[
              ['all', 'Toutes'],
              ['pending', 'En attente'],
              ['accepted', 'Acceptées'],
              ['completed', 'Terminées'],
            ].map(([value, label]) => (
              <TouchableOpacity
                key={value}
                style={[styles.filter, filter === value && styles.activeFilter]}
                onPress={() => setFilter(value)}
              >
                <Text style={filter === value ? styles.activeText : styles.filterText}>
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {filteredRequests.map((request) => (
          <View key={request.id} style={styles.card}>
            <Text style={styles.skill}>{request.skill}</Text>
            <Text style={styles.user}>Avec {request.user}</Text>
            <Text style={styles.status}>
              Statut : {labels[request.status]}
            </Text>

            {request.status === 'pending' && (
              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.accept}
                  onPress={() => updateStatus(request.id, 'accepted')}
                >
                  <Text style={styles.buttonText}>Accepter</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.reject}
                  onPress={() => updateStatus(request.id, 'rejected')}
                >
                  <Text style={styles.buttonText}>Refuser</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        ))}

        {filteredRequests.length === 0 && (
          <Text style={styles.empty}>Aucun échange dans cette catégorie.</Text>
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
  subtitle: { color: '#64748B', marginTop: 8 },
  filters: { flexDirection: 'row', gap: 8, marginVertical: 22 },
  filter: {
    padding: 11,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  activeFilter: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  filterText: { color: '#475569' },
  activeText: { color: '#FFFFFF', fontWeight: 'bold' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  skill: { fontSize: 18, fontWeight: 'bold', color: '#172554' },
  user: { color: '#64748B', marginTop: 7 },
  status: { color: '#2563EB', marginTop: 10 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 15 },
  accept: {
    flex: 1,
    backgroundColor: '#16A34A',
    padding: 11,
    borderRadius: 8,
    alignItems: 'center',
  },
  reject: {
    flex: 1,
    backgroundColor: '#DC2626',
    padding: 11,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: { color: '#FFFFFF', fontWeight: 'bold' },
  empty: { textAlign: 'center', marginTop: 30, color: '#64748B' },
});
