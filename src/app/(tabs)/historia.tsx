import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Chip, Header, Mono, ProgressBar, Screen, T } from '@/components/ui';
import { colors, mono } from '@/components/theme';
import { CAPITULOS } from '@/content/capitulos';
import { misionesDeCapitulo } from '@/content/misiones';
import { nivelDesdeXP } from '@/engine/puntuacion';
import { avatarJugador, misionActual, misionCompletada, misionDesbloqueada, nombreJugador, useJuego, xpTotal } from '@/store/useJuego';
import { Avatar } from '@/components/Avatar';

/** Pantalla 3: Mapa de operaciones (modo historia) */
export default function Historia() {
  const s = useJuego();
  const xp = xpTotal(s);
  const niv = nivelDesdeXP(xp);
  const actual = misionActual(s);
  const tienePre = s.evaluaciones.some((e) => e.tipo === 'pre');
  const nada = Object.keys(s.progreso).length === 0;

  return (
    <Screen>
      <Header
        title="MAPA DE OPERACIONES"
        subtitle={`Agente: ${nombreJugador(s)}`}
        right={
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Chip label={`Nv ${niv.nivel}`} />
            <Pressable onPress={() => router.push('/agente')} accessibilityRole="button" accessibilityLabel="Editar agente">
              <Avatar avatar={avatarJugador(s)} size={38} />
            </Pressable>
          </View>
        }
      />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <View style={{ flex: 1 }}>
          <ProgressBar value={niv.actual / niv.necesario} />
        </View>
        <Mono style={{ color: colors.muted, fontSize: 11 }}>
          {niv.actual.toLocaleString('es-MX')}/{niv.necesario.toLocaleString('es-MX')} XP
        </Mono>
      </View>

      {!tienePre && !s.preTestOmitido && (
        <Card style={{ borderColor: colors.accent }}>
          <T style={{ fontWeight: '700', marginBottom: 4 }}>📋 Antes de empezar: evaluación inicial</T>
          <T style={{ color: colors.muted, fontSize: 13, marginBottom: 10 }}>
            10 preguntas rápidas para medir lo que ya sabes. Al terminar la historia harás la misma prueba y verás cuánto aprendiste.
          </T>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button title="Después" variant="secondary" style={{ flex: 1 }} onPress={() => s.omitirPreTest()} />
            <Button title="HACERLA" style={{ flex: 1 }} onPress={() => router.push({ pathname: '/evaluacion', params: { tipo: 'pre' } })} />
          </View>
        </Card>
      )}

      {CAPITULOS.map((c) => {
        const ms = misionesDeCapitulo(c.id);
        const hechas = ms.filter((m) => misionCompletada(s, m.id)).length;
        const bloqueado = !misionDesbloqueada(s, ms[0].id);
        const enCurso = !bloqueado && hechas < ms.length;
        const estrellas = ms.reduce((a, m) => a + (s.progreso[m.id]?.estrellas ?? 0), 0);
        return (
          <Card
            key={c.id}
            style={[
              { gap: 8 },
              enCurso ? { borderColor: c.color, borderWidth: 1.5 } : {},
              hechas === ms.length ? { borderColor: '#14532d' } : {},
              bloqueado ? { opacity: 0.55 } : {},
            ]}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: mono, fontSize: 12, color: bloqueado ? colors.muted : c.color }}>
                {c.codigo} {bloqueado ? '🔒' : hechas === ms.length ? '✔' : '▶'}
              </Text>
              <Text style={{ color: colors.muted, fontSize: 11 }}>
                {hechas}/{ms.length} · ★ {estrellas}/{ms.length * 3}
              </Text>
            </View>
            <T style={{ fontWeight: '700', fontSize: 16 }}>{c.titulo}</T>
            <T style={{ color: colors.muted, fontSize: 12 }}>
              {c.descripcion} · {c.nivel}
            </T>
            {!bloqueado && (
              <View style={{ flexDirection: 'row', gap: 6 }}>
                {ms.map((m) => {
                  const ok = misionCompletada(s, m.id);
                  const abierta = misionDesbloqueada(s, m.id);
                  const est = s.progreso[m.id]?.estrellas ?? 0;
                  return (
                    <Card
                      key={m.id}
                      onPress={abierta ? () => router.push(`/mision/${m.id}`) : undefined}
                      accessibilityLabel={`Misión ${m.id} ${m.titulo}${abierta ? '' : ', bloqueada'}`}
                      style={{
                        flex: 1,
                        padding: 8,
                        alignItems: 'center',
                        backgroundColor: ok ? '#14532d' : abierta ? '#422006' : colors.surface2,
                        borderColor: ok ? '#166534' : abierta ? colors.warning : colors.border,
                      }}
                    >
                      <Text style={{ fontFamily: mono, fontSize: 12, fontWeight: '700', color: ok ? colors.text : abierta ? colors.warning : colors.muted }}>
                        {m.id} {ok ? '✔' : abierta ? '▶' : '🔒'}
                      </Text>
                      {abierta && <Text style={{ fontSize: 10, color: colors.warning, marginTop: 2 }}>{'★'.repeat(est) + '☆'.repeat(3 - est)}</Text>}
                    </Card>
                  );
                })}
              </View>
            )}
          </Card>
        );
      })}

      <Button
        title={nada ? 'EMPEZAR MISIÓN 1.1' : `CONTINUAR MISIÓN ${actual.id}`}
        onPress={() => router.push(`/mision/${actual.id}`)}
      />
    </Screen>
  );
}
