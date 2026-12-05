import { useRouter } from 'expo-router';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const categories = [
  { icon: '💻', title: 'Programmation', description: 'Python, Java, Web...' },
  { icon: '🎨', title: 'Design', description: 'UI/UX, Photoshop...' },
  { icon: '🌍', title: 'Langues', description: 'Anglais, Français...' },
  { icon: '📊', title: 'Bureautique', description: 'Excel, Word...' },
];

export default function HomeScreen() {
  const router = useRouter();

  return (
    <SafeAreaView
    style={styles.safeArea}
    edges={['top', 'bottom']}
  >
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.logo}>
              Skill<Text style={styles.logoBlue}>Swap.</Text>
            </Text>
            <Text style={styles.logoSubtitle}>
              Share your skills, grow together
            </Text>
          </View>

          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => router.push('/login')}
          >
            <Text style={styles.loginText}>Connexion</Text>
          </TouchableOpacity>
        </View>

        {/* HERO SECTION */}
        <View style={styles.hero}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              ✨ La communauté étudiante du partage
            </Text>
          </View>

          <Text style={styles.heroTitle}>
            Tes compétences ont de la valeur.
          </Text>

          <Text style={styles.heroHighlight}>
            Partage-les. Apprends. Progresse.
          </Text>

          <Text style={styles.heroDescription}>
            SkillSwap connecte les étudiants pour échanger leurs
            connaissances, découvrir de nouvelles compétences et
            apprendre ensemble.
          </Text>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.push('/register')}
          >
            <Text style={styles.primaryButtonText}>
              Rejoindre SkillSwap →
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => router.push('/login')}
          >
            <Text style={styles.secondaryButtonText}>
              J'ai déjà un compte
            </Text>
          </TouchableOpacity>

          <View style={styles.heroIllustration}>
            <Text style={styles.illustrationEmoji}>🎓</Text>
            <View style={styles.illustrationCircle}>
              <Text style={styles.illustrationText}>
                Apprendre ensemble
              </Text>
              <Text style={styles.illustrationSubtext}>
                Partager sans limites
              </Text>
            </View>
            <Text style={styles.illustrationEmoji}>🤝</Text>
          </View>
        </View>

        {/* HOW IT WORKS */}
        <View style={styles.section}>
          <Text style={styles.sectionEyebrow}>SIMPLE ET COLLABORATIF</Text>
          <Text style={styles.sectionTitle}>
            Comment fonctionne SkillSwap ?
          </Text>
          <Text style={styles.sectionDescription}>
            Trois étapes pour commencer ton expérience.
          </Text>

          <View style={styles.featureCard}>
            <View style={styles.featureIcon}>
              <Text style={styles.featureEmoji}>👤</Text>
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>1. Crée ton profil</Text>
              <Text style={styles.featureDescription}>
                Présente-toi et indique les compétences que tu maîtrises
                ou souhaites apprendre.
              </Text>
            </View>
          </View>

          <View style={styles.featureCard}>
            <View style={styles.featureIcon}>
              <Text style={styles.featureEmoji}>🔎</Text>
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>2. Trouve un échange</Text>
              <Text style={styles.featureDescription}>
                Découvre les compétences proposées par les autres
                étudiants et envoie tes demandes.
              </Text>
            </View>
          </View>

          <View style={styles.featureCard}>
            <View style={styles.featureIcon}>
              <Text style={styles.featureEmoji}>🚀</Text>
            </View>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>3. Apprends et partage</Text>
              <Text style={styles.featureDescription}>
                Discute avec les étudiants et organise tes échanges
                de compétences.
              </Text>
            </View>
          </View>
        </View>

        {/* CATEGORIES */}
        <View style={styles.section}>
          <Text style={styles.sectionEyebrow}>EXPLORE TES POSSIBILITÉS</Text>
          <Text style={styles.sectionTitle}>
            Découvre les compétences
          </Text>
          <Text style={styles.sectionDescription}>
            Plusieurs domaines pour apprendre et partager.
          </Text>

          <View style={styles.categoryGrid}>
            {categories.map((category, index) => (
              <View key={index} style={styles.categoryCard}>
                <Text style={styles.categoryIcon}>
                  {category.icon}
                </Text>
                <Text style={styles.categoryTitle}>
                  {category.title}
                </Text>
                <Text style={styles.categoryDescription}>
                  {category.description}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* FINAL CTA */}
        <View style={styles.finalCard}>
          <Text style={styles.finalEmoji}>🌟</Text>
          <Text style={styles.finalTitle}>
            Prêt à développer tes compétences ?
          </Text>
          <Text style={styles.finalDescription}>
            Rejoins SkillSwap et découvre une nouvelle façon
            d'apprendre avec les autres étudiants.
          </Text>

          <TouchableOpacity
            style={styles.finalButton}
            onPress={() => router.push('/register')}
          >
            <Text style={styles.finalButtonText}>
              Créer mon compte gratuitement
            </Text>
          </TouchableOpacity>
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={styles.footerLogo}>SkillSwap.</Text>
          <Text style={styles.footerText}>
            Apprendre, partager et évoluer ensemble.
          </Text>
          <Text style={styles.copyright}>
            © 2026 SkillSwap. Tous droits réservés.
          </Text>
        </View>
      </ScrollView>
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
    backgroundColor: '#FFFFFF',
  },
  content: {
    paddingBottom: 20,
  },

  // HEADER
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  logo: {
    fontSize: 26,
    fontWeight: '900',
    color: '#172554',
  },
  logoBlue: {
    color: '#2563EB',
  },
  logoSubtitle: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 2,
  },
  loginButton: {
    borderWidth: 1,
    borderColor: '#2563EB',
    borderRadius: 9,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  loginText: {
    color: '#2563EB',
    fontWeight: '700',
    fontSize: 13,
  },

  // HERO
  hero: {
    backgroundColor: '#EFF6FF',
    margin: 16,
    marginTop: 22,
    borderRadius: 22,
    padding: 22,
    paddingTop: 28,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: '#DBEAFE',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  badgeText: {
    color: '#1D4ED8',
    fontSize: 11,
    fontWeight: '700',
  },
  heroTitle: {
    color: '#172554',
    fontSize: 31,
    fontWeight: '900',
    lineHeight: 39,
    marginTop: 23,
  },
  heroHighlight: {
    color: '#2563EB',
    fontSize: 21,
    fontWeight: '800',
    marginTop: 8,
  },
  heroDescription: {
    color: '#475569',
    fontSize: 14,
    lineHeight: 23,
    marginTop: 15,
  },
  primaryButton: {
    backgroundColor: '#2563EB',
    padding: 16,
    borderRadius: 11,
    alignItems: 'center',
    marginTop: 24,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
  },
  secondaryButton: {
    padding: 14,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#1D4ED8',
    fontWeight: '700',
  },
  heroIllustration: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    gap: 12,
  },
  illustrationEmoji: {
    fontSize: 35,
  },
  illustrationCircle: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 15,
    alignItems: 'center',
  },
  illustrationText: {
    color: '#172554',
    fontWeight: '800',
    fontSize: 14,
  },
  illustrationSubtext: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 5,
  },

  // SECTIONS
  section: {
    paddingHorizontal: 20,
    marginTop: 35,
  },
  sectionEyebrow: {
    color: '#2563EB',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
  sectionTitle: {
    color: '#172554',
    fontSize: 23,
    fontWeight: '900',
    marginTop: 9,
  },
  sectionDescription: {
    color: '#64748B',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 8,
    marginBottom: 18,
  },

  // FEATURES
  featureCard: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
    alignItems: 'center',
  },
  featureIcon: {
    width: 52,
    height: 52,
    borderRadius: 13,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureEmoji: {
    fontSize: 25,
  },
  featureContent: {
    flex: 1,
    marginLeft: 14,
  },
  featureTitle: {
    color: '#172554',
    fontSize: 15,
    fontWeight: '800',
  },
  featureDescription: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 5,
  },

  // CATEGORIES
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryCard: {
    width: '48%',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    borderRadius: 14,
    marginBottom: 12,
  },
  categoryIcon: {
    fontSize: 28,
  },
  categoryTitle: {
    color: '#172554',
    fontSize: 14,
    fontWeight: '800',
    marginTop: 12,
  },
  categoryDescription: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 6,
  },

  // FINAL CTA
  finalCard: {
    backgroundColor: '#172554',
    marginHorizontal: 16,
    marginTop: 38,
    padding: 25,
    borderRadius: 20,
    alignItems: 'center',
  },
  finalEmoji: {
    fontSize: 36,
  },
  finalTitle: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 15,
  },
  finalDescription: {
    color: '#CBD5E1',
    textAlign: 'center',
    fontSize: 13,
    lineHeight: 21,
    marginTop: 12,
  },
  finalButton: {
    backgroundColor: '#3B82F6',
    padding: 16,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
    marginTop: 22,
  },
  finalButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
  },

  // FOOTER
  footer: {
    alignItems: 'center',
    padding: 25,
    marginTop: 10,
  },
  footerLogo: {
    color: '#2563EB',
    fontSize: 23,
    fontWeight: '900',
  },
  footerText: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 7,
  },
  copyright: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 15,
  },
});
