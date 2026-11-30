import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Card, Header, Label, Mono, Screen, T } from '@/components/ui';
import { colors } from '@/components/theme';
import { nombreRango } from '@/engine/puntuacion';
import { miPerfilOnline } from '@/services/arenaOnline';
import { onlineDisponible } from '@/services/supabase';
import { useJuego } from '@/store/useJuego';

/** Pantalla 9: Lobby de la Arena */
export default function Arena() {
  const s = useJuego();
  const [online, setOnline] = useState<{ rango: number; victorias: number; derrotas: number } | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (s.sesion) miPerfilOnline().then(setOnline).catch(() => setOnline(null));
    }, [s.sesion]),
  );

  const total = s.stats.victorias + s.stats.derrotas + s.stats.empates;
  const pct = total ? Math.round((s.stats.victorias / total) * 100) : 0;
  const puedeOnline = onlineDisponible && !!s.sesion;

  const Modo = ({ icono, titulo, desc, onPress, deshabilitado, nota }: { icono: string; titulo: string; desc: string; onPress: () => void; deshabilitado?: boolean; nota?: string }) => (
    <Card onPress={deshabilitado ? undefined : onPress} style={deshabilitado ? { opacity: 0.5 } : undefined} accessibilityLabel={titulo}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1 }}>
          <T style={{ fontWeight: '700' }}>
            {icono} {titulo}
          </T>
          <T style={{ color: colors.muted, fontSize: 12 }}>{desc}</T>
          {nota && <T style={{ color: colors.warning, fontSize: 11, marginTop: 4 }}>{nota}</T>}
        </View>
        <Text style={{ color: colors.primary, fontSize: 18 }}>▶</Text>
      </View>
    </Card>
  );

  return (
    <Screen>
      <Header title="ARENA" subtitle="Retos tipo Capture the Flag (CTF)" />
      <Card style={{ alignItems: 'center', backgroundColor: '#0c2b36', borderColor: colors.primary }}>
        <Mono style={{ color: colors.primary, fontSize: 12 }}>TU RANGO</Mono>
        <Text style={{ color: colors.text, fontSize: 22, fontWeight: '800', marginVertical: 4 }}>
          {online ? nombreRango(online.rango) : nombreRango(1000 + s.stats.victorias * 25 - s.stats.derrotas * 20)}
        </Text>
        <T style={{ color: colors.muted, fontSize: 12 }}>
          {online ? `${online.rango} puntos en línea` : 'Rango de práctica (local)'}
        </T>
      </Card>

      <Label>MODOS</Label>
      <Modo icono="⚔" titulo="Duelo en línea 1 vs 1" desc="3 rondas · 100 s cada una · rival real" onPress={() => router.push({ pathname: '/duelo', params: { modo: 'online' } })} deshabilitado={!puedeOnline} nota={!onlineDisponible ? 'Requiere configurar Supabase (ver guía).' : !s.sesion ? 'Inicia sesión desde Perfil para jugar en línea.' : undefined} />
      <Modo icono="🤖" titulo="Duelo de práctica" desc="Contra el bot byte_bot · funciona sin internet" onPress={() => router.push({ pathname: '/duelo', params: { modo: 'bot' } })} />
      <Modo icono="⏱" titulo="Contrarreloj" desc="3 retos individuales cronometrados" onPress={() => router.push({ pathname: '/duelo', params: { modo: 'solo' } })} />

      <Card style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <T style={{ color: colors.muted }}>Tu récord</T>
        <Mono>
          <Text style={{ color: colors.success }}>{s.stats.victorias} V</Text> · <Text style={{ color: colors.error }}>{s.stats.derrotas} D</Text> · {s.stats.empates} E · {pct} %
        </Mono>
      </Card>
      <T style={{ color: colors.muted, fontSize: 12 }}>
        Reglas: cada flag correcta vale 100 puntos + hasta 50 de bono por rapidez. Máximo 5 intentos por ronda. Gana quien sume más puntos.
      </T>
    </Screen>
  );
}
