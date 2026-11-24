
import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const tabs = [
  { name: 'Accueil', icon: 'home-outline', route: '/' },
  { name: 'Explorer', icon: 'search-outline', route: '/explore' },
  { name: 'Ajouter', icon: 'add-circle-outline', route: '/add-skill' },
  { name: 'Échanges', icon: 'calendar-outline', route: '/exchanges' },
  { name: 'Profil', icon: 'person-outline', route: '/profile' },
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
            onPress={() => router.push(tab.route as any)}
          >
            <Ionicons
              name={tab.icon as any}
              size={23}
              color={active ? '#7556D8' : '#92929D'}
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
    borderTopColor: '#EEEEF2',
    paddingVertical: 12,
    paddingBottom: 16,
  },
  tab: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  label: {
    fontSize: 10,
    color: '#92929D',
  },
  activeLabel: {
    color: '#7556D8',
    fontWeight: '700',
  },
});
