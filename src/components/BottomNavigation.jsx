
import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const tabs = [
  { name: 'Accueil', route: '/', icon: 'home-outline' },
  { name: 'Explorer', route: '/explore', icon: 'search-outline' },
  { name: 'Ajouter', route: '/add-skill', icon: 'add-circle-outline' },
  { name: 'Échanges', route: '/exchanges', icon: 'swap-horizontal-outline' },
  { name: 'Profil', route: '/profile', icon: 'person-outline' },
];

export default function BottomNavigation() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <View style={styles.container}>
      {tabs.map((tab) => {
        const active = pathname === tab.route;

        return (
          <TouchableOpacity
            key={tab.route}
            style={styles.tab}
            onPress={() => router.push(tab.route)}
          >
            <Ionicons
              name={tab.icon}
              size={23}
              color={active ? '#2563EB' : '#64748B'}
            />
            <Text style={[styles.label, active && styles.activeLabel]}>
              {tab.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingVertical: 12,
  },
  tab: {
    alignItems: 'center',
    flex: 1,
  },
  label: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 4,
  },
  activeLabel: {
    color: '#2563EB',
    fontWeight: 'bold',
  },
});
<TouchableOpacity onPress={() => router.push('/complaints')}>
  <Text>Réclamations</Text>
</TouchableOpacity>