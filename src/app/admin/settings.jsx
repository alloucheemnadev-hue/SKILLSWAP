import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../services/supabase';

export default function AdminSettings() {
  const router = useRouter();
  const [email, setEmail] = useState('');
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

    setEmail(user.email || '');
    setLoading(false);
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      Alert.alert('Erreur', error.message);
      return;
    }

    router.replace('/admin/login');
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <SafeAreaView
    style={styles.safeArea}
    edges={['top', 'bottom']}
  >
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.replace('/admin/dashboard')}>
        <Text style={styles.back}>← Retour au tableau de bord</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Paramètres</Text>
      <Text style={styles.subtitle}>Gestion de votre espace administrateur</Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Compte administrateur</Text>

        <Text style={styles.label}>Adresse e-mail</Text>
        <Text style={styles.value}>{email}</Text>

        <Text style={styles.label}>Rôle</Text>
        <Text style={styles.role}>Administrateur</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Sécurité</Text>
        <Text style={styles.description}>
          Votre espace est réservé aux comptes possédant le rôle administrateur.
        </Text>

        <TouchableOpacity
          style={styles.logout}
          onPress={logout}
        >
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </TouchableOpacity>
      </View>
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
    backgroundColor: '#F5F7FB',
    padding: 25,
    width: '100%',
    maxWidth: 1000,
    alignSelf: 'center',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  back: {
    color: '#2563EB',
    fontWeight: '700',
    marginBottom: 25,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#172554',
  },
  subtitle: {
    color: '#64748B',
    marginTop: 8,
    marginBottom: 25,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 23,
    borderRadius: 15,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#172554',
    marginBottom: 20,
  },
  label: {
    color: '#64748B',
    fontSize: 13,
    marginTop: 12,
  },
  value: {
    color: '#172554',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 5,
  },
  role: {
    color: '#2563EB',
    fontWeight: '700',
    marginTop: 5,
  },
  description: {
    color: '#64748B',
    lineHeight: 22,
  },
  logout: {
    backgroundColor: '#DC2626',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 22,
  },
  logoutText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
});
