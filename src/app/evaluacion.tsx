import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Header, Mono, ProgressBar, Screen, T } from '@/components/ui';
import { colors, mono } from '@/components/theme';
import { EVALUACION } from '@/content/evaluacion';
import { useJuego } from '@/store/useJuego';

/** Pre-test y post-test (las mismas 10 preguntas) para medir el aprendizaje. */
export default function Evaluacion() {
  const { tipo = 'pre' } = useLocalSearchParams<{ tipo: 'pre' | 'post' }>();
  const guardar = useJuego((s) => s.guardarEvaluacion);
  const evaluaciones = useJuego((s) => s.evaluaciones);
  const [i, setI] = useState(0);
  const [respuestas, setRespuestas] = useState<number[]>([]);
  const [elegida, setElegida] = useState<number | null>(null);
  const [puntaje, setPuntaje] = useState<number | null>(null);

  const p = EVALUACION[i];
  const pre = [...evaluaciones].reverse().find((e) => e.tipo === 'pre');

  async function siguiente() {
    if (elegida === null) return;
    const r = [...respuestas, elegida];
    setRespuestas(r);
    setElegida(null);
    if (i + 1 < EVALUACION.length) {
      setI(i + 1);
      return;
    }
    const aciertos = r.filter((v, k) => v === EVALUACION[k].correcta).length;
    const pts = Math.round((aciertos / EVALUACION.length) * 100);
    setPuntaje(pts);
    await guardar(tipo === 'post' ? 'post' : 'pre', pts);
  }

  if (puntaje !== null) {
    return (
      <Screen>
        <Header title={tipo === 'post' ? 'EVALUACIÓN FINAL' : 'EVALUACIÓN INICIAL'} />
        <View style={{ alignItems: 'center', gap: 8, marginTop: 20 }}>
          <Mono style={{ color: colors.primary }}>[ RESULTADO ]</Mono>
          <Text style={{ fontFamily: mono, fontSize: 56, color: colors.text, fontWeight: '700' }}>{puntaje}%</Text>
          <T style={{ color: colors.muted }}>
            {respuestas.filter((v, k) => v === EVALUACION[k].correcta).length} de {EVALUACION.length} respuestas correctas
          </T>
          {tipo === 'post' && pre && (
            <T style={{ color: puntaje >= pre.puntaje ? colors.success : colors.warning, fontWeight: '700' }}>
              Antes: {pre.puntaje}% → Ahora: {puntaje}% ({puntaje - pre.puntaje >= 0 ? '+' : ''}
              {puntaje - pre.puntaje})
            </T>
          )}
        </View>
        {EVALUACION.map((q, k) => (
          <Card key={k} style={{ borderColor: respuestas[k] === q.correcta ? '#14532d' : '#7f1d1d' }}>
            <T style={{ fontSize: 13 }}>
              <Text style={{ color: respuestas[k] === q.correcta ? colors.success : colors.error }}>{respuestas[k] === q.correcta ? '✔ ' : '✕ '}</Text>
              {q.pregunta}
            </T>
            <T style={{ fontSize: 12, color: colors.muted }}>{q.explicacion}</T>
          </Card>
        ))}
        <Button title="CONTINUAR" onPress={() => router.replace('/historia')} />
      </Screen>
    );
  }

  return (
    <Screen>
      <Header title={tipo === 'post' ? 'EVALUACIÓN FINAL' : 'EVALUACIÓN INICIAL'} subtitle={`Pregunta ${i + 1} de ${EVALUACION.length}`} back />
      <ProgressBar value={i / EVALUACION.length} />
      <T style={{ fontSize: 17, fontWeight: '700', marginVertical: 8 }}>{p.pregunta}</T>
      {p.opciones.map((o, j) => (
        <Pressable
          key={j}
          onPress={() => setElegida(j)}
          accessibilityRole="radio"
          accessibilityState={{ selected: elegida === j }}
          style={{
            borderWidth: 1,
            borderColor: elegida === j ? colors.primary : colors.border,
            backgroundColor: elegida === j ? '#0c2b36' : colors.surface,
            borderRadius: 12,
            padding: 14,
            minHeight: 48,
          }}
        >
          <T style={{ color: elegida === j ? colors.primary : colors.text }}>{o}</T>
        </Pressable>
      ))}
      <Button title={i + 1 < EVALUACION.length ? 'SIGUIENTE' : 'TERMINAR'} onPress={siguiente} disabled={elegida === null} />
      <T style={{ color: colors.muted, fontSize: 11, textAlign: 'center' }}>No te preocupes por la calificación: sirve para medir tu avance.</T>
    </Screen>
  );
}
