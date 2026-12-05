
import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const tabs = [
  { name: 'Accueil', route: '/explore', icon: 'home-outline' },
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
      {tabs.map((tab, index) => {
        const active =
          pathname === tab.route &&
          (index === 1 || (index === 0 && pathname === '/'));

        return (
          <TouchableOpacity
            key={tab.name}
            style={styles.tab}
            onPress={() => router.replace(tab.route)}
            activeOpacity={0.7}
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
    paddingTop: 10,
    paddingBottom: 8,
    minHeight: 62,
    width: '100%',
  },
  tab: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    paddingVertical: 2,
  },
  label: {
    fontSize: 10,
    color: '#64748B',
    marginTop: 4,
    textAlign: 'center',
  },
  activeLabel: {
    color: '#2563EB',
    fontWeight: 'bold',
  },
});
