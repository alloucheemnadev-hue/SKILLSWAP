
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    Alert,
    ScrollView, StyleSheet,
    Text, TextInput, TouchableOpacity,
    View
} from 'react-native';
import BottomNavigation from '../components/BottomNavigation';

export default function AddSkillScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('Débutant');
  const [description, setDescription] = useState('');

  const publish = () => {
    if (!title.trim() || !category.trim() || !description.trim()) {
      Alert.alert('Champs obligatoires', 'Complète tous les champs.');
      return;
    }
    Alert.alert('Formulaire prêt', 'La publication sera connectée à Supabase dans la prochaine étape.');
  };

  return (
    <View style={styles.page}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>Partager une compétence</Text>
        <Text style={styles.subtitle}>Partage tes connaissances gratuitement avec les autres étudiants.</Text>

        <Text style={styles.label}>Nom de la compétence *</Text>
        <TextInput
          style={styles.field}
          placeholder="Ex : Développement Python"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Catégorie *</Text>
        <TextInput
          style={styles.field}
          placeholder="Ex : Programmation"
          value={category}
          onChangeText={setCategory}
        />

        <Text style={styles.label}>Ton niveau</Text>
        <View style={styles.levels}>
          {['Débutant', 'Intermédiaire', 'Avancé'].map(item => (
            <TouchableOpacity
              key={item}
              onPress={() => setLevel(item)}
              style={[styles.level, level === item && styles.selected]}
            >
              <Text style={[styles.levelText, level === item && styles.selectedText]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Description *</Text>
        <TextInput
          style={[styles.field, styles.multiline]}
          placeholder="Décris ce que tu peux enseigner..."
          multiline
          value={description}
          onChangeText={setDescription}
        />

        <View style={styles.free}>
          <Ionicons name="gift-outline" size={21} color="#7556D8" />
          <Text style={styles.freeText}>Le partage des compétences est entièrement gratuit.</Text>
        </View>

        <TouchableOpacity style={styles.submit} onPress={publish}>
          <Text style={styles.submitText}>Publier ma compétence</Text>
        </TouchableOpacity>
      </ScrollView>
      <BottomNavigation />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FFFFFF' },
  content: { padding: 22 },
  heading: { fontSize: 25, fontWeight: '800', color: '#252239' },
  subtitle: { color: '#898694', marginTop: 8, lineHeight: 21, marginBottom: 22 },
  label: { fontWeight: '700', color: '#252239', marginBottom: 9, marginTop: 16 },
  field: { borderWidth: 1, borderColor: '#E9E7EF', borderRadius: 12, padding: 14, fontSize: 14 },
  multiline: { height: 115, textAlignVertical: 'top' },
  levels: { flexDirection: 'row', gap: 7 },
  level: { borderWidth: 1, borderColor: '#E9E7EF', borderRadius: 10, padding: 10 },
  selected: { backgroundColor: '#7556D8', borderColor: '#7556D8' },
  levelText: { fontSize: 12, color: '#555' },
  selectedText: { color: '#FFFFFF', fontWeight: '700' },
  free: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F2FC', padding: 13, borderRadius: 12, marginTop: 22, gap: 10 },
  freeText: { color: '#7556D8', flex: 1, fontSize: 12, fontWeight: '600' },
  submit: { backgroundColor: '#7556D8', padding: 16, borderRadius: 13, alignItems: 'center', marginTop: 22 },
  submitText: { color: '#FFFFFF', fontWeight: '700' },
});
