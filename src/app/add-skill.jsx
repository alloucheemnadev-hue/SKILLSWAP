
import { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import BottomNavigation from '../components/BottomNavigation';

export default function AddSkillScreen() {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('Débutant');
  const [type, setType] = useState('teach');
  const [description, setDescription] = useState('');

  const handlePublish = () => {
    if (!title.trim() || !category.trim()) {
      Alert.alert('Erreur', 'Remplis le titre et la catégorie.');
      return;
    }

    Alert.alert(
      'Formulaire prêt',
      'La publication sera enregistrée dans Supabase lors de la prochaine étape.'
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Ajouter une compétence</Text>
        <Text style={styles.subtitle}>
          Partage ton savoir ou indique ce que tu souhaites apprendre.
        </Text>

        <Text style={styles.label}>Titre de la compétence</Text>
        <TextInput
          style={styles.input}
          placeholder="Exemple : Python"
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Catégorie</Text>
        <TextInput
          style={styles.input}
          placeholder="Exemple : Programmation"
          value={category}
          onChangeText={setCategory}
        />

        <Text style={styles.label}>Type de compétence</Text>
        <View style={styles.options}>
          <TouchableOpacity
            style={[styles.option, type === 'teach' && styles.selected]}
            onPress={() => setType('teach')}
          >
            <Text style={type === 'teach' ? styles.selectedText : styles.optionText}>
              Je peux enseigner
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.option, type === 'learn' && styles.selected]}
            onPress={() => setType('learn')}
          >
            <Text style={type === 'learn' ? styles.selectedText : styles.optionText}>
              Je veux apprendre
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Niveau</Text>
        <View style={styles.options}>
          {['Débutant', 'Intermédiaire', 'Avancé'].map((item) => (
            <TouchableOpacity
              key={item}
              style={[styles.level, level === item && styles.selected]}
              onPress={() => setLevel(item)}
            >
              <Text style={level === item ? styles.selectedText : styles.optionText}>
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.description]}
          placeholder="Décris cette compétence..."
          value={description}
          onChangeText={setDescription}
          multiline
        />

        <TouchableOpacity style={styles.button} onPress={handlePublish}>
          <Text style={styles.buttonText}>Publier la compétence</Text>
        </TouchableOpacity>
      </ScrollView>

      <BottomNavigation />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  content: { padding: 20, paddingBottom: 30 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#172554' },
  subtitle: { color: '#64748B', marginTop: 8, marginBottom: 20 },
  label: { fontWeight: 'bold', color: '#172554', marginTop: 18 },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    padding: 14,
    marginTop: 9,
  },
  options: { flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap' },
  option: {
    flex: 1,
    padding: 12,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  level: {
    flex: 1,
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  selected: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  optionText: { color: '#475569', fontSize: 12 },
  selectedText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 12 },
  description: { height: 110, textAlignVertical: 'top' },
  button: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 25,
  },
  buttonText: { color: '#FFFFFF', fontWeight: 'bold' },
});
