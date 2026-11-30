import React from 'react';
import { Text } from 'react-native';
import { Card, Header, Screen, T } from '@/components/ui';
import { colors } from '@/components/theme';
import { MANUAL } from '@/content/manual';

/** Manual de reglas del juego */
export default function Manual() {
  return (
    <Screen>
      <Header title="CÓMO JUGAR" subtitle="Manual del agente" back />
      {MANUAL.map((s) => (
        <Card key={s.titulo} style={{ gap: 6 }}>
          <T style={{ fontWeight: '800', color: colors.primary, fontSize: 15 }}>
            {s.icono} {s.titulo}
          </T>
          {s.puntos.map((p, i) => (
            <T key={i} style={{ fontSize: 13 }}>
              <Text style={{ color: colors.primary }}>• </Text>
              {p}
            </T>
          ))}
        </Card>
      ))}
    </Screen>
  );
}
