
import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { supabase } from '../services/supabase';

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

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
          password: password,
        });

      if (error) {
        throw error;
      }

      if (!data.user) {
        setMessage('Impossible de récupérer ton compte.');
        return;
      }

      // Vérifier le profil de l'utilisateur
      const { data: profile, error: profileError } =
        await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

      if (profileError) {
        setMessage(
          'Connexion réussie, mais profil introuvable : ' +
          profileError.message
        );
        return;
      }

      // Redirection vers l'espace personnel
      router.replace('/');

    } catch (error) {
      setMessage(error.message || 'Erreur de connexion.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>SkillSwap</Text>
      <Text style={styles.title}>Bienvenue !</Text>
      <Text style={styles.subtitle}>
        Connecte-toi à ton compte.
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Adresse email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <TextInput
        style={styles.input}
        placeholder="Mot de passe"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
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
        <Text>Pas encore de compte ? </Text>
        <Link href="/register" style={styles.link}>
          S'inscrire
        </Link>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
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
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 15,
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
    marginTop: 25,
  },
  link: {
    color: '#2563EB',
    fontWeight: 'bold',
  },
});
