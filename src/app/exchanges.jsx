import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BackButton from '../components/BackButton';

import BottomNavigation from '../components/BottomNavigation';
import { supabase } from '../services/supabase';

export default function ExchangesScreen() {
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('all');
  const [currentUserId, setCurrentUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);

  const labels = {
    pending: 'En attente',
    accepted: 'Acceptée',
    rejected: 'Refusée',
  };

  const loadRequests = async () => {
    try {
      setLoading(true);

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        setRequests([]);
        setCurrentUserId(null);
        return;
      }

      setCurrentUserId(user.id);

      // 1. Récupérer les demandes de l'utilisateur connecté
      const { data: requestData, error: requestError } = await supabase
        .from('exchange_requests')
        .select(
          'id, requester_id, receiver_id, skill_id, offered_skill_id, message, status, created_at'
        )
        .or(`requester_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

      if (requestError) throw requestError;

      if (!requestData || requestData.length === 0) {
        setRequests([]);
        return;
      }

      // 2. Récupérer les identifiants des compétences
      const skillIds = [
        ...new Set(
          requestData
            .flatMap((request) => [
              request.skill_id,
              request.offered_skill_id,
            ])
            .filter(Boolean)
        ),
      ];

      // 3. Récupérer les identifiants des étudiants
      const userIds = [
        ...new Set(
          requestData.flatMap((request) => [
            request.requester_id,
            request.receiver_id,
          ])
        ),
      ];

      // 4. Charger les compétences
      let skillsData = [];

      if (skillIds.length > 0) {
        const { data, error } = await supabase
          .from('skills')
          .select('id, title, category, level')
          .in('id', skillIds);

        if (error) throw error;
        skillsData = data || [];
      }

      // 5. Charger les profils
      const { data: profilesData, error: profilesError } = await supabase
        .from('public_profiles')
        .select('id, full_name')
        .in('id', userIds);

      if (profilesError) throw profilesError;

      const skillsMap = Object.fromEntries(
        skillsData.map((skill) => [skill.id, skill])
      );

      const profilesMap = Object.fromEntries(
        (profilesData || []).map((profile) => [
          profile.id,
          profile.full_name,
        ])
      );

      // 6. Préparer les demandes
      const enrichedRequests = requestData.map((request) => ({
        ...request,

        skillTitle:
          skillsMap[request.skill_id]?.title || 'Compétence inconnue',

        category:
          skillsMap[request.skill_id]?.category || '',

        offeredSkillTitle: request.offered_skill_id
          ? skillsMap[request.offered_skill_id]?.title || 'Compétence inconnue'
          : null,

        requesterName:
          profilesMap[request.requester_id] || 'Étudiant',

        receiverName:
          profilesMap[request.receiver_id] || 'Étudiant',
      }));

      setRequests(enrichedRequests);
    } catch (error) {
      console.log('Erreur chargement demandes :', error.message);
      Alert.alert('Erreur', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  // Accepter ou refuser une demande
  const updateStatus = async (requestId, newStatus) => {
    try {
      setUpdatingId(requestId);

      const { error } = await supabase
        .from('exchange_requests')
        .update({ status: newStatus })
        .eq('id', requestId)
        .eq('receiver_id', currentUserId);

      if (error) throw error;

      Alert.alert(
        'Succès',
        newStatus === 'accepted'
          ? 'La demande a été acceptée.'
          : 'La demande a été refusée.'
      );

      await loadRequests();
    } catch (error) {
      console.log('Erreur modification demande :', error.message);
      Alert.alert('Erreur', error.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredRequests = requests.filter((request) => {
    return filter === 'all' || request.status === filter;
  });

  return (
     <SafeAreaView
    style={styles.safeArea}
    edges={['top', 'bottom']}
  >
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
            <BackButton />

        <Text style={styles.title}>Mes échanges</Text>

        <Text style={styles.subtitle}>
          Consulte et gère tes demandes d'apprentissage.
        </Text>

        {/* Filtres */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filters}>
            {[
              ['all', 'Toutes'],
              ['pending', 'En attente'],
              ['accepted', 'Acceptées'],
              ['rejected', 'Refusées'],
            ].map(([value, label]) => (
              <TouchableOpacity
                key={value}
                style={[
                  styles.filter,
                  filter === value && styles.activeFilter,
                ]}
                onPress={() => setFilter(value)}
              >
                <Text
                  style={
                    filter === value
                      ? styles.activeText
                      : styles.filterText
                  }
                >
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#2563EB"
            style={styles.loader}
          />
        ) : (
          <>
            {filteredRequests.map((request) => {
              const isIncoming =
                request.receiver_id === currentUserId;

              return (
                <View key={request.id} style={styles.card}>
                  <Text style={styles.skill}>
                    {request.skillTitle}
                  </Text>

                  {!!request.category && (
                    <Text style={styles.category}>
                      {request.category}
                    </Text>
                  )}

                  <View
                    style={[
                      styles.typeBadge,
                      request.offered_skill_id
                        ? styles.exchangeBadge
                        : styles.freeBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.typeText,
                        request.offered_skill_id
                          ? styles.exchangeText
                          : styles.freeText,
                      ]}
                    >
                      {request.offered_skill_id
                        ? 'Échange de compétences'
                        : 'Demande gratuite'}
                    </Text>
                  </View>

                  <Text style={styles.user}>
                    {isIncoming
                      ? `De : ${request.requesterName}`
                      : `À : ${request.receiverName}`}
                  </Text>

                  <Text style={styles.direction}>
                    {isIncoming
                      ? 'Tu as reçu cette demande'
                      : 'Tu as envoyé cette demande'}
                  </Text>

                  {request.offeredSkillTitle && (
                    <View style={styles.offeredBox}>
                      <Text style={styles.offeredLabel}>
                        Compétence proposée en échange :
                      </Text>
                      <Text style={styles.offeredSkill}>
                        {request.offeredSkillTitle}
                      </Text>
                    </View>
                  )}

                  {request.message ? (
                    <View style={styles.messageBox}>
                      <Text style={styles.messageLabel}>
                        Message :
                      </Text>
                      <Text style={styles.message}>
                        {request.message}
                      </Text>
                    </View>
                  ) : null}

                  <Text style={styles.status}>
                    Statut : {labels[request.status] || request.status}
                  </Text>

                  {isIncoming && request.status === 'pending' && (
                    <View style={styles.actions}>
                      <TouchableOpacity
                        style={styles.accept}
                        disabled={updatingId === request.id}
                        onPress={() =>
                          updateStatus(request.id, 'accepted')
                        }
                      >
                        <Text style={styles.buttonText}>
                          {updatingId === request.id
                            ? '...'
                            : 'Accepter'}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.reject}
                        disabled={updatingId === request.id}
                        onPress={() =>
                          updateStatus(request.id, 'rejected')
                        }
                      >
                        <Text style={styles.buttonText}>
                          {updatingId === request.id
                            ? '...'
                            : 'Refuser'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            })}

            {filteredRequests.length === 0 && (
              <Text style={styles.empty}>
                Aucune demande dans cette catégorie.
              </Text>
            )}

            <TouchableOpacity
              style={styles.refreshButton}
              onPress={loadRequests}
            >
              <Text style={styles.refreshText}>
                Actualiser les demandes
              </Text>
            </TouchableOpacity>
          </>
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
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 20,
    paddingBottom: 30,
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#172554',
  },
  subtitle: {
    color: '#64748B',
    marginTop: 8,
  },
  filters: {
    flexDirection: 'row',
    gap: 8,
    marginVertical: 22,
  },
  filter: {
    padding: 11,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  activeFilter: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  filterText: {
    color: '#475569',
  },
  activeText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  skill: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#172554',
  },
  category: {
    color: '#2563EB',
    marginTop: 5,
  },
  typeBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 12,
  },
  freeBadge: {
    backgroundColor: '#DCFCE7',
  },
  exchangeBadge: {
    backgroundColor: '#DBEAFE',
  },
  typeText: {
    fontWeight: 'bold',
    fontSize: 12,
  },
  freeText: {
    color: '#15803D',
  },
  exchangeText: {
    color: '#1D4ED8',
  },
  user: {
    color: '#64748B',
    marginTop: 12,
  },
  direction: {
    color: '#475569',
    marginTop: 7,
  },
  offeredBox: {
    backgroundColor: '#F1F5F9',
    padding: 12,
    borderRadius: 9,
    marginTop: 12,
  },
  offeredLabel: {
    color: '#64748B',
    fontSize: 12,
  },
  offeredSkill: {
    color: '#172554',
    fontWeight: 'bold',
    marginTop: 5,
  },
  messageBox: {
    marginTop: 12,
  },
  messageLabel: {
    color: '#64748B',
    fontWeight: 'bold',
    fontSize: 12,
  },
  message: {
    color: '#475569',
    marginTop: 4,
  },
  status: {
    color: '#2563EB',
    marginTop: 12,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 15,
  },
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
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  empty: {
    textAlign: 'center',
    marginTop: 30,
    color: '#64748B',
  },
  loader: {
    marginTop: 40,
  },
  refreshButton: {
    alignItems: 'center',
    padding: 12,
    marginTop: 8,
  },
  refreshText: {
    color: '#2563EB',
    fontWeight: 'bold',
  },
});
