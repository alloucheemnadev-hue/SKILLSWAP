
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const login = () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Erreur', 'Saisis ton email et ton mot de passe.');
      return;
    }
    Alert.alert('Information', 'La connexion sera reliée à Supabase dans la phase authentification.');
  };

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.logo}>SkillSwap.</Text>
      <Text style={styles.heading}>Bon retour ! 👋</Text>
      <Text style={styles.subtitle}>Connecte-toi pour continuer à apprendre et partager.</Text>

      <Text style={styles.label}>Adresse email</Text>
      <TextInput style={styles.field} placeholder="exemple@email.com" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />

      <Text style={styles.label}>Mot de passe</Text>
      <TextInput style={styles.field} placeholder="Ton mot de passe" secureTextEntry value={password} onChangeText={setPassword} />

      <TouchableOpacity style={styles.forgot}>
        <Text style={styles.forgotText}>Mot de passe oublié ?</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={login}>
        <Text style={styles.buttonText}>Se connecter</Text>
      </TouchableOpacity>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Tu n'as pas encore de compte ? </Text>
        <Text style={styles.link} onPress={() => router.push('/register' as any)}>S'inscrire</Text>
      </View>

      <Text style={styles.back} onPress={() => router.replace('/' as any)}>Retour à l'accueil</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, justifyContent: 'center', padding: 25, backgroundColor: '#FFFFFF' },
  logo: { fontSize: 28, fontWeight: '900', color: '#7556D8', marginBottom: 45 },
  heading: { fontSize: 28, fontWeight: '800', color: '#252239' },
  subtitle: { color: '#898694', marginTop: 10, marginBottom: 30, lineHeight: 21 },
  label: { fontWeight: '700', marginBottom: 9, marginTop: 15, color: '#252239' },
  field: { borderWidth: 1, borderColor: '#E9E7EF', borderRadius: 12, padding: 15 },
  forgot: { alignSelf: 'flex-end', marginTop: 13 },
  forgotText: { color: '#7556D8', fontSize: 12, fontWeight: '600' },
  button: { backgroundColor: '#7556D8', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 28 },
  buttonText: { color: '#FFFFFF', fontWeight: '800' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 25 },
  footerText: { color: '#898694', fontSize: 12 },
  link: { color: '#7556D8', fontWeight: '800', fontSize: 12 },
  back: { textAlign: 'center', color: '#898694', marginTop: 25, fontSize: 12 },
});
