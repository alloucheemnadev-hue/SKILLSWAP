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

import BottomNavigation from '../components/BottomNavigation';
import { supabase } from '../services/supabase';

export default function ProfileScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [name, setName] = useState('Étudiant');
  const [bio, setBio] = useState('');
  const [userId, setUserId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);

      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      const user = authData.user;

      if (!user) {
        router.replace('/login');
        return;
      }

      setUserId(user.id);
      setEmail(user.email || '');

      const { data: profile, error } = await supabase
        .from('profiles')
        .select('full_name, bio')
        .eq('id', user.id)
        .single();

      if (error) throw error;

      setName(profile.full_name || '');
      setBio(profile.bio || '');
    } catch (error) {
      Alert.alert('Erreur', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Attention', 'Le nom est obligatoire.');
      return;
    }

    try {
      setSaving(true);

      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: name.trim(),
          bio: bio.trim(),
        })
        .eq('id', userId);

      if (error) throw error;

      setName(name.trim());
      setBio(bio.trim());
      setEditing(false);

      Alert.alert('Succès', 'Ton profil a été modifié.');
    } catch (error) {
      Alert.alert('Erreur', error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    loadProfile();
    setEditing(false);
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      Alert.alert('Erreur', error.message);
      return;
    }

    router.replace('/login');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.loadingText}>Chargement du profil...</Text>
      </View>
    );
  }

  return (
     <SafeAreaView
    style={styles.safeArea}
    edges={['top', 'bottom']}
  >
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Mon profil</Text>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {name ? name.charAt(0).toUpperCase() : 'É'}
            </Text>
          </View>

          <Text style={styles.name}>{name || 'Étudiant'}</Text>
          <Text style={styles.email}>{email}</Text>
          <Text style={styles.member}>Membre SkillSwap</Text>
        </View>

        <Text style={styles.sectionTitle}>Mes informations</Text>

        {editing ? (
          <View style={styles.editCard}>
            <Text style={styles.inputLabel}>Nom complet</Text>

            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Ton nom complet"
            />

            <Text style={styles.inputLabel}>Biographie</Text>

            <TextInput
              style={[styles.input, styles.bioInput]}
              value={bio}
              onChangeText={setBio}
              placeholder="Présente-toi en quelques mots..."
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />

            <Text style={styles.inputLabel}>Adresse e-mail</Text>

            <TextInput
              style={[styles.input, styles.disabledInput]}
              value={email}
              editable={false}
            />

            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSave}
              disabled={saving}
            >
              <Text style={styles.saveText}>
                {saving ? 'Enregistrement...' : 'Enregistrer'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleCancel}
              disabled={saving}
            >
              <Text style={styles.cancelText}>Annuler</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.infoCard}>
              <Text style={styles.infoLabel}>Nom complet</Text>
              <Text style={styles.infoValue}>{name || 'Non renseigné'}</Text>

              <Text style={styles.infoLabel}>Biographie</Text>
              <Text style={styles.infoValue}>
                {bio || 'Aucune biographie pour le moment.'}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.item}
              onPress={() => setEditing(true)}
            >
              <Text style={styles.itemText}>Modifier mon profil</Text>
              <Text style={styles.arrow}>›</Text>
            </TouchableOpacity>
          </>
        )}

        <Text style={styles.sectionTitle}>Mon compte</Text>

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
  style={styles.item}
  onPress={() => router.push('/complaints')}
>
  <Text style={styles.itemText}>Mes réclamations</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  loadingText: {
    color: '#64748B',
    marginTop: 12,
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#172554',
  },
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
  avatarText: {
    fontSize: 30,
    color: '#2563EB',
    fontWeight: 'bold',
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#172554',
    marginTop: 15,
  },
  email: {
    color: '#64748B',
    marginTop: 6,
  },
  member: {
    color: '#2563EB',
    marginTop: 10,
  },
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
  itemText: {
    color: '#334155',
  },
  arrow: {
    color: '#64748B',
    fontSize: 20,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  infoLabel: {
    color: '#64748B',
    fontSize: 13,
    marginBottom: 5,
  },
  infoValue: {
    color: '#172554',
    marginBottom: 18,
    fontSize: 15,
  },
  editCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  inputLabel: {
    color: '#334155',
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 9,
    padding: 13,
    color: '#172554',
  },
  bioInput: {
    minHeight: 100,
  },
  disabledInput: {
    color: '#94A3B8',
  },
  saveButton: {
    backgroundColor: '#2563EB',
    padding: 14,
    borderRadius: 9,
    alignItems: 'center',
    marginTop: 20,
  },
  saveText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  cancelButton: {
    padding: 13,
    alignItems: 'center',
    marginTop: 5,
  },
  cancelText: {
    color: '#64748B',
    fontWeight: '600',
  },
  logout: {
    backgroundColor: '#FEE2E2',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
  },
  logoutText: {
    color: '#DC2626',
    fontWeight: 'bold',
  },
});
