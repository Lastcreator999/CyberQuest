import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { AvisoLegal, Button, Card, Header, Label, Screen, T } from '@/components/ui';
import { colors, mono } from '@/components/theme';
import { PERSONAJES } from '@/content/capitulos';
import { misionPorId } from '@/content/misiones';
import { INSIGNIAS } from '@/content/insignias';
import { misionDesbloqueada, useJuego } from '@/store/useJuego';
import { TextoTecleado } from '@/components/Efectos';

/** Pantalla 4: Briefing narrativo de la misión */
export default function Briefing() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const m = misionPorId(String(id));
  const s = useJuego();
  const [dialogo, setDialogo] = useState(0); // diálogo que se está escribiendo

  if (!m) {
    return (
      <Screen>
        <Header title="MISIÓN" back />
        <T>No se encontró la misión.</T>
      </Screen>
    );
  }
  const abierta = misionDesbloqueada(s, m.id);
  const insignia = INSIGNIAS.find((i) => i.id === m.insignia);
  const previo = s.progreso[m.id];

  return (
    <Screen>
      <Header title={`MISIÓN ${m.id}`} subtitle={`${m.titulo} · ${m.concepto}`} back />
      {m.briefing.map((d, i) => {
        if (i > dialogo) return null;
        const p = PERSONAJES[d.personaje];
        return (
          <View key={i} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
            <View
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                borderWidth: 2,
                borderColor: p.color,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ color: p.color, fontSize: 16 }}>{p.icono}</Text>
            </View>
            <Card style={{ flex: 1, borderColor: p.color + '66', borderTopLeftRadius: 2 }}>
              <Text style={{ fontFamily: mono, color: p.color, fontSize: 11, marginBottom: 4 }}>{p.nombre}</Text>
              <TextoTecleado
                texto={d.texto}
                activo={i === dialogo}
                onTerminar={() => setDialogo((x) => Math.max(x, i + 1))}
                style={{ color: colors.text, fontSize: 14, lineHeight: 20 }}
              />
            </Card>
          </View>
        );
      })}

      <Card>
        <Label style={{ color: colors.text, marginTop: 0, marginBottom: 6 }}>OBJETIVOS</Label>
        {m.objetivos.map((o, i) => (
          <T key={i} style={{ lineHeight: 24 }}>
            <Text style={{ color: colors.primary }}>○ </Text>
            {o}
          </T>
        ))}
      </Card>

      <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <T style={{ color: colors.muted }}>Recompensa</T>
        <Text style={{ fontFamily: mono, fontSize: 12, color: colors.primary }}>
          +{m.xp} XP{insignia ? <Text style={{ color: colors.warning }}>{`  ${insignia.icono} ${insignia.nombre}`}</Text> : null}
        </Text>
      </Card>
      {previo && (
        <T style={{ color: colors.muted, fontSize: 12, textAlign: 'center' }}>
          Mejor resultado: {'★'.repeat(previo.estrellas)}{'☆'.repeat(3 - previo.estrellas)} · {previo.xp} XP
        </T>
      )}

      {(m.capitulo >= 3 || m.reto.tipo === 'terminal') && <AvisoLegal />}

      <Button
        title={abierta ? (previo ? 'REPETIR MISIÓN' : 'INICIAR MISIÓN') : 'MISIÓN BLOQUEADA'}
        disabled={!abierta}
        onPress={() => router.push(`/reto/${m.id}`)}
      />
    </Screen>
  );
}
