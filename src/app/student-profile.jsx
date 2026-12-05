import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import BottomNavigation from '../components/BottomNavigation';
import { supabase } from '../services/supabase';

export default function StudentProfileScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const userId = Array.isArray(params.userId)
    ? params.userId[0]
    : params.userId;

  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userIdConnected, setUserIdConnected] = useState(null);
  const [sendingSkillId, setSendingSkillId] = useState(null);

  const [message, setMessage] = useState('');
  const [showMessageBox, setShowMessageBox] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    loadProfile();
  }, [userId]);

  const loadProfile = async () => {
    try {
      setLoading(true);

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      setUserIdConnected(user?.id || null);

      const { data: profileData, error: profileError } = await supabase
        .from('public_profiles')
        .select('id, full_name')
        .eq('id', userId)
        .single();

      if (profileError) throw profileError;

      setProfile(profileData);

      const { data: skillsData, error: skillsError } = await supabase
        .from('skills')
        .select('id, title, category, level, description')
        .eq('user_id', userId)
        .eq('type', 'teach');

      if (skillsError) throw skillsError;

      setSkills(skillsData || []);
    } catch (error) {
      console.log('Erreur profil étudiant :', error.message);
      Alert.alert('Erreur', 'Impossible de charger ce profil.');
    } finally {
      setLoading(false);
    }
  };

  // Demander gratuitement une compétence
  const requestFreeSkill = async (skill) => {
    if (!userIdConnected) {
      Alert.alert('Connexion nécessaire', 'Connecte-toi pour envoyer une demande.');
      return;
    }

    if (userIdConnected === userId) {
      Alert.alert('Information', 'Tu ne peux pas demander ta propre compétence.');
      return;
    }

    try {
      setSendingSkillId(skill.id);

      const { error } = await supabase
        .from('exchange_requests')
        .insert({
          requester_id: userIdConnected,
          receiver_id: userId,
          skill_id: skill.id,
          offered_skill_id: null,
          message: 'Bonjour ! Je souhaite apprendre cette compétence gratuitement.',
          status: 'pending',
        });

      if (error) throw error;

      Alert.alert(
        'Demande envoyée',
        `Ta demande pour apprendre ${skill.title} a été envoyée.`
      );
    } catch (error) {
      console.log('Erreur demande :', error.message);
      Alert.alert('Erreur', error.message);
    } finally {
      setSendingSkillId(null);
    }
  };

  // Ouvrir ou créer une conversation directe
  const openDirectMessage = async () => {
    if (!userIdConnected) {
      Alert.alert('Connexion nécessaire', 'Connecte-toi pour envoyer un message.');
      return;
    }

    if (userIdConnected === userId) {
      Alert.alert('Information', 'Tu ne peux pas tenvoyer un message.');
      return;
    }

    try {
      setSendingMessage(true);

      // Chercher une conversation déjà existante
      const { data: firstConversation, error: firstError } = await supabase
        .from('conversations')
        .select('id')
        .eq('user1_id', userIdConnected)
        .eq('user2_id', userId)
        .is('request_id', null)
        .limit(1)
        .maybeSingle();

      if (firstError) throw firstError;

      let conversation = firstConversation;

      if (!conversation) {
        const { data: secondConversation, error: secondError } = await supabase
          .from('conversations')
          .select('id')
          .eq('user1_id', userId)
          .eq('user2_id', userIdConnected)
          .is('request_id', null)
          .limit(1)
          .maybeSingle();

        if (secondError) throw secondError;

        conversation = secondConversation;
      }

      // Créer une conversation si elle n'existe pas
      if (!conversation) {
        const { data: newConversation, error: createError } = await supabase
          .from('conversations')
          .insert({
            user1_id: userIdConnected,
            user2_id: userId,
            request_id: null,
          })
          .select('id')
          .single();

        if (createError) throw createError;

        conversation = newConversation;
      }

      router.push({
        pathname: '/chat',
        params: {
          conversationId: conversation.id,
          otherName: profile?.full_name || 'Étudiant',
        },
      });
    } catch (error) {
      console.log('Erreur conversation :', error.message);
      Alert.alert('Erreur', 'Impossible de démarrer la conversation.');
    } finally {
      setSendingMessage(false);
    }
  };

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/explore');
    }
  };

  return (
    <SafeAreaView
    style={styles.safeArea}
    edges={['top', 'bottom']}
  >
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={goBack}>
          <Text style={styles.back}>‹ Retour</Text>
        </TouchableOpacity>

        {loading ? (
          <ActivityIndicator size="large" color="#2563EB" style={styles.loader} />
        ) : !userId ? (
          <Text style={styles.empty}>Identifiant de l'étudiant introuvable.</Text>
        ) : profile ? (
          <>
            <View style={styles.profileCard}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {(profile.full_name || 'E').charAt(0).toUpperCase()}
                </Text>
              </View>

              <Text style={styles.name}>{profile.full_name || 'Étudiant'}</Text>
              <Text style={styles.subtitle}>Étudiant SkillSwap</Text>

              {userIdConnected !== userId && (
                <TouchableOpacity
                  style={styles.messageButton}
                  onPress={openDirectMessage}
                  disabled={sendingMessage}
                >
                  <Text style={styles.messageButtonText}>
                    {sendingMessage ? 'Ouverture...' : 'Envoyer un message'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            <Text style={styles.sectionTitle}>Compétences proposées</Text>

            {skills.length === 0 ? (
              <Text style={styles.empty}>
                Aucune compétence proposée pour le moment.
              </Text>
            ) : (
              skills.map((skill) => (
                <View key={skill.id} style={styles.skillCard}>
                  <Text style={styles.skillTitle}>{skill.title}</Text>
                  <Text style={styles.category}>{skill.category}</Text>
                  <Text style={styles.info}>Niveau : {skill.level}</Text>

                  {skill.description ? (
                    <Text style={styles.description}>{skill.description}</Text>
                  ) : null}

                  <Text style={styles.freeLabel}>Apprentissage gratuit</Text>

                  {userIdConnected !== userId && (
                    <TouchableOpacity
                      style={styles.requestButton}
                      onPress={() => requestFreeSkill(skill)}
                      disabled={sendingSkillId === skill.id}
                    >
                      <Text style={styles.requestButtonText}>
                        {sendingSkillId === skill.id
                          ? 'Envoi...'
                          : 'Demander à apprendre gratuitement'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))
            )}
          </>
        ) : (
          <Text style={styles.empty}>Profil introuvable.</Text>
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
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 20, paddingBottom: 30 },
  back: { color: '#2563EB', fontSize: 16, marginBottom: 20 },
  loader: { marginTop: 50 },
  profileCard: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 15,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 25,
  },
  avatar: {
    width: 75,
    height: 75,
    borderRadius: 40,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontSize: 30, fontWeight: 'bold', color: '#2563EB' },
  name: { fontSize: 22, fontWeight: 'bold', color: '#172554', marginTop: 15 },
  subtitle: { color: '#64748B', marginTop: 5 },
  messageButton: {
    backgroundColor: '#2563EB',
    padding: 12,
    borderRadius: 10,
    marginTop: 18,
    width: '100%',
    alignItems: 'center',
  },
  messageButtonText: { color: '#FFFFFF', fontWeight: 'bold' },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#172554',
    marginBottom: 15,
  },
  skillCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },
  skillTitle: { fontSize: 17, fontWeight: 'bold', color: '#172554' },
  category: { color: '#2563EB', marginTop: 5 },
  info: { color: '#64748B', marginTop: 7 },
  description: { color: '#475569', marginTop: 8 },
  freeLabel: {
    color: '#15803D',
    fontWeight: '600',
    marginTop: 12,
  },
  requestButton: {
    backgroundColor: '#16A34A',
    padding: 12,
    borderRadius: 10,
    marginTop: 12,
    alignItems: 'center',
  },
  requestButtonText: { color: '#FFFFFF', fontWeight: 'bold', textAlign: 'center' },
  empty: { color: '#64748B', textAlign: 'center', marginTop: 20 },
});
