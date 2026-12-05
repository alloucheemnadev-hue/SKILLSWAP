import { useRouter } from 'expo-router';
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

export default function MessagesScreen() {
  const router = useRouter();

  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      setLoading(true);

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user) {
        setConversations([]);
        return;
      }

      const { data: conversationData, error: conversationError } =
        await supabase
          .from('conversations')
          .select('id, request_id, user1_id, user2_id, created_at')
          .order('created_at', { ascending: false });

      if (conversationError) throw conversationError;

      if (!conversationData || conversationData.length === 0) {
        setConversations([]);
        return;
      }

      const otherUserIds = [
        ...new Set(
          conversationData
            .map((conversation) =>
              conversation.user1_id === user.id
                ? conversation.user2_id
                : conversation.user1_id
            )
            .filter(Boolean)
        ),
      ];

      const { data: profiles, error: profilesError } = await supabase
        .from('public_profiles')
        .select('id, full_name')
        .in('id', otherUserIds);

      if (profilesError) throw profilesError;

      const conversationIds = conversationData.map((item) => item.id);

      const { data: messages, error: messagesError } = await supabase
        .from('messages')
        .select('conversation_id, sender_id, content, created_at')
        .in('conversation_id', conversationIds)
        .order('created_at', { ascending: false });

      if (messagesError) throw messagesError;

      const formattedConversations = conversationData.map((conversation) => {
        const otherUserId =
          conversation.user1_id === user.id
            ? conversation.user2_id
            : conversation.user1_id;

        const profile = profiles?.find((item) => item.id === otherUserId);

        const lastMessage = messages?.find(
          (item) => item.conversation_id === conversation.id
        );

        return {
          id: conversation.id,
          name: profile?.full_name || 'Étudiant',
          message: lastMessage?.content || 'Commencez votre conversation',
          time: lastMessage
            ? new Date(lastMessage.created_at).toLocaleDateString('fr-FR')
            : '',
        };
      });

      setConversations(formattedConversations);
    } catch (error) {
      console.log('Erreur messages :', error.message);
      Alert.alert('Erreur', 'Impossible de charger les conversations.');
    } finally {
      setLoading(false);
    }
  };

  const openConversation = (conversation) => {
    router.push({
      pathname: '/chat',
      params: {
        conversationId: conversation.id,
        otherName: conversation.name,
      },
    });
  };

  return (
     <SafeAreaView
    style={styles.safeArea}
    edges={['top', 'bottom']}
  >
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
            <BackButton />

        <Text style={styles.title}>Messages</Text>
        <Text style={styles.subtitle}>
          Discute avec les autres étudiants.
        </Text>

        {loading ? (
          <ActivityIndicator size="large" color="#2563EB" />
        ) : conversations.length === 0 ? (
          <Text style={styles.empty}>
            Aucune conversation pour le moment.
          </Text>
        ) : (
          conversations.map((conversation) => (
            <TouchableOpacity
              key={conversation.id}
              style={styles.card}
              onPress={() => openConversation(conversation)}
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {conversation.name.charAt(0).toUpperCase()}
                </Text>
              </View>

              <View style={styles.details}>
                <Text style={styles.name}>{conversation.name}</Text>
                <Text style={styles.message} numberOfLines={1}>
                  {conversation.message}
                </Text>
              </View>

              <Text style={styles.time}>{conversation.time}</Text>
            </TouchableOpacity>
          ))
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

  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 20, paddingBottom: 30 },
  title: { fontSize: 25, fontWeight: 'bold', color: '#172554' },
  subtitle: { color: '#64748B', marginTop: 8, marginBottom: 20 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 25,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { color: '#2563EB', fontSize: 19, fontWeight: 'bold' },
  details: { flex: 1, marginLeft: 12 },
  name: { fontWeight: 'bold', color: '#172554' },
  message: { color: '#64748B', marginTop: 5, fontSize: 12 },
  time: { fontSize: 11, color: '#94A3B8' },
  empty: { textAlign: 'center', color: '#64748B', marginTop: 40 },
});
