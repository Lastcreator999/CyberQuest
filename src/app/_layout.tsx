import React, { useEffect } from 'react';
import { ActivityIndicator, AppState, Text, View } from 'react-native';
import { Stack, usePathname } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useJuego } from '@/store/useJuego';
import { supabase } from '@/services/supabase';
import { Pista, reproducirMusica, useAudio } from '@/services/audio';
import { colors, mono } from '@/components/theme';

export default function RootLayout() {
  const listo = useJuego((s) => s.listo);
  const cargar = useJuego((s) => s.cargar);
  const actualizarSesion = useJuego((s) => s.actualizarSesion);

  const ruta = usePathname();

  useEffect(() => {
    cargar()
      .then(() => useAudio.getState().cargar())
      .catch((e) => console.error('Error al cargar datos locales', e));
  }, [cargar]);

  // Música de fondo según la pantalla
  useEffect(() => {
    if (!listo) return;
    const pista: Pista = ruta.startsWith('/duelo') ? 'duelo' : ruta.startsWith('/reto') ? 'mision' : 'menu';
    reproducirMusica(pista);
  }, [ruta, listo]);

  // Supabase: renovar el token solo mientras la app está en primer plano
  useEffect(() => {
    if (!supabase) return;
    const sb = supabase;
    const sub = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') sb.auth.startAutoRefresh();
      else sb.auth.stopAutoRefresh();
    });
    const { data } = sb.auth.onAuthStateChange((evento) => {
      if (evento === 'SIGNED_IN' || evento === 'SIGNED_OUT') actualizarSesion();
    });
    return () => {
      sub.remove();
      data.subscription.unsubscribe();
    };
  }, [actualizarSesion]);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {!listo ? (
        <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <Text style={{ fontFamily: mono, color: colors.primary, fontSize: 28, fontWeight: '700' }}>&gt;_</Text>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'fade' }} />
      )}
    </SafeAreaProvider>
  );
}
