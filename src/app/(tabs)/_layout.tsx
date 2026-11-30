import React from 'react';
import { ColorValue, Text } from 'react-native';
import { Tabs } from 'expo-router';
import { colors } from '@/components/theme';

const icono = (simbolo: string) =>
  function Icono({ color }: { color: ColorValue }) {
    return <Text style={{ color, fontSize: 18 }}>{simbolo}</Text>;
  };

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: '#070b14', borderTopColor: colors.surface2 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        sceneStyle: { backgroundColor: colors.bg },
      }}
    >
      <Tabs.Screen name="historia" options={{ title: 'Historia', tabBarIcon: icono('⌂') }} />
      <Tabs.Screen name="arena" options={{ title: 'Arena', tabBarIcon: icono('⚔') }} />
      <Tabs.Screen name="ranking" options={{ title: 'Ranking', tabBarIcon: icono('▲') }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarIcon: icono('☺') }} />
    </Tabs>
  );
}
