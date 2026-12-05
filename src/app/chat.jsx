import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { supabase } from '../services/supabase';

export default function ChatScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const conversationId = Array.isArray(params.conversationId)
    ? params.conversationId[0]
    : params.conversationId;

  const otherName = Array.isArray(params.otherName)
    ? params.otherName[0]
    : params.otherName;

  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!conversationId) {
      setLoading(false);
      Alert.alert('Erreur', 'Conversation introuvable.');
      return;
    }

    initializeChat();
  }, [conversationId]);

  const initializeChat = async () => {
    try {
      setLoading(true);

      const {
        data: { user },
        error,
      } = await supabase.auth.getUser();

      if (error) throw error;

      if (!user) {
        Alert.alert('Connexion nécessaire', 'Connecte-toi pour accéder aux messages.');
        router.replace('/login');
        return;
      }

      setUserId(user.id);
      await loadMessages();
    } catch (error) {
      console.log('Erreur initialisation chat :', error.message);
      Alert.alert('Erreur', error.message);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async () => {
    const { data, error } = await supabase
      .from('messages')
      .select('id, conversation_id, sender_id, content, created_at')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) throw error;

    setMessages(data || []);
  };

  useEffect(() => {
    if (!conversationId) return;

    const channel = supabase
      .channel(`chat-${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          setMessages((current) => {
            if (current.some((item) => item.id === payload.new.id)) {
              return current;
            }

            return [...current, payload.new];
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId]);

  const sendMessage = async () => {
    const content = message.trim();

    if (!content || !userId || sending) return;

    try {
      setSending(true);

      const { data, error } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          sender_id: userId,
          content,
        })
        .select()
        .single();

      if (error) throw error;

      setMessages((current) => {
        if (current.some((item) => item.id === data.id)) {
          return current;
        }

        return [...current, data];
      });

      setMessage('');
    } catch (error) {
      console.log('Erreur envoi message :', error.message);
      Alert.alert('Erreur', 'Impossible d’envoyer le message : ' + error.message);
    } finally {
      setSending(false);
    }
  };

  const renderMessage = ({ item }) => {
    const isMine = item.sender_id === userId;

    return (
      <View
        style={[
          styles.messageBubble,
          isMine ? styles.myMessage : styles.otherMessage,
        ]}
      >
        <Text style={isMine ? styles.myText : styles.otherText}>
          {item.content}
        </Text>

        <Text style={styles.time}>
          {new Date(item.created_at).toLocaleTimeString('fr-FR', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <SafeAreaView
    style={styles.safeArea}
    edges={['top', 'bottom']}
  >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>‹ Retour</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>
          {otherName || 'Conversation'}
        </Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#2563EB" style={styles.loader} />
      ) : (
        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messageList}
          ListEmptyComponent={
            <Text style={styles.empty}>
              Aucun message. Commence la conversation !
            </Text>
          }
        />
      )}

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Écrire un message..."
          value={message}
          onChangeText={setMessage}
          multiline
        />

        <TouchableOpacity
          style={[styles.sendButton, sending && styles.disabledButton]}
          onPress={sendMessage}
          disabled={sending || loading}
        >
          <Text style={styles.sendText}>
            {sending ? '...' : 'Envoyer'}
          </Text>
        </TouchableOpacity>
      </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderColor: '#E2E8F0',
  },
  back: { color: '#2563EB', fontSize: 15 },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#172554',
    marginLeft: 20,
  },
  loader: { marginTop: 40 },
  messageList: {
    padding: 15,
    flexGrow: 1,
    justifyContent: 'flex-end',
  },
  messageBubble: {
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
    maxWidth: '80%',
  },
  myMessage: { alignSelf: 'flex-end', backgroundColor: '#2563EB' },
  otherMessage: { alignSelf: 'flex-start', backgroundColor: '#E2E8F0' },
  myText: { color: '#FFFFFF', fontSize: 15 },
  otherText: { color: '#172554', fontSize: 15 },
  time: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 5,
    textAlign: 'right',
  },
  empty: { textAlign: 'center', color: '#64748B', marginBottom: 20 },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderColor: '#E2E8F0',
  },
  input: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: '#2563EB',
    padding: 13,
    borderRadius: 20,
    marginLeft: 8,
  },
  disabledButton: { opacity: 0.6 },
  sendText: { color: '#FFFFFF', fontWeight: 'bold' },
});
