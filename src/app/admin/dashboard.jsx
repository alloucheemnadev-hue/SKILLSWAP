import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { supabase } from '../../services/supabase';

// =====================================
// FONCTIONS POUR LES STATISTIQUES
// =====================================

const buildMonthlyStats = (students) => {
  const months = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date();

    date.setDate(1);
    date.setMonth(date.getMonth() - i);

    months.push({
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: date.toLocaleDateString('fr-FR', {
        month: 'short',
      }),
      count: 0,
    });
  }

  students.forEach((student) => {
    if (!student.created_at) return;

    const date = new Date(student.created_at);

    const key = `${date.getFullYear()}-${date.getMonth()}`;

    const month = months.find((item) => item.key === key);

    if (month) {
      month.count++;
    }
  });

  return months;
};

const buildCategoryStats = (skills) => {
  const categories = {};

  skills.forEach((skill) => {
    const category = skill.category || 'Autre';

    categories[category] = (categories[category] || 0) + 1;
  });

  return Object.entries(categories)
    .map(([name, count]) => ({
      name,
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
};

// =====================================
// DASHBOARD ADMINISTRATEUR
// =====================================

export default function AdminDashboard() {
  const router = useRouter();

  const [stats, setStats] = useState(null);

  const [recentComplaints, setRecentComplaints] = useState([]);

  const [monthlyStudents, setMonthlyStudents] = useState([]);

  const [topCategories, setTopCategories] = useState([]);

  const [loading, setLoading] = useState(true);

  const [refreshing, setRefreshing] = useState(false);

  // =====================================
  // CHARGEMENT DES DONNEES
  // =====================================

  const loadDashboard = useCallback(async () => {
    try {
      // Vérification de la session
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError) throw authError;

      if (!authData.user) {
        router.replace('/admin/login');
        return;
      }

      // Vérification du rôle administrateur
      const { data: isAdmin, error: roleError } =
        await supabase.rpc('is_admin');

      if (roleError) throw roleError;

      if (!isAdmin) {
        router.replace('/explore');
        return;
      }

      // Statistiques générales
      const { data: statsData, error: statsError } =
        await supabase.rpc('admin_dashboard_stats');

      if (statsError) throw statsError;

      const currentStats = statsData?.[0] || null;

      setStats(currentStats);

      // Récupération des étudiants
      const { data: studentsData, error: studentsError } =
        await supabase
          .from('profiles')
          .select('created_at')
          .eq('role', 'student');

      if (studentsError) throw studentsError;

      // Récupération des compétences
      const { data: skillsData, error: skillsError } =
        await supabase
          .from('skills')
          .select('category');

      if (skillsError) throw skillsError;

      // Calcul des statistiques
      setMonthlyStudents(
        buildMonthlyStats(studentsData || [])
      );

      setTopCategories(
        buildCategoryStats(skillsData || [])
      );

      // Dernières réclamations
      const { data: complaints, error: complaintsError } =
        await supabase
          .from('complaints')
          .select('id, subject, status, created_at')
          .order('created_at', { ascending: false })
          .limit(5);

      if (complaintsError) throw complaintsError;

      setRecentComplaints(complaints || []);

    } catch (error) {
      Alert.alert(
        'Erreur',
        error.message || 'Impossible de charger le dashboard.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // =====================================
  // DECONNEXION
  // =====================================

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      Alert.alert('Erreur', error.message);
      return;
    }

    router.replace('/admin/login');
  };

  // =====================================
  // ACTUALISATION
  // =====================================

  const refresh = () => {
    setRefreshing(true);
    loadDashboard();
  };

  // =====================================
  // FORMATAGE
  // =====================================

  const formatDate = (date) => {
    if (!date) return 'Date inconnue';

    return new Date(date).toLocaleDateString('fr-FR');
  };

  const getStatusLabel = (status) => {
    if (status === 'pending') return 'En attente';

    if (status === 'accepted') return 'Acceptée';

    if (status === 'rejected') return 'Refusée';

    return status || 'Inconnu';
  };

  // =====================================
  // COMPOSANT STATISTIQUE
  // =====================================

  const StatCard = ({ title, value, icon, color }) => (
    <View style={styles.statCard}>
      <View
        style={[
          styles.statIcon,
          { backgroundColor: color + '18' },
        ]}
      >
        <Text style={[styles.statEmoji, { color }]}>
          {icon}
        </Text>
      </View>

      <Text style={styles.statValue}>
        {value ?? '—'}
      </Text>

      <Text style={styles.statTitle}>
        {title}
      </Text>
    </View>
  );

  // =====================================
  // COMPOSANT MENU
  // =====================================

  const MenuItem = ({ icon, title, description, onPress }) => (
    <TouchableOpacity
      style={styles.menuItem}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={styles.menuIconContainer}>
        <Text style={styles.menuIcon}>{icon}</Text>
      </View>

      <View style={styles.menuContent}>
        <Text style={styles.menuTitle}>{title}</Text>

        <Text style={styles.menuDescription}>
          {description}
        </Text>
      </View>

      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );

  // =====================================
  // CHARGEMENT
  // =====================================

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#2563EB" />

        <Text style={styles.loadingText}>
          Chargement du tableau de bord...
        </Text>
      </View>
    );
  }

  // =====================================
  // CALCUL DU TAUX DE TRAITEMENT
  // =====================================

  const totalComplaints = Number(
    stats?.total_complaints || 0
  );

  const treatedComplaints =
    Number(stats?.accepted_complaints || 0) +
    Number(stats?.rejected_complaints || 0);

  const treatmentPercentage =
    totalComplaints > 0
      ? Math.round(
          (treatedComplaints / totalComplaints) * 100
        )
      : 0;

  // Maximum pour les graphiques
  const maxMonthlyStudents = Math.max(
    ...monthlyStudents.map((item) => item.count),
    1
  );

  const maxCategorySkills = Math.max(
    ...topCategories.map((item) => item.count),
    1
  );

  // =====================================
  // INTERFACE PRINCIPALE
  // =====================================

  return (
    <SafeAreaView
    style={styles.safeArea}
    edges={['top', 'bottom']}
  >
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            colors={['#2563EB']}
          />
        }
      >

        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>SkillSwap</Text>

            <Text style={styles.headerSubtitle}>
              Espace administration
            </Text>
          </View>

          <TouchableOpacity
            style={styles.settingsHeaderButton}
            onPress={() => router.push('/admin/settings')}
          >
            <Text style={styles.settingsHeaderText}>
              ⚙ Paramètres
            </Text>
          </TouchableOpacity>
        </View>

        {/* BIENVENUE */}
        <View style={styles.welcome}>
          <View>
            <Text style={styles.welcomeTitle}>
              Tableau de bord
            </Text>

            <Text style={styles.welcomeSubtitle}>
              Bienvenue dans votre espace d'administration.
            </Text>
          </View>

          <View style={styles.adminBadge}>
            <Text style={styles.adminBadgeText}>
              ADMIN
            </Text>
          </View>
        </View>

        {/* STATISTIQUES GENERALES */}
        <Text style={styles.sectionTitle}>
          Vue générale
        </Text>

        <View style={styles.statsGrid}>
          <StatCard
            title="Étudiants"
            value={stats?.total_students}
            icon="👥"
            color="#2563EB"
          />

          <StatCard
            title="Compétences"
            value={stats?.total_skills}
            icon="💡"
            color="#7C3AED"
          />

          <StatCard
            title="Demandes d'échange"
            value={stats?.total_exchanges}
            icon="🤝"
            color="#0891B2"
          />

          <StatCard
            title="Réclamations"
            value={stats?.total_complaints}
            icon="📩"
            color="#D97706"
          />
        </View>

        {/* ETAT DES RECLAMATIONS */}
        <Text style={styles.sectionTitle}>
          État des réclamations
        </Text>

        <View style={styles.statusCard}>

          <View style={styles.statusRow}>
            <View style={styles.statusLeft}>
              <View style={styles.pendingDot} />

              <Text style={styles.statusLabel}>
                En attente
              </Text>
            </View>

            <Text style={styles.pendingValue}>
              {stats?.pending_complaints ?? 0}
            </Text>
          </View>

          <View style={styles.statusRow}>
            <View style={styles.statusLeft}>
              <View style={styles.acceptedDot} />

              <Text style={styles.statusLabel}>
                Acceptées
              </Text>
            </View>

            <Text style={styles.acceptedValue}>
              {stats?.accepted_complaints ?? 0}
            </Text>
          </View>

          <View style={styles.statusRow}>
            <View style={styles.statusLeft}>
              <View style={styles.rejectedDot} />

              <Text style={styles.statusLabel}>
                Refusées
              </Text>
            </View>

            <Text style={styles.rejectedValue}>
              {stats?.rejected_complaints ?? 0}
            </Text>
          </View>

        </View>

        {/* GRAPHIQUE DES INSCRIPTIONS */}
        <Text style={styles.sectionTitle}>
          Évolution des inscriptions
        </Text>

        <View style={styles.chartCard}>
          <Text style={styles.chartSubtitle}>
            Nouveaux étudiants par mois
          </Text>

          {monthlyStudents.map((item) => (
            <View
              key={item.key}
              style={styles.chartRow}
            >
              <Text style={styles.chartMonth}>
                {item.label}
              </Text>

              <View style={styles.chartTrack}>
                <View
                  style={[
                    styles.chartBar,
                    {
                      width: `${
                        (item.count / maxMonthlyStudents) * 100
                      }%`,
                    },
                  ]}
                />
              </View>

              <Text style={styles.chartNumber}>
                {item.count}
              </Text>
            </View>
          ))}
        </View>

        {/* GRAPHIQUE DES COMPETENCES */}
        <Text style={styles.sectionTitle}>
          Compétences par catégorie
        </Text>

        <View style={styles.chartCard}>
          <Text style={styles.chartSubtitle}>
            Les cinq catégories les plus populaires
          </Text>

          {topCategories.length === 0 ? (
            <Text style={styles.emptyChartText}>
              Aucune compétence disponible pour le moment.
            </Text>
          ) : (
            topCategories.map((item, index) => (
              <View
                key={item.name}
                style={styles.categoryRow}
              >
                <View style={styles.categoryHeader}>
                  <Text style={styles.categoryName}>
                    {item.name}
                  </Text>

                  <Text style={styles.chartNumber}>
                    {item.count}
                  </Text>
                </View>

                <View style={styles.chartTrack}>
                  <View
                    style={[
                      styles.categoryBar,
                      {
                        width: `${
                          (item.count / maxCategorySkills) * 100
                        }%`,
                        backgroundColor: [
                          '#2563EB',
                          '#7C3AED',
                          '#0891B2',
                          '#D97706',
                          '#16A34A',
                        ][index],
                      },
                    ]}
                  />
                </View>
              </View>
            ))
          )}
        </View>

        {/* TAUX DE TRAITEMENT */}
        <Text style={styles.sectionTitle}>
          Taux de traitement des réclamations
        </Text>

        <View style={styles.chartCard}>
          <Text style={styles.treatmentPercentage}>
            {treatmentPercentage} %
          </Text>

          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressBar,
                {
                  width: `${treatmentPercentage}%`,
                },
              ]}
            />
          </View>

          <Text style={styles.chartSubtitle}>
            {treatedComplaints} réclamation(s) traitée(s)
            {' '}sur{' '}{totalComplaints}
          </Text>
        </View>

        {/* DERNIERES RECLAMATIONS */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            Dernières réclamations
          </Text>

          <TouchableOpacity
            onPress={() => router.push('/admin/complaints')}
          >
            <Text style={styles.seeAll}>
              Voir tout →
            </Text>
          </TouchableOpacity>
        </View>

        {recentComplaints.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>📭</Text>

            <Text style={styles.emptyText}>
              Aucune réclamation pour le moment.
            </Text>
          </View>
        ) : (
          recentComplaints.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.complaintCard}
              onPress={() => router.push('/admin/complaints')}
            >
              <View style={styles.complaintTop}>
                <Text style={styles.complaintSubject}>
                  {item.subject}
                </Text>

                <Text style={styles.complaintDate}>
                  {formatDate(item.created_at)}
                </Text>
              </View>

              <Text
                style={[
                  styles.statusBadge,
                  item.status === 'pending' && styles.pendingBadge,
                  item.status === 'accepted' && styles.acceptedBadge,
                  item.status === 'rejected' && styles.rejectedBadge,
                ]}
              >
                {getStatusLabel(item.status)}
              </Text>
            </TouchableOpacity>
          ))
        )}

        {/* GESTION DE LA PLATEFORME */}
        <Text style={styles.sectionTitle}>
          Gestion de la plateforme
        </Text>

        <Text style={styles.sectionDescription}>
          Accédez aux différents modules de gestion.
        </Text>

        <MenuItem
          icon="👥"
          title="Gestion des étudiants"
          description="Consulter les profils et les inscriptions."
          onPress={() => router.push('/admin/students')}
        />

        <MenuItem
          icon="💡"
          title="Gestion des compétences"
          description="Consulter les compétences publiées."
          onPress={() => router.push('/admin/skills')}
        />

        <MenuItem
          icon="🤝"
          title="Gestion des échanges"
          description="Suivre les demandes entre étudiants."
          onPress={() => router.push('/admin/exchanges')}
        />

        <MenuItem
          icon="📩"
          title="Gestion des réclamations"
          description="Consulter, accepter ou refuser les demandes."
          onPress={() => router.push('/admin/complaints')}
        />

        <MenuItem
          icon="⚙️"
          title="Paramètres administrateur"
          description="Consulter le compte et gérer la déconnexion."
          onPress={() => router.push('/admin/settings')}
        />

        {/* DECONNEXION */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
        >
          <Text style={styles.logoutIcon}>↪</Text>

          <Text style={styles.logoutText}>
            Se déconnecter de l'administration
          </Text>
        </TouchableOpacity>

        {/* FOOTER */}
        <Text style={styles.footer}>
          SkillSwap Administration · 2026
        </Text>

      </ScrollView>
    </View>
    </SafeAreaView>
  );
}

// =====================================
// STYLES
// =====================================

const styles = StyleSheet.create({
 safeArea: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },

  content: {
    padding: 20,
    paddingBottom: 45,
    width: '100%',
    maxWidth: 1150,
    alignSelf: 'center',
  },

  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },

  loadingText: {
    color: '#64748B',
    marginTop: 12,
  },

  // HEADER

  header: {
    backgroundColor: '#172554',
    padding: 22,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },

  brand: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '900',
  },

  headerSubtitle: {
    color: '#BFDBFE',
    marginTop: 5,
  },

  settingsHeaderButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 9,
  },

  settingsHeaderText: {
    color: '#172554',
    fontWeight: '800',
    fontSize: 12,
  },

  // BIENVENUE

  welcome: {
    marginTop: 30,
    marginBottom: 23,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
  },

  welcomeTitle: {
    fontSize: 27,
    fontWeight: '900',
    color: '#172554',
  },

  welcomeSubtitle: {
    color: '#64748B',
    marginTop: 7,
  },

  adminBadge: {
    backgroundColor: '#DBEAFE',
    paddingVertical: 8,
    paddingHorizontal: 13,
    borderRadius: 20,
  },

  adminBadgeText: {
    color: '#1D4ED8',
    fontWeight: '900',
    fontSize: 11,
  },

  // TITRES

  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#172554',
    marginBottom: 14,
    marginTop: 22,
  },

  sectionDescription: {
    color: '#64748B',
    marginTop: -7,
    marginBottom: 15,
    fontSize: 13,
  },

  // STATISTIQUES

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
  },

  statCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 17,
    marginBottom: 2,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  statIcon: {
    width: 43,
    height: 43,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },

  statEmoji: {
    fontSize: 21,
  },

  statValue: {
    fontSize: 29,
    fontWeight: '900',
    color: '#172554',
    marginTop: 13,
  },

  statTitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 5,
  },

  // RECLAMATIONS

  statusCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },

  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  pendingDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#D97706',
  },

  acceptedDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#16A34A',
  },

  rejectedDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#DC2626',
  },

  statusLabel: {
    color: '#475569',
    fontWeight: '600',
  },

  pendingValue: {
    color: '#D97706',
    fontWeight: '900',
  },

  acceptedValue: {
    color: '#16A34A',
    fontWeight: '900',
  },

  rejectedValue: {
    color: '#DC2626',
    fontWeight: '900',
  },

  // GRAPHIQUES

  chartCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
  },

  chartSubtitle: {
    color: '#64748B',
    fontSize: 12,
    marginBottom: 17,
  },

  chartRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 10,
  },

  chartMonth: {
    width: 42,
    color: '#475569',
    fontSize: 12,
    fontWeight: '600',
  },

  chartTrack: {
    flex: 1,
    height: 12,
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    overflow: 'hidden',
  },

  chartBar: {
    height: '100%',
    backgroundColor: '#2563EB',
    borderRadius: 10,
  },

  chartNumber: {
    width: 28,
    textAlign: 'right',
    color: '#172554',
    fontWeight: '800',
    fontSize: 12,
  },

  categoryRow: {
    marginBottom: 17,
  },

  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },

  categoryName: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
  },

  categoryBar: {
    height: '100%',
    borderRadius: 10,
  },

  emptyChartText: {
    color: '#64748B',
    textAlign: 'center',
    paddingVertical: 15,
  },

  // TAUX DE TRAITEMENT

  treatmentPercentage: {
    fontSize: 32,
    fontWeight: '900',
    color: '#172554',
    marginBottom: 15,
  },

  progressTrack: {
    height: 14,
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 12,
  },

  progressBar: {
    height: '100%',
    backgroundColor: '#16A34A',
    borderRadius: 10,
  },

  // DERNIERES RECLAMATIONS

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },

  seeAll: {
    color: '#2563EB',
    fontWeight: '700',
  },

  emptyCard: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 13,
    alignItems: 'center',
  },

  emptyIcon: {
    fontSize: 27,
  },

  emptyText: {
    color: '#64748B',
    marginTop: 10,
    textAlign: 'center',
  },

  complaintCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  complaintTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },

  complaintSubject: {
    flex: 1,
    color: '#172554',
    fontWeight: '700',
  },

  complaintDate: {
    color: '#94A3B8',
    fontSize: 11,
  },

  statusBadge: {
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: 20,
    overflow: 'hidden',
    marginTop: 12,
    fontSize: 11,
    fontWeight: '800',
  },

  pendingBadge: {
    backgroundColor: '#FEF3C7',
    color: '#92400E',
  },

  acceptedBadge: {
    backgroundColor: '#DCFCE7',
    color: '#166534',
  },

  rejectedBadge: {
    backgroundColor: '#FEE2E2',
    color: '#991B1B',
  },

  // MENU ADMIN

  menuItem: {
    backgroundColor: '#FFFFFF',
    padding: 17,
    borderRadius: 13,
    marginBottom: 11,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  menuIconContainer: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  menuIcon: {
    fontSize: 22,
  },

  menuContent: {
    flex: 1,
    marginLeft: 14,
  },

  menuTitle: {
    color: '#172554',
    fontWeight: '800',
    fontSize: 14,
  },

  menuDescription: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 5,
  },

  arrow: {
    color: '#64748B',
    fontSize: 26,
    marginLeft: 8,
  },

  // DECONNEXION

  logoutButton: {
    backgroundColor: '#FEE2E2',
    padding: 16,
    borderRadius: 12,
    marginTop: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  logoutIcon: {
    color: '#DC2626',
    fontSize: 20,
    fontWeight: '900',
  },

  logoutText: {
    color: '#B91C1C',
    fontWeight: '800',
    fontSize: 13,
  },

  // FOOTER

  footer: {
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 25,
    fontSize: 11,
  },


});
