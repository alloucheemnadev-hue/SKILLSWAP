
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function RegisterScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const register = () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Erreur', 'Tous les champs sont obligatoires.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Erreur', 'Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    Alert.alert('Information', 'L’inscription sera reliée à Supabase dans la phase authentification.');
  };

  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Text style={styles.logo}>SkillSwap.</Text>
      <Text style={styles.heading}>Créer un compte</Text>
      <Text style={styles.subtitle}>Rejoins la communauté et partage tes connaissances.</Text>

      <Text style={styles.label}>Nom complet</Text>
      <TextInput style={styles.field} placeholder="Ton nom complet" value={name} onChangeText={setName} />

      <Text style={styles.label}>Adresse email</Text>
      <TextInput style={styles.field} placeholder="exemple@email.com" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />

      <Text style={styles.label}>Mot de passe</Text>
      <TextInput style={styles.field} placeholder="Minimum 6 caractères" secureTextEntry value={password} onChangeText={setPassword} />

      <TouchableOpacity style={styles.button} onPress={register}>
        <Text style={styles.buttonText}>Créer mon compte</Text>
      </TouchableOpacity>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Tu as déjà un compte ? </Text>
        <Text style={styles.link} onPress={() => router.push('/login' as any)}>Se connecter</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, justifyContent: 'center', padding: 25, backgroundColor: '#FFFFFF' },
  logo: { fontSize: 28, fontWeight: '900', color: '#7556D8', marginBottom: 35 },
  heading: { fontSize: 27, fontWeight: '800', color: '#252239' },
  subtitle: { color: '#898694', marginTop: 10, marginBottom: 25, lineHeight: 21 },
  label: { fontWeight: '700', marginBottom: 9, marginTop: 15, color: '#252239' },
  field: { borderWidth: 1, borderColor: '#E9E7EF', borderRadius: 12, padding: 15 },
  button: { backgroundColor: '#7556D8', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 28 },
  buttonText: { color: '#FFFFFF', fontWeight: '800' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 25 },
  footerText: { color: '#898694', fontSize: 12 },
  link: { color: '#7556D8', fontWeight: '800', fontSize: 12 },
});
