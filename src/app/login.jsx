import { Link, useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { supabase } from '../services/supabase';

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Vider les champs chaque fois que la page Login est ouverte
  useFocusEffect(
    useCallback(() => {
      setEmail('');
      setPassword('');
      setMessage('');
      setLoading(false);
    }, [])
  );

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setMessage('Remplis tous les champs.');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });

      if (error) throw error;

      if (!data.user) {
        throw new Error('Impossible de récupérer ton compte.');
      }

      const { data: profile, error: profileError } =
        await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .single();

      if (profileError || !profile) {
        await supabase.auth.signOut();
        throw new Error(
          'Profil introuvable. Contacte l’administrateur.'
        );
      }

      // Vider les champs après connexion
      setEmail('');
      setPassword('');

      if (profile.role === 'admin') {
        router.replace('/admin/login');
      } else {
        router.replace('/explore');
      }

    } catch (error) {
      setMessage(error.message || 'Erreur de connexion.');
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
      <Text style={styles.title}>Bienvenue !</Text>

      <Text style={styles.subtitle}>
        Connecte-toi pour accéder à ton espace.
      </Text>

      <TextInput
  style={styles.input}
  placeholder="Adresse e-mail"
  placeholderTextColor="#64748B"
  value={email}
  onChangeText={setEmail}
  keyboardType="email-address"
  autoCapitalize="none"
  autoCorrect={false}
  autoComplete="off"
  textContentType="none"
  underlineColorAndroid="transparent"
/>

<TextInput
  style={styles.input}
  placeholder="Mot de passe"
  placeholderTextColor="#64748B"
  value={password}
  onChangeText={setPassword}
  secureTextEntry
  autoComplete="off"
  textContentType="none"
  underlineColorAndroid="transparent"
/>

      <TouchableOpacity
        style={styles.button}
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>Se connecter</Text>
        )}
      </TouchableOpacity>

      {message !== '' && (
        <Text style={styles.message}>{message}</Text>
      )}

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Pas encore de compte ?
        </Text>

        <Link href="/register" style={styles.link}>
          S'inscrire
        </Link>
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
    fontSize: 25,
    fontWeight: 'bold',
    color: '#172554',
    textAlign: 'center',
  },

  subtitle: {
    textAlign: 'center',
    color: '#64748B',
    marginVertical: 15,
  },

  input: {
    height: 55,
    backgroundColor: '#FFFFFF',
    color: '#172554',
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    paddingHorizontal: 15,
    marginTop: 15,
  },

  button: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 12,
    marginTop: 25,
    alignItems: 'center',
  },

  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  message: {
    textAlign: 'center',
    color: '#DC2626',
    marginTop: 15,
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 25,
    gap: 5,
  },

  footerText: {
    color: '#475569',
  },

  link: {
    color: '#2563EB',
    fontWeight: 'bold',
  },
});