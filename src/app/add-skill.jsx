
import { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import BottomNavigation from '../components/BottomNavigation';
import { supabase } from '../services/supabase';

export default function AddSkillScreen() {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('Débutant');
  const [type, setType] = useState('teach');
  const [description, setDescription] = useState('');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  const handlePublish = async () => {
    setMessage('');
    setSuccess(false);

    if (!title.trim() || !category.trim()) {
      setMessage('Remplis le titre et la catégorie.');
      return;
    }

    setLoading(true);

    try {
      // 1. Récupérer l'utilisateur connecté
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user) {
        setMessage('Connecte-toi pour publier une compétence.');
        return;
      }

      // 2. Enregistrer la compétence dans Supabase
      const { data, error } = await supabase
        .from('skills')
        .insert([
          {
            user_id: user.id,
            title: title.trim(),
            category: category.trim(),
            level: level,
            type: type,
            description: description.trim(),
          },
        ])
        .select()
        .single();

      if (error) throw error;

      // 3. Réinitialiser le formulaire
      setTitle('');
      setCategory('');
      setLevel('Débutant');
      setType('teach');
      setDescription('');

      setSuccess(true);
      setMessage('Ta compétence a été publiée avec succès !');

    } catch (error) {
      console.log('Erreur publication:', error.message);
      setMessage(error.message || 'Erreur lors de la publication.');
    } finally {
      setLoading(false);
    }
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

        {message !== '' && (
          <Text style={[styles.message, success && styles.successMessage]}>
            {message}
          </Text>
        )}

        <TouchableOpacity
          style={styles.button}
          onPress={handlePublish}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              Publier la compétence
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      <BottomNavigation />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 20,
    paddingBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#172554',
  },
  subtitle: {
    color: '#64748B',
    marginTop: 8,
    marginBottom: 20,
  },
  label: {
    fontWeight: 'bold',
    color: '#172554',
    marginTop: 18,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    padding: 14,
    marginTop: 9,
  },
  options: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    flexWrap: 'wrap',
  },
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
  selected: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  optionText: {
    color: '#475569',
    fontSize: 12,
  },
  selectedText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  description: {
    height: 110,
    textAlignVertical: 'top',
  },
  message: {
    color: '#DC2626',
    marginTop: 15,
    textAlign: 'center',
  },
  successMessage: {
    color: '#15803D',
  },
  button: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 25,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
