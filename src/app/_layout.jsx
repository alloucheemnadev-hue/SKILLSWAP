
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { supabase } from '../services/supabase';

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();

  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);

  // Vérifier la session Supabase
  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (!mounted) return;

      if (error) {
        console.log('Erreur session:', error.message);
      }

      setSession(data?.session || null);
      setChecking(false);
    };

    initializeAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setChecking(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Protection des routes et redirections
  // Protection des routes
useEffect(() => {
  if (checking || segments.length === 0) return;

  const firstSegment = segments[0];
  const secondSegment = segments[1];

  const isPublicPage =
    firstSegment === 'index' ||
    firstSegment === 'login' ||
    firstSegment === 'register' ||
    (firstSegment === 'admin' && secondSegment === 'login');

  // Utilisateur non connecté : accès uniquement aux pages publiques
  if (!session && !isPublicPage) {
    router.replace('/login');
  }

}, [session, checking, segments]);
  if (checking) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#F8FAFC',
        }}
      >
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />

      <Stack
        screenOptions={{
          headerShown: false,
          gestureEnabled: false,
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />

        <Stack.Screen name="explore" />
        <Stack.Screen name="add-skill" />
        <Stack.Screen name="exchanges" />
        <Stack.Screen name="messages" />
        <Stack.Screen name="profile" />
        <Stack.Screen name="complaints" />

        <Stack.Screen name="admin/login" />
        <Stack.Screen name="admin/dashboard" />
        <Stack.Screen name="admin/complaints" />
        <Stack.Screen name="admin/students" />
        <Stack.Screen name="admin/skills" />
        <Stack.Screen name="admin/exchanges" />
        <Stack.Screen name="admin/settings" />
      </Stack>
    </>
  );
}
