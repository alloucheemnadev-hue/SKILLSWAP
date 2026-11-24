
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import BottomNavigation from '../components/BottomNavigation';

const requests = [
  { name: 'Ahmed Ben Ali', skill: 'Python', date: 'Demande reçue', status: 'En attente' },
  { name: 'Sarah Mansour', skill: 'UI/UX Design', date: '25 novembre 2026', status: 'Acceptée' },
  { name: 'Mariem Trabelsi', skill: 'Anglais', date: '20 novembre 2026', status: 'Terminée' },
];

export default function ExchangesScreen() {
  const [tab, setTab] = useState('Toutes');

  const filtered = requests.filter(item => {
    if (tab === 'Toutes') return true;
    if (tab === 'En attente') return item.status === 'En attente';
    if (tab === 'Acceptées') return item.status === 'Acceptée';
    return item.status === 'Terminée';
  });

  return (
    <View style={styles.page}>
      <ScrollView>
        <Text style={styles.heading}>Mes échanges</Text>
        <Text style={styles.subtitle}>Gère tes demandes et tes rendez-vous.</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabs}>
          {['Toutes', 'En attente', 'Acceptées', 'Terminées'].map(item => (
            <TouchableOpacity key={item} onPress={() => setTab(item)}
              style={[styles.tab, tab === item && styles.activeTab]}>
              <Text style={[styles.tabText, tab === item && styles.activeText]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {filtered.map((item, index) => (
          <View style={styles.card} key={index}>
            <View style={styles.avatar}>
              <Ionicons name="person-outline" size={24} color="#7556D8" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.skill}>Compétence : {item.skill}</Text>
              <Text style={styles.date}>{item.date}</Text>
              <Text style={styles.status}>{item.status}</Text>
              {item.status === 'En attente' && (
                <View style={styles.actions}>
                  <TouchableOpacity style={styles.accept}>
                    <Text style={styles.acceptText}>Accepter</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.reject}>
                    <Text style={styles.rejectText}>Refuser</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        ))}
        {filtered.length === 0 && <Text style={styles.empty}>Aucun échange dans cette catégorie.</Text>}
      </ScrollView>
      <BottomNavigation />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FFFFFF' },
  heading: { fontSize: 26, fontWeight: '800', margin: 22, marginBottom: 5, color: '#252239' },
  subtitle: { color: '#898694', marginHorizontal: 22 },
  tabs: { marginVertical: 22, paddingHorizontal: 17 },
  tab: { padding: 11, borderRadius: 11, backgroundColor: '#F5F4F8', marginHorizontal: 4 },
  activeTab: { backgroundColor: '#7556D8' },
  tabText: { color: '#777', fontSize: 12 },
  activeText: { color: '#FFFFFF', fontWeight: '700' },
  card: { flexDirection: 'row', gap: 13, borderWidth: 1, borderColor: '#EEEEF2', borderRadius: 15, padding: 15, marginHorizontal: 20, marginBottom: 13 },
  avatar: { width: 45, height: 45, backgroundColor: '#F1EDFC', borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  name: { fontWeight: '700', fontSize: 14, color: '#252239' },
  skill: { color: '#777', marginTop: 5, fontSize: 12 },
  date: { color: '#999', marginTop: 5, fontSize: 11 },
  status: { color: '#7556D8', marginTop: 7, fontWeight: '700', fontSize: 12 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 12 },
  accept: { backgroundColor: '#7556D8', padding: 9, borderRadius: 8 },
  acceptText: { color: '#FFF', fontSize: 11, fontWeight: '700' },
  reject: { backgroundColor: '#F4F2F7', padding: 9, borderRadius: 8 },
  rejectText: { color: '#555', fontSize: 11 },
  empty: { textAlign: 'center', marginTop: 30, color: '#888' },
});
