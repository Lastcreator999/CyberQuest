/**
 * Componentes de cada tipo de reto.
 * Todos reciben onFallo() y onExito(); la pantalla del reto lleva el tiempo y las pistas.
 */
import React, { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { RetoClasificar, RetoCodigo, RetoOpcion, RetoOrdenar, RetoTerminal } from '@/engine/tipos';
import { revisarCodigo } from '@/engine/codigo';
import { reporteCorrecto } from '@/engine/terminal';
import { Button, Card, Chip, Label, Mono, T } from '../ui';
import { colors, mono } from '../theme';
import { efecto } from '@/services/audio';
import { TerminalView } from './TerminalView';

type Base = { onFallo: () => void; onExito: () => void };

export function vibrar(tipo: 'ok' | 'error') {
  efecto(tipo === 'ok' ? 'correcto' : 'error');
  if (Platform.OS === 'web') return;
  Haptics.notificationAsync(
    tipo === 'ok' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error,
  ).catch(() => undefined);
}

function Mensaje({ tipo, texto }: { tipo: 'ok' | 'error'; texto: string }) {
  return (
    <Card style={{ borderColor: tipo === 'ok' ? colors.success : colors.error }}>
      <T>
        <Text style={{ color: tipo === 'ok' ? colors.success : colors.error, fontWeight: '700' }}>
          {tipo === 'ok' ? '✔ Correcto: ' : '✕ Aún no: '}
        </Text>
        {texto}
      </T>
    </Card>
  );
}

// ─────────────────────────── Opción múltiple ───────────────────────────
export function RetoOpcionView({ reto, onFallo, onExito }: Base & { reto: RetoOpcion }) {
  const [sel, setSel] = useState<(number | null)[]>(reto.preguntas.map(() => null));
  const [revisado, setRevisado] = useState<boolean[]>(reto.preguntas.map(() => false));

  function comprobar() {
    const res = reto.preguntas.map((p, i) => sel[i] === p.correcta);
    setRevisado(reto.preguntas.map(() => true));
    if (res.every(Boolean)) {
      vibrar('ok');
      onExito();
    } else {
      vibrar('error');
      onFallo();
    }
  }

  return (
    <View style={{ gap: 12 }}>
      {reto.preguntas.map((p, i) => {
        const correcta = sel[i] === p.correcta;
        return (
          <Card key={i}>
            <T style={{ fontWeight: '700', marginBottom: 8 }}>
              {i + 1}. {p.pregunta}
            </T>
            {p.opciones.map((o, j) => {
              const elegido = sel[i] === j;
              const bloqueada = revisado[i] && correcta;
              return (
                <Pressable
                  key={j}
                  disabled={bloqueada}
                  onPress={() => {
                    setSel((s) => s.map((v, k) => (k === i ? j : v)));
                    setRevisado((r) => r.map((v, k) => (k === i ? false : v)));
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: elegido }}
                  style={[styles.opcion, elegido && { borderColor: colors.primary, backgroundColor: '#0c2b36' }]}
                >
                  <Text style={{ color: elegido ? colors.primary : colors.muted, marginRight: 8 }}>{elegido ? '◉' : '○'}</Text>
                  <T style={{ flex: 1 }}>{o}</T>
                </Pressable>
              );
            })}
            {revisado[i] && sel[i] !== null && (
              <T style={{ marginTop: 6, fontSize: 13, color: correcta ? colors.success : colors.error }}>
                {correcta ? '✔ ' + p.explicacion : '✕ Revisa esta respuesta.'}
              </T>
            )}
          </Card>
        );
      })}
      <Button title="COMPROBAR RESPUESTAS" onPress={comprobar} disabled={sel.some((s) => s === null)} />
    </View>
  );
}

// ─────────────────────────── Clasificar ───────────────────────────
export function RetoClasificarView({ reto, onFallo, onExito }: Base & { reto: RetoClasificar }) {
  const [sel, setSel] = useState<(0 | 1 | null)[]>(reto.elementos.map(() => null));
  const [revisado, setRevisado] = useState(false);

  function comprobar() {
    setRevisado(true);
    if (reto.elementos.every((e, i) => sel[i] === e.categoria)) {
      vibrar('ok');
      onExito();
    } else {
      vibrar('error');
      onFallo();
    }
  }

  return (
    <View style={{ gap: 10 }}>
      <T style={{ color: colors.muted }}>{reto.instruccion}</T>
      {reto.elementos.map((e, i) => {
        const bien = sel[i] === e.categoria;
        return (
          <Card key={i} style={revisado && sel[i] !== null ? { borderColor: bien ? colors.success : colors.error } : undefined}>
            <T style={{ marginBottom: 8 }}>{e.texto}</T>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {reto.categorias.map((c, k) => (
                <Pressable
                  key={k}
                  onPress={() => {
                    setRevisado(false);
                    setSel((s) => s.map((v, j) => (j === i ? (k as 0 | 1) : v)));
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: sel[i] === k }}
                  style={[
                    styles.cat,
                    sel[i] === k && { backgroundColor: k === 0 ? '#14532d' : '#4c0519', borderColor: k === 0 ? colors.success : colors.error },
                  ]}
                >
                  <Text style={{ color: colors.text, fontWeight: '600' }}>{k === 0 ? '✔ ' : '⚠ '}{c}</Text>
                </Pressable>
              ))}
            </View>
            {revisado && bien && <T style={{ fontSize: 12, color: colors.success, marginTop: 6 }}>{e.explicacion}</T>}
          </Card>
        );
      })}
      {revisado && sel.some((s, i) => s !== reto.elementos[i].categoria) && (
        <Mensaje tipo="error" texto="Hay mensajes mal clasificados (marcados en rojo)." />
      )}
      <Button title="COMPROBAR" onPress={comprobar} disabled={sel.some((s) => s === null)} />
    </View>
  );
}

// ─────────────────────────── Ordenar ───────────────────────────
export function RetoOrdenarView({ reto, onFallo, onExito }: Base & { reto: RetoOrdenar }) {
  const revuelto = useMemo(() => {
    const idx = reto.pasos.map((_, i) => i);
    for (let i = idx.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [idx[i], idx[j]] = [idx[j], idx[i]];
    }
    return idx;
  }, [reto]);
  const [orden, setOrden] = useState<number[]>([]);
  const [error, setError] = useState<number | null>(null);

  function tocar(i: number) {
    if (orden.includes(i)) return;
    const nuevo = [...orden, i];
    setOrden(nuevo);
    setError(null);
    if (nuevo.length === reto.pasos.length) {
      const primeroMal = nuevo.findIndex((v, k) => v !== k);
      if (primeroMal === -1) {
        vibrar('ok');
        onExito();
      } else {
        vibrar('error');
        setError(primeroMal);
        onFallo();
      }
    }
  }

  return (
    <View style={{ gap: 10 }}>
      <T style={{ color: colors.muted }}>{reto.instruccion}</T>
      <Label>TU ORDEN</Label>
      {orden.length === 0 && <T style={{ color: colors.muted, fontSize: 13 }}>(toca las tarjetas de abajo)</T>}
      {orden.map((v, k) => (
        <Card key={k} style={error !== null && k >= error ? { borderColor: colors.error } : { borderColor: '#14532d' }}>
          <T>
            <Text style={{ fontFamily: mono, color: colors.primary }}>{k + 1}. </Text>
            {reto.pasos[v]}
          </T>
        </Card>
      ))}
      {error !== null && <Mensaje tipo="error" texto={`El paso ${error + 1} no va ahí. Reinicia e intenta de nuevo.`} />}
      <Label>FASES DISPONIBLES</Label>
      {revuelto
        .filter((i) => !orden.includes(i))
        .map((i) => (
          <Card key={i} onPress={() => tocar(i)} accessibilityLabel={reto.pasos[i]}>
            <T>{reto.pasos[i]}</T>
          </Card>
        ))}
      <Button
        title="REINICIAR ORDEN"
        variant="secondary"
        onPress={() => {
          setOrden([]);
          setError(null);
        }}
      />
    </View>
  );
}

// ─────────────────────────── Terminal ───────────────────────────
export function RetoTerminalView({ reto, onFallo, onExito }: Base & { reto: RetoTerminal }) {
  const [msg, setMsg] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);
  return (
    <View style={{ gap: 10 }}>
      <Card>
        <T style={{ fontSize: 13 }}>
          <Text style={{ color: colors.primary }}>◆ Objetivo: </Text>
          {reto.objetivo}
        </T>
      </Card>
      <TerminalView
        entorno={reto.entorno}
        comandos={reto.comandos}
        onReporte={(texto) => {
          if (reporteCorrecto(texto, reto.respuesta)) {
            vibrar('ok');
            setMsg({ tipo: 'ok', texto: 'Hallazgo confirmado.' });
            onExito();
          } else {
            vibrar('error');
            setMsg({ tipo: 'error', texto: 'Ese no es el hallazgo correcto. Sigue investigando.' });
            onFallo();
          }
        }}
      />
      {msg && <Mensaje tipo={msg.tipo} texto={msg.texto} />}
    </View>
  );
}

// ─────────────────────────── Código ───────────────────────────
export function RetoCodigoView({ reto, onFallo, onExito }: Base & { reto: RetoCodigo }) {
  const [codigo, setCodigo] = useState(reto.codigoInicial);
  const [sel, setSel] = useState({ start: reto.codigoInicial.length, end: reto.codigoInicial.length });
  const [resultado, setResultado] = useState<ReturnType<typeof revisarCodigo> | null>(null);

  function insertar(t: string) {
    const nuevo = codigo.slice(0, sel.start) + t + codigo.slice(sel.end);
    const pos = sel.start + t.length;
    setCodigo(nuevo);
    setSel({ start: pos, end: pos });
  }

  function ejecutar() {
    const r = revisarCodigo(codigo, reto.reglas);
    setResultado(r);
    if (r.every((x) => x.cumple)) {
      vibrar('ok');
      onExito();
    } else {
      vibrar('error');
      onFallo();
    }
  }

  return (
    <View style={{ gap: 10 }}>
      <T style={{ color: colors.muted }}>{reto.instruccion}</T>
      {reto.original && (
        <View style={styles.code}>
          <Mono style={{ color: colors.muted, fontSize: 11 }}>// original (no editable)</Mono>
          <Mono style={{ fontSize: 12 }}>{reto.original}</Mono>
        </View>
      )}
      <View style={[styles.code, { borderColor: colors.primary }]}>
        <Mono style={{ color: colors.muted, fontSize: 11 }}>// tu versión (toca para editar)</Mono>
        <TextInput
          value={codigo}
          onChangeText={setCodigo}
          onSelectionChange={(e) => setSel(e.nativeEvent.selection)}
          multiline
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          textAlignVertical="top"
          style={styles.editor}
          accessibilityLabel="Editor de código"
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }} keyboardShouldPersistTaps="always">
        {reto.teclas.map((t) => (
          <Chip key={t} label={t} onPress={() => insertar(t)} />
        ))}
      </ScrollView>
      {resultado && (
        <Card>
          {resultado.map((r, i) => (
            <T key={i} style={{ color: r.cumple ? colors.success : colors.warning, fontSize: 13, lineHeight: 22 }}>
              {r.cumple ? '✔ ' : '○ '}
              {r.regla.descripcion}
            </T>
          ))}
        </Card>
      )}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Button
          title="↺"
          variant="secondary"
          style={{ flex: 1 }}
          onPress={() => {
            setCodigo(reto.codigoInicial);
            setResultado(null);
          }}
        />
        <Button title="EJECUTAR PRUEBAS" style={{ flex: 3 }} onPress={ejecutar} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 10,
    marginTop: 6,
    minHeight: 44,
  },
  cat: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  code: {
    backgroundColor: colors.terminal,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 10,
    gap: 4,
  },
  editor: {
    color: colors.text,
    fontFamily: mono,
    fontSize: 12.5,
    lineHeight: 19,
    minHeight: 130,
    padding: 0,
  },
});
