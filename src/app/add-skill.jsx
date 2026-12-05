import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BackButton from '../components/BackButton';

import BottomNavigation from '../components/BottomNavigation';
import { supabase } from '../services/supabase';

export default function AddSkillScreen() {
  
  const scrollRef = useRef(null);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [level, setLevel] = useState('Débutant');
  const [type, setType] = useState('teach');
  const [description, setDescription] = useState('');

  const [mySkills, setMySkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  // Réinitialiser le formulaire
  const resetForm = () => {
    setTitle('');
    setCategory('');
    setLevel('Débutant');
    setType('teach');
    setDescription('');
    setEditingId(null);
  };

  // Charger les compétences de l'utilisateur connecté
  const loadMySkills = async () => {
    try {
      setLoading(true);

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        setMySkills([]);
        return;
      }

      const { data, error } = await supabase
        .from('skills')
        .select(
          'id, title, category, level, type, description, created_at'
        )
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setMySkills(data || []);
    } catch (error) {
      console.log('Erreur chargement compétences:', error.message);
      setMessage('Erreur de chargement : ' + error.message);
      setSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMySkills();
  }, []);

  // Publier ou modifier une compétence
  const handleSave = async () => {
    setMessage('');
    setSuccess(false);

    if (!title.trim() || !category.trim()) {
      setMessage('Remplis le titre et la catégorie.');
      return;
    }

    try {
      setSaving(true);

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error('Utilisateur non connecté.');

      const skillData = {
        title: title.trim(),
        category: category.trim(),
        level,
        type,
        description: description.trim(),
      };

      if (editingId) {
        const { data, error } = await supabase
          .from('skills')
          .update(skillData)
          .eq('id', editingId)
          .eq('user_id', user.id)
          .select('id')
          .maybeSingle();

        if (error) throw error;

        if (!data) {
          throw new Error(
            'Aucune compétence modifiée. Vérifie les droits de modification dans Supabase.'
          );
        }

        setMessage('Compétence modifiée avec succès !');
      } else {
        const { error } = await supabase
          .from('skills')
          .insert({
            ...skillData,
            user_id: user.id,
          });

        if (error) throw error;

        setMessage('Compétence publiée avec succès !');
      }

      setSuccess(true);
      resetForm();

      await loadMySkills();

      // Remonter en haut après publication ou modification
      scrollRef.current?.scrollTo({
        y: 0,
        animated: true,
      });

    } catch (error) {
      console.log('Erreur enregistrement:', error.message);
      setMessage(error.message);
      setSuccess(false);
    } finally {
      setSaving(false);
    }
  };

  // Modifier une compétence
  const handleEdit = (skill) => {
    setEditingId(skill.id);
    setTitle(skill.title || '');
    setCategory(skill.category || '');
    setLevel(skill.level || 'Débutant');
    setType(skill.type || 'teach');
    setDescription(skill.description || '');

    setMessage('');
    setSuccess(false);
    setConfirmDeleteId(null);

    // Remonter automatiquement au formulaire
    setTimeout(() => {
      scrollRef.current?.scrollTo({
        y: 0,
        animated: true,
      });
    }, 100);
  };

  // Supprimer une compétence
  const handleDelete = async (skillId) => {
    try {
      setDeletingId(skillId);
      setMessage('');
      setSuccess(false);

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error('Utilisateur non connecté.');

      const { data, error } = await supabase
        .from('skills')
        .delete()
        .eq('id', skillId)
        .eq('user_id', user.id)
        .select('id');

      if (error) throw error;

      if (!data || data.length === 0) {
        throw new Error(
          "Supabase n'a supprimé aucune ligne. Vérifie la propriété de la compétence et les politiques RLS."
        );
      }

      setMySkills((previous) =>
        previous.filter((skill) => skill.id !== skillId)
      );

      if (editingId === skillId) {
        resetForm();
      }

      setConfirmDeleteId(null);
      setMessage('Compétence supprimée avec succès !');
      setSuccess(true);

    } catch (error) {
      console.log('Erreur suppression:', error.message);
      setMessage('Erreur de suppression : ' + error.message);
      setSuccess(false);
    } finally {
      setDeletingId(null);
    }
  };

  // Formater la date
  const formatDate = (date) => {
    if (!date) return '';

    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.content}
      >
          <BackButton />

        {/* FORMULAIRE */}
        <Text style={styles.title}>
          {editingId
            ? 'Modifier ma compétence'
            : 'Ajouter une compétence'}
        </Text>

        <Text style={styles.subtitle}>
          Partage ton savoir ou indique ce que tu souhaites apprendre.
        </Text>

        <View style={styles.formCard}>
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
              style={[
                styles.option,
                type === 'teach' && styles.selected,
              ]}
              onPress={() => setType('teach')}
            >
              <Text
                style={
                  type === 'teach'
                    ? styles.selectedText
                    : styles.optionText
                }
              >
                Je peux enseigner
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.option,
                type === 'learn' && styles.selected,
              ]}
              onPress={() => setType('learn')}
            >
              <Text
                style={
                  type === 'learn'
                    ? styles.selectedText
                    : styles.optionText
                }
              >
                Je veux apprendre
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Niveau</Text>

          <View style={styles.options}>
            {['Débutant', 'Intermédiaire', 'Avancé'].map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.level,
                  level === item && styles.selected,
                ]}
                onPress={() => setLevel(item)}
              >
                <Text
                  style={
                    level === item
                      ? styles.selectedText
                      : styles.optionText
                  }
                >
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
            <Text
              style={
                success
                  ? styles.successMessage
                  : styles.errorMessage
              }
            >
              {message}
            </Text>
          )}

          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.saveButtonText}>
                {editingId
                  ? 'Enregistrer les modifications'
                  : 'Publier la compétence'}
              </Text>
            )}
          </TouchableOpacity>

          {editingId && (
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={resetForm}
            >
              <Text style={styles.cancelText}>
                Annuler la modification
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* MES COMPÉTENCES */}
        <View style={styles.listHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Mes compétences
            </Text>

            <Text style={styles.countText}>
              {mySkills.length} compétence(s) publiée(s)
            </Text>
          </View>

          <TouchableOpacity
            onPress={loadMySkills}
            disabled={loading}
          >
            <Text style={styles.refreshText}>
              Actualiser
            </Text>
          </TouchableOpacity>
    
        </View>

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#2563EB"
            style={styles.loader}
          />
        ) : mySkills.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              Aucune compétence publiée pour le moment.
            </Text>
          </View>
        ) : (
          mySkills.map((skill) => (
            <View key={skill.id} style={styles.skillCard}>
              <View style={styles.cardTop}>
                <View style={styles.skillInfo}>
                  <Text style={styles.skillTitle}>
                    {skill.title}
                  </Text>

                  <Text style={styles.category}>
                    {skill.category}
                  </Text>
                </View>

                <View
                  style={[
                    styles.typeBadge,
                    skill.type === 'teach'
                      ? styles.teachBadge
                      : styles.learnBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.typeText,
                      skill.type === 'teach'
                        ? styles.teachText
                        : styles.learnText,
                    ]}
                  >
                    {skill.type === 'teach'
                      ? 'Enseigner'
                      : 'Apprendre'}
                  </Text>
                </View>
              </View>

              <Text style={styles.levelText}>
                Niveau : {skill.level || 'Non précisé'}
              </Text>

              {skill.description ? (
                <Text style={styles.descriptionText}>
                  {skill.description}
                </Text>
              ) : null}

              <Text style={styles.dateText}>
                Publiée le {formatDate(skill.created_at)}
              </Text>

              {/* CONFIRMATION DE SUPPRESSION */}
              {confirmDeleteId === skill.id ? (
                <View style={styles.confirmBox}>
                  <Text style={styles.confirmText}>
                    Confirmer la suppression de cette compétence ?
                  </Text>

                  <View style={styles.actions}>
                    <TouchableOpacity
                      style={styles.cancelDelete}
                      onPress={() => setConfirmDeleteId(null)}
                      disabled={deletingId === skill.id}
                    >
                      <Text style={styles.cancelDeleteText}>
                        Annuler
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.confirmDelete}
                      onPress={() => handleDelete(skill.id)}
                      disabled={deletingId === skill.id}
                    >
                      {deletingId === skill.id ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <Text style={styles.confirmDeleteText}>
                          Confirmer
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                /* BOUTONS MODIFIER ET SUPPRIMER */
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={styles.editButton}
                    onPress={() => handleEdit(skill)}
                  >
                    <Text style={styles.editText}>
                      Modifier
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => {
                      setMessage('');
                      setConfirmDeleteId(skill.id);
                    }}
                  >
                    <Text style={styles.deleteText}>
                      Supprimer
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))
        )}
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
    paddingBottom: 35,
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#172554',
  },
  subtitle: {
    color: '#64748B',
    marginTop: 7,
    marginBottom: 20,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  label: {
    fontWeight: '600',
    color: '#334155',
    marginTop: 16,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 9,
    padding: 13,
    marginTop: 8,
    color: '#172554',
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
    borderRadius: 9,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  level: {
    flex: 1,
    padding: 10,
    borderRadius: 9,
    backgroundColor: '#F8FAFC',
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
    height: 95,
    textAlignVertical: 'top',
  },
  saveButton: {
    backgroundColor: '#2563EB',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 22,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  cancelButton: {
    padding: 12,
    alignItems: 'center',
    marginTop: 5,
  },
  cancelText: {
    color: '#64748B',
    fontWeight: '600',
  },
  successMessage: {
    color: '#15803D',
    marginTop: 14,
    textAlign: 'center',
  },
  errorMessage: {
    color: '#DC2626',
    marginTop: 14,
    textAlign: 'center',
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: 'bold',
    color: '#172554',
  },
  countText: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 4,
  },
  refreshText: {
    color: '#2563EB',
    fontWeight: 'bold',
  },
  loader: {
    marginTop: 25,
  },
  emptyCard: {
    padding: 22,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  emptyText: {
    color: '#64748B',
    textAlign: 'center',
  },
  skillCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 13,
    padding: 16,
    marginBottom: 12,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  skillInfo: {
    flex: 1,
  },
  skillTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#172554',
  },
  category: {
    color: '#2563EB',
    marginTop: 4,
  },
  typeBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 7,
  },
  teachBadge: {
    backgroundColor: '#DCFCE7',
  },
  learnBadge: {
    backgroundColor: '#DBEAFE',
  },
  typeText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  teachText: {
    color: '#15803D',
  },
  learnText: {
    color: '#1D4ED8',
  },
  levelText: {
    color: '#475569',
    marginTop: 12,
    fontSize: 13,
  },
  descriptionText: {
    color: '#64748B',
    marginTop: 9,
    lineHeight: 20,
  },
  dateText: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 15,
  },
  editButton: {
    flex: 1,
    backgroundColor: '#EFF6FF',
    padding: 11,
    borderRadius: 8,
    alignItems: 'center',
  },
  editText: {
    color: '#2563EB',
    fontWeight: 'bold',
  },
  deleteButton: {
    flex: 1,
    backgroundColor: '#FEF2F2',
    padding: 11,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteText: {
    color: '#DC2626',
    fontWeight: 'bold',
  },
  confirmBox: {
    marginTop: 14,
    padding: 12,
    backgroundColor: '#FFF7ED',
    borderRadius: 9,
  },
  confirmText: {
    color: '#9A3412',
    fontWeight: '600',
  },
  cancelDelete: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 10,
    borderRadius: 7,
    alignItems: 'center',
  },
  cancelDeleteText: {
    color: '#475569',
    fontWeight: 'bold',
  },
  confirmDelete: {
    flex: 1,
    backgroundColor: '#DC2626',
    padding: 10,
    borderRadius: 7,
    alignItems: 'center',
  },
  confirmDeleteText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
