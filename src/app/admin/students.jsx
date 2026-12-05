import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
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
import { supabase } from '../../services/supabase';

export default function AdminStudents() {
  const router = useRouter();

  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const [formVisible, setFormVisible] = useState(false);
  const [editId, setEditId] = useState(null);

  const [studentId, setStudentId] = useState('');
  const [fullName, setFullName] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    checkAdmin();
  }, []);

  const checkAdmin = async () => {
    const { data: { user }, error: userError } =
      await supabase.auth.getUser();

    if (userError || !user) {
      router.replace('/admin/login');
      return;
    }

    const { data, error } = await supabase.rpc('is_admin');

    if (error || !data) {
      router.replace('/explore');
      return;
    }

    loadStudents();
  };

  const loadStudents = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, bio, role, created_at')
      .eq('role', 'student')
      .order('created_at', { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setStudents(data || []);
      setMessage('');
    }

    setLoading(false);
  };

  const resetForm = () => {
    setFormVisible(false);
    setEditId(null);
    setStudentId('');
    setFullName('');
    setBio('');
  };

  const openAddForm = () => {
    resetForm();
    setFormVisible(true);
  };

  const openEditForm = (student) => {
    setEditId(student.id);
    setStudentId(student.id);
    setFullName(student.full_name || '');
    setBio(student.bio || '');
    setFormVisible(true);
    setMessage('');
  };

  const saveStudent = async () => {
    if (!fullName.trim()) {
      setMessage('Veuillez saisir le nom de l’étudiant.');
      return;
    }

    setSaving(true);
    setMessage('');

    if (editId) {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName.trim(),
          bio: bio.trim(),
        })
        .eq('id', editId)
        .eq('role', 'student');

      if (error) {
        setMessage(error.message);
      } else {
        setMessage('Étudiant modifié avec succès.');
        resetForm();
        await loadStudents();
      }
    } else {
      if (!studentId.trim()) {
        setMessage('Veuillez saisir l’UUID du compte existant.');
        setSaving(false);
        return;
      }

      const { error } = await supabase
        .from('profiles')
        .insert({
          id: studentId.trim(),
          full_name: fullName.trim(),
          bio: bio.trim(),
          role: 'student',
        });

      if (error) {
        setMessage(error.message);
      } else {
        setMessage('Profil étudiant ajouté avec succès.');
        resetForm();
        await loadStudents();
      }
    }

    setSaving(false);
  };

  const deleteStudent = async (id) => {
    setMessage('');

    const { error } = await supabase
      .from('profiles')
      .delete()
      .eq('id', id)
      .eq('role', 'student');

    if (error) {
      setMessage(error.message);
    } else {
      setStudents(current =>
        current.filter(student => student.id !== id)
      );
      setMessage('Profil étudiant supprimé.');
    }
  };

  const filteredStudents = students.filter(student => {
    const term = search.toLowerCase();

    return (
      (student.full_name || '').toLowerCase().includes(term) ||
      (student.bio || '').toLowerCase().includes(term) ||
      student.id.toLowerCase().includes(term)
    );
  });

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.muted}>Chargement des étudiants...</Text>
      </View>
    );
  }

  return (
     <SafeAreaView
    style={styles.safeArea}
    edges={['top', 'bottom']}
  >
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <TouchableOpacity
        onPress={() => router.replace('/admin/dashboard')}
      >
        <Text style={styles.back}>← Tableau de bord</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Gestion des étudiants</Text>
      <Text style={styles.subtitle}>
        Gérez les profils des membres de SkillSwap.
      </Text>

      <View style={styles.statCard}>
        <Text style={styles.statNumber}>{students.length}</Text>
        <Text style={styles.muted}>Étudiants inscrits</Text>
      </View>

      <TouchableOpacity
        style={styles.addButton}
        onPress={openAddForm}
      >
        <Text style={styles.buttonText}>+ Ajouter un étudiant</Text>
      </TouchableOpacity>

      {formVisible && (
        <View style={styles.form}>
          <Text style={styles.formTitle}>
            {editId ? 'Modifier un étudiant' : 'Ajouter un étudiant'}
          </Text>

          {!editId && (
            <>
              <Text style={styles.label}>UUID du compte existant</Text>
              <TextInput
                style={styles.input}
                placeholder="UUID Supabase Authentication"
                value={studentId}
                onChangeText={setStudentId}
                autoCapitalize="none"
              />
            </>
          )}

          <Text style={styles.label}>Nom complet</Text>
          <TextInput
            style={styles.input}
            placeholder="Nom de l'étudiant"
            value={fullName}
            onChangeText={setFullName}
          />

          <Text style={styles.label}>Biographie</Text>
          <TextInput
            style={[styles.input, styles.bioInput]}
            placeholder="Présentation de l'étudiant"
            value={bio}
            onChangeText={setBio}
            multiline
          />

          <TouchableOpacity
            style={styles.saveButton}
            onPress={saveStudent}
            disabled={saving}
          >
            <Text style={styles.buttonText}>
              {saving ? 'Enregistrement...' : 'Enregistrer'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.cancelButton}
            onPress={resetForm}
          >
            <Text style={styles.cancelText}>Annuler</Text>
          </TouchableOpacity>
        </View>
      )}

      {!!message && (
        <Text style={styles.message}>{message}</Text>
      )}

      <TextInput
        style={styles.search}
        placeholder="Rechercher par nom, bio ou identifiant..."
        value={search}
        onChangeText={setSearch}
      />

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Liste des étudiants</Text>
        <TouchableOpacity onPress={loadStudents}>
          <Text style={styles.refresh}>Actualiser ↻</Text>
        </TouchableOpacity>
      </View>

      {filteredStudents.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.cardTitle}>Aucun étudiant trouvé</Text>
          <Text style={styles.muted}>
            Essayez une autre recherche.
          </Text>
        </View>
      ) : (
        filteredStudents.map(student => (
          <View key={student.id} style={styles.card}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {(student.full_name || 'E').charAt(0).toUpperCase()}
              </Text>
            </View>

            <View style={styles.studentInfo}>
              <Text style={styles.cardTitle}>
                {student.full_name || 'Nom non renseigné'}
              </Text>

              <Text style={styles.bio}>
                {student.bio || 'Aucune présentation disponible.'}
              </Text>

              <Text style={styles.date}>
                Inscription : {student.created_at
                  ? new Date(student.created_at).toLocaleDateString('fr-FR')
                  : 'Non disponible'}
              </Text>

              <Text style={styles.idText}>
                ID : {student.id}
              </Text>

              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => openEditForm(student)}
                >
                  <Text style={styles.buttonText}>Modifier</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => deleteStudent(student.id)}
                >
                  <Text style={styles.buttonText}>Supprimer</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text style={styles.role}>Étudiant</Text>
          </View>
        ))
      )}
    </ScrollView>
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
    backgroundColor: '#F5F7FB',
  },
  content: {
    padding: 24,
    maxWidth: 1100,
    width: '100%',
    alignSelf: 'center',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  back: {
    color: '#2563EB',
    fontWeight: '700',
    marginBottom: 22,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#172554',
  },
  subtitle: {
    color: '#64748B',
    marginTop: 7,
    marginBottom: 22,
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 20,
  },
  statNumber: {
    fontSize: 30,
    fontWeight: '800',
    color: '#2563EB',
  },
  muted: {
    color: '#64748B',
    marginTop: 6,
  },
  addButton: {
    backgroundColor: '#2563EB',
    padding: 15,
    borderRadius: 11,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  form: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 14,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  formTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#172554',
    marginBottom: 15,
  },
  label: {
    color: '#334155',
    fontWeight: '700',
    marginBottom: 7,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    padding: 13,
    marginBottom: 14,
  },
  bioInput: {
    minHeight: 90,
    textAlignVertical: 'top',
  },
  saveButton: {
    backgroundColor: '#2563EB',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelButton: {
    padding: 13,
    alignItems: 'center',
  },
  cancelText: {
    color: '#64748B',
    fontWeight: '700',
  },
  message: {
    color: '#B45309',
    backgroundColor: '#FEF3C7',
    padding: 12,
    borderRadius: 9,
    marginBottom: 15,
  },
  search: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 11,
    padding: 14,
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#172554',
  },
  refresh: {
    color: '#2563EB',
    fontWeight: '700',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 13,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#1D4ED8',
    fontSize: 19,
    fontWeight: '800',
  },
  studentInfo: {
    flex: 1,
  },
  cardTitle: {
    color: '#172554',
    fontSize: 16,
    fontWeight: '800',
  },
  bio: {
    color: '#64748B',
    marginTop: 7,
    lineHeight: 20,
  },
  date: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 10,
  },
  idText: {
    color: '#94A3B8',
    fontSize: 10,
    marginTop: 6,
  },
  role: {
    color: '#2563EB',
    backgroundColor: '#EFF6FF',
    padding: 7,
    borderRadius: 7,
    fontSize: 11,
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  editButton: {
    backgroundColor: '#2563EB',
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: 8,
  },
  deleteButton: {
    backgroundColor: '#DC2626',
    paddingVertical: 9,
    paddingHorizontal: 13,
    borderRadius: 8,
  },
  empty: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 25,
    alignItems: 'center',
  },
});
