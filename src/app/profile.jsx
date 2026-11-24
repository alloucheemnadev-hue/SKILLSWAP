
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import BottomNavigation from '../components/BottomNavigation';
import { supabase } from '../services/supabase';

export default function ProfileScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('Étudiant');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      const user = authData.user;

      if (!user) {
        setEmail('');
        setName('Visiteur');
        return;
      }

      setEmail(user.email || '');

      const { data: profile, error } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single();

      if (error) throw error;

      if (profile) {
        setName(profile.full_name || 'Étudiant');
      }
    } catch (error) {
      console.log('Erreur profil :', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      Alert.alert('Erreur', error.message);
      return;
    }

    router.replace('/login');
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Mon profil</Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {name.charAt(0).toUpperCase()}
            </Text>
          </View>

          <Text style={styles.name}>
            {loading ? 'Chargement...' : name}
          </Text>

          <Text style={styles.email}>{email || 'Non connecté'}</Text>
          <Text style={styles.member}>Membre SkillSwap</Text>
        </View>

        <Text style={styles.sectionTitle}>Mon compte</Text>

        <TouchableOpacity
          style={styles.item}
          onPress={() => Alert.alert('Profil', 'Modification du profil à venir.')}
        >
          <Text style={styles.itemText}>Modifier mon profil</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.item}
          onPress={() => router.push('/exchanges')}
        >
          <Text style={styles.itemText}>Mes échanges</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.item}
          onPress={() => router.push('/messages')}
        >
          <Text style={styles.itemText}>Mes messages</Text>
          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.logout}
          onPress={handleLogout}
        >
          <Text style={styles.logoutText}>Se déconnecter</Text>
        </TouchableOpacity>
      </ScrollView>

      <BottomNavigation />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 20, paddingBottom: 30 },
  title: { fontSize: 25, fontWeight: 'bold', color: '#172554' },
  profileCard: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 25,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  avatar: {
    width: 75,
    height: 75,
    borderRadius: 40,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 30, color: '#2563EB', fontWeight: 'bold' },
  name: { fontSize: 20, fontWeight: 'bold', color: '#172554', marginTop: 15 },
  email: { color: '#64748B', marginTop: 6 },
  member: { color: '#2563EB', marginTop: 10 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#172554',
    marginTop: 30,
    marginBottom: 12,
  },
  item: {
    backgroundColor: '#FFFFFF',
    padding: 17,
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemText: { color: '#334155' },
  arrow: { color: '#64748B', fontSize: 20 },
  logout: {
    backgroundColor: '#FEE2E2',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  logoutText: { color: '#DC2626', fontWeight: 'bold' },
});
