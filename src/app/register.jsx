import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../services/supabase';

export default function Register() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password) {
      setMessage('Remplis tous les champs.');
      return;
    }

    if (password.length < 6) {
      setMessage('Minimum 6 caractères pour le mot de passe.');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            full_name: name.trim(),
          },
        },
      });

      if (error) throw error;

      // Cas 1 : inscription avec session immédiate
      if (data.session) {
        router.replace('/explore');
        return;
      }

      // Cas 2 : confirmation e-mail obligatoire
      setMessage(
        'Compte créé avec succès ! Vérifie ta boîte e-mail pour confirmer ton adresse, puis connecte-toi.'
      );

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
     <SafeAreaView
    style={styles.safeArea}
    edges={['top', 'bottom']}
  >
    <View style={styles.container}>

  <TouchableOpacity
    onPress={() => router.replace('/')}
    activeOpacity={0.7}
  >
    <Text style={styles.logo}>SkillSwap</Text>
  </TouchableOpacity>

  <Text style={styles.title}>Créer un compte SkillSwap</Text>
      <TextInput
  style={styles.input}
  placeholder="Nom complet"
  placeholderTextColor="#64748B"
  value={name}
  onChangeText={setName}
/>

<TextInput
  style={styles.input}
  placeholder="Adresse e-mail"
  placeholderTextColor="#64748B"
  value={email}
  onChangeText={setEmail}
  autoCapitalize="none"
  autoCorrect={false}
  keyboardType="email-address"
/>

<TextInput
  style={styles.input}
  placeholder="Mot de passe"
  placeholderTextColor="#64748B"
  value={password}
  onChangeText={setPassword}
  secureTextEntry
/>

      {message !== '' && (
        <Text style={styles.message}>{message}</Text>
      )}

      <TouchableOpacity
        style={styles.button}
        onPress={handleRegister}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>
            Créer mon compte
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push('/login')}>
        <Text style={styles.link}>
          Déjà un compte ? Se connecter
        </Text>
      </TouchableOpacity>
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
    justifyContent: 'center',
    padding: 25,
    backgroundColor: '#F8FAFC',
  },

  logo: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#2563EB',
    textAlign: 'center',
    marginBottom: 20,
  },

  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#172554',
    marginBottom: 30,
    textAlign: 'center',
  },

  input: {
    height: 55,
    backgroundColor: '#FFFFFF',
    color: '#172554',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 15,
    borderRadius: 10,
    marginBottom: 15,
  },

  button: {
    backgroundColor: '#3157D5',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  message: {
    color: '#DC2626',
    marginBottom: 12,
  },

  link: {
    textAlign: 'center',
    marginTop: 20,
    color: '#2563EB',
  },
});