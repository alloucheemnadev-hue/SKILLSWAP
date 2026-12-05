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
import BackButton from '../components/BackButton';
import BottomNavigation from '../components/BottomNavigation';
import { supabase } from '../services/supabase';

export default function ComplaintsScreen() {
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    loadComplaints();
  }, []);

  const loadComplaints = async () => {
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      setComplaints([]);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('complaints')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      Alert.alert('Erreur', error.message);
    } else {
      setComplaints(data || []);
    }

    setLoading(false);
  };

  const sendComplaint = async () => {
    if (!subject.trim() || !description.trim()) {
      Alert.alert(
        'Champs obligatoires',
        'Veuillez saisir un sujet et une description.'
      );
      return;
    }

    setSending(true);

    const { data: { user }, error: userError } =
      await supabase.auth.getUser();

    if (userError || !user) {
      Alert.alert('Erreur', 'Veuillez vous connecter.');
      setSending(false);
      return;
    }

    const { error } = await supabase
      .from('complaints')
      .insert({
        user_id: user.id,
        subject: subject.trim(),
        description: description.trim(),
        status: 'pending',
      });

    if (error) {
      Alert.alert('Erreur', error.message);
      setSending(false);
      return;
    }

    setSubject('');
    setDescription('');
    setSending(false);

    Alert.alert('Succès', 'Votre réclamation a été envoyée.');
    loadComplaints();
  };

  const getStatus = (status) => {
    if (status === 'accepted') return 'Acceptée';
    if (status === 'rejected') return 'Rejetée';
    return 'En attente';
  };

  return (
    <SafeAreaView
    style={styles.safeArea}
    edges={['top', 'bottom']}
  >
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
            <BackButton />

        <Text style={styles.title}>Mes réclamations</Text>

        <Text style={styles.subtitle}>
          Vous pouvez envoyer une réclamation à l'administration
          de SkillSwap.
        </Text>

        <View style={styles.form}>
          <Text style={styles.formTitle}>Nouvelle réclamation</Text>

          <Text style={styles.label}>Sujet</Text>
          <TextInput
            style={styles.input}
            placeholder="Sujet de la réclamation"
            value={subject}
            onChangeText={setSubject}
          />

          <Text style={styles.label}>Description</Text>
          <TextInput
            style={styles.textarea}
            placeholder="Expliquez votre problème..."
            value={description}
            onChangeText={setDescription}
            multiline
          />

          <TouchableOpacity
            style={styles.sendButton}
            onPress={sendComplaint}
            disabled={sending}
          >
            {sending ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.sendText}>Envoyer la réclamation</Text>
            )}
          </TouchableOpacity>
        </View>

        <Text style={styles.historyTitle}>Historique de mes réclamations</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#2563EB" />
        ) : complaints.length === 0 ? (
          <Text style={styles.empty}>
            Vous n'avez pas encore envoyé de réclamation.
          </Text>
        ) : (
          complaints.map((item) => (
            <View key={item.id} style={styles.card}>
              <Text style={styles.subject}>{item.subject}</Text>

              <Text style={styles.description}>
                {item.description}
              </Text>

              <Text style={styles.status}>
                Statut : {getStatus(item.status)}
              </Text>

              {item.admin_response ? (
                <View style={styles.responseBox}>
                  <Text style={styles.responseTitle}>
                    Réponse de l'administration
                  </Text>
                  <Text style={styles.responseText}>
                    {item.admin_response}
                  </Text>
                </View>
              ) : (
                <Text style={styles.waiting}>
                  En attente d'une réponse de l'administration.
                </Text>
              )}

              <Text style={styles.date}>
                Envoyée le : {new Date(item.created_at).toLocaleDateString('fr-FR')}
              </Text>
            </View>
          ))
        )}

        <TouchableOpacity style={styles.refresh} onPress={loadComplaints}>
          <Text style={styles.refreshText}>Actualiser mes réclamations</Text>
        </TouchableOpacity>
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
    paddingBottom: 35,
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#172554',
  },
  subtitle: {
    color: '#64748B',
    marginTop: 8,
    lineHeight: 21,
  },
  form: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 14,
    marginTop: 22,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#172554',
    marginBottom: 12,
  },
  label: {
    color: '#334155',
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 7,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 13,
  },
  textarea: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 13,
    minHeight: 110,
    textAlignVertical: 'top',
  },
  sendButton: {
    backgroundColor: '#2563EB',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 18,
  },
  sendText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  historyTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#172554',
    marginTop: 28,
    marginBottom: 14,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 13,
    padding: 17,
    marginBottom: 13,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  subject: {
    color: '#172554',
    fontWeight: 'bold',
    fontSize: 17,
  },
  description: {
    color: '#475569',
    marginTop: 9,
    lineHeight: 20,
  },
  status: {
    color: '#2563EB',
    fontWeight: 'bold',
    marginTop: 13,
  },
  responseBox: {
    backgroundColor: '#F0FDF4',
    borderRadius: 9,
    padding: 12,
    marginTop: 12,
  },
  responseTitle: {
    color: '#166534',
    fontWeight: 'bold',
    marginBottom: 5,
  },
  responseText: {
    color: '#334155',
    lineHeight: 20,
  },
  waiting: {
    color: '#64748B',
    marginTop: 12,
    fontSize: 13,
  },
  date: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 12,
  },
  empty: {
    color: '#64748B',
    textAlign: 'center',
    marginTop: 20,
  },
  refresh: {
    backgroundColor: '#E2E8F0',
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  refreshText: {
    color: '#172554',
    fontWeight: 'bold',
  },
});
