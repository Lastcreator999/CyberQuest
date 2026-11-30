import React, { useEffect } from 'react';
import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Mono, Screen, T } from '@/components/ui';
import { colors, mono } from '@/components/theme';
import { misionPorId, siguienteMision } from '@/content/misiones';
import { INSIGNIAS } from '@/content/insignias';
import { formatoTiempo } from '@/engine/puntuacion';
import { historiaTerminada, useJuego } from '@/store/useJuego';
import { efecto } from '@/services/audio';

/** Pantalla 8: Resultado de la misión */
export default function Resultado() {
  const p = useLocalSearchParams<{ id: string; estrellas: string; xp: string; tiempo: string; pistas: string; insignias: string; nivel: string }>();
  const m = misionPorId(String(p.id));
  const s = useJuego();
  const estrellas = Number(p.estrellas ?? 1);
  const nuevas = INSIGNIAS.filter((i) => String(p.insignias ?? '').split(',').includes(i.id));
  const sig = m ? siguienteMision(m.id) : undefined;
  const terminoTodo = historiaTerminada(s);
  const tienePost = s.evaluaciones.some((e) => e.tipo === 'post');

  useEffect(() => {
    if (nuevas.length || p.nivel === '1') efecto('logro');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!m) return null;

  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: 8, marginTop: 16 }}>
        <Mono style={{ color: colors.success }}>[ MISIÓN COMPLETADA ]</Mono>
        <Text style={{ color: colors.text, fontSize: 24, fontWeight: '800', textAlign: 'center' }}>{m.titulo}</Text>
        <Text style={{ fontSize: 30, color: colors.warning, letterSpacing: 6 }} accessibilityLabel={`${estrellas} de 3 estrellas`}>
          {'★'.repeat(estrellas)}
          <Text style={{ color: colors.muted }}>{'★'.repeat(3 - estrellas)}</Text>
        </Text>
      </View>

      <Card style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
        {[
          [`+${p.xp}`, 'XP', colors.primary],
          [formatoTiempo(Number(p.tiempo)), 'tiempo', colors.text],
          [p.pistas, 'pistas', colors.warning],
        ].map(([v, l, c]) => (
          <View key={l} style={{ alignItems: 'center' }}>
            <Text style={{ fontFamily: mono, fontSize: 20, fontWeight: '700', color: c }}>{v}</Text>
            <Text style={{ color: colors.muted, fontSize: 11 }}>{l}</Text>
          </View>
        ))}
      </Card>

      {p.nivel === '1' && (
        <Card style={{ borderColor: colors.primary }}>
          <T style={{ color: colors.primary, fontWeight: '700' }}>⬆ ¡Subiste de nivel!</T>
        </Card>
      )}

      {nuevas.map((i) => (
        <Card key={i.id} style={{ borderColor: colors.warning, flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <Text style={{ fontSize: 30 }}>{i.icono}</Text>
          <View style={{ flex: 1 }}>
            <T style={{ color: colors.warning, fontWeight: '700' }}>Nueva insignia: {i.nombre}</T>
            <T style={{ color: colors.muted, fontSize: 12 }}>{i.criterio}</T>
          </View>
        </Card>
      ))}

      <Card>
        <T style={{ color: colors.primary, fontWeight: '800', fontSize: 12, marginBottom: 4 }}>LO QUE APRENDISTE</T>
        <T>{m.aprendiste}</T>
      </Card>

      {terminoTodo && !tienePost ? (
        <Button title="HACER EVALUACIÓN FINAL" onPress={() => router.replace({ pathname: '/evaluacion', params: { tipo: 'post' } })} />
      ) : sig ? (
        <Button title={`SIGUIENTE: MISIÓN ${sig.id}`} onPress={() => router.replace(`/mision/${sig.id}`)} />
      ) : null}
      {estrellas < 3 && <Button title="REPETIR PARA 3 ESTRELLAS" variant="secondary" onPress={() => router.replace(`/reto/${m.id}`)} />}
      <Button title="VOLVER AL MAPA" variant="ghost" onPress={() => router.replace('/historia')} />
    </Screen>
  );
}
