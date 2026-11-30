import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { ScrollViewInstance, TextInputInstance } from 'react-native';
import { TerminalSimulada, LineaSalida } from '@/engine/terminal';
import { EntornoSimulado } from '@/engine/tipos';
import { Chip } from '../ui';
import { colors, mono } from '../theme';

type Props = {
  entorno: EntornoSimulado;
  comandos: string[];
  /** Se llama cuando el jugador usa "reportar". */
  onReporte?: (texto: string) => void;
  alto?: number;
  /** Cambia esta llave para reiniciar la terminal (por ejemplo, en cada ronda). */
  reinicio?: string;
};

const colorTipo: Record<NonNullable<LineaSalida['tipo']>, string> = {
  normal: colors.text,
  ok: colors.success,
  error: colors.error,
  aviso: colors.warning,
  tenue: colors.muted,
  prompt: colors.success,
};

export function TerminalView({ entorno, comandos, onReporte, alto = 300, reinicio }: Props) {
  const term = useMemo(() => new TerminalSimulada(entorno, comandos), [entorno, comandos, reinicio]);
  const [lineas, setLineas] = useState<LineaSalida[]>([]);
  const [entrada, setEntrada] = useState('');
  const [historial, setHistorial] = useState<string[]>([]);
  const scroll = useRef<ScrollViewInstance>(null);
  const input = useRef<TextInputInstance>(null);

  useEffect(() => {
    setLineas([
      { texto: `Conectado a ${entorno.host} (entorno simulado).`, tipo: 'tenue' },
      { texto: 'Escribe "ayuda" para ver los comandos.', tipo: 'tenue' },
    ]);
    setEntrada('');
  }, [term, entorno.host]);

  const prompt = () => `agente@${term.host}:${term.cwd}$`;

  function ejecutar(cmd: string) {
    const linea = cmd.trim();
    if (!linea) return;
    const p = prompt();
    const r = term.ejecutar(linea);
    setHistorial((h) => [...h, linea]);
    if (r.limpiar) {
      setLineas([]);
    } else {
      setLineas((l) => [...l, { texto: `${p} ${linea}`, tipo: 'prompt' }, ...r.lineas]);
    }
    setEntrada('');
    if (r.reporte !== undefined) onReporte?.(r.reporte);
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 30);
  }

  function chip(c: string) {
    if (c === 'ayuda' || c === 'ls' || c === 'pwd' || c === 'clear') {
      ejecutar(c);
      return;
    }
    setEntrada((e) => (e.trim() ? e + ' ' + c : c + ' '));
    input.current?.focus();
  }

  return (
    <View>
      <View style={[styles.term, { height: alto }]}>
        <ScrollView ref={scroll} onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: false })}>
          {lineas.map((l, i) => (
            <Text key={i} selectable style={[styles.linea, { color: colorTipo[l.tipo ?? 'normal'] }]}>
              {l.texto}
            </Text>
          ))}
        </ScrollView>
      </View>
      <View style={styles.entradaFila}>
        <Text style={styles.signo}>$</Text>
        <TextInput
          ref={input}
          value={entrada}
          onChangeText={setEntrada}
          onSubmitEditing={() => ejecutar(entrada)}
          placeholder="escribe un comando…"
          placeholderTextColor={colors.muted}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          returnKeyType="send"
          submitBehavior="submit"
          style={styles.input}
          accessibilityLabel="Entrada de la terminal"
        />
        <Pressable onPress={() => ejecutar(entrada)} style={styles.enviar} accessibilityRole="button" accessibilityLabel="Ejecutar comando">
          <Text style={{ color: colors.bg, fontWeight: '800' }}>⏎</Text>
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingTop: 8 }}>
        {historial.length > 0 && <Chip label="↑ último" onPress={() => setEntrada(historial[historial.length - 1])} color={colors.warning} />}
        {comandos.map((c) => (
          <Chip key={c} label={c} onPress={() => chip(c)} />
        ))}
        <Chip label="|" onPress={() => setEntrada((e) => e + ' | ')} />
        <Chip label="/" onPress={() => setEntrada((e) => e + '/')} />
        <Chip label="clear" onPress={() => ejecutar('clear')} color={colors.muted} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  term: {
    backgroundColor: colors.terminal,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 10,
  },
  linea: { fontFamily: mono, fontSize: 12, lineHeight: 18 },
  entradaFila: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 10,
    paddingLeft: 10,
  },
  signo: { fontFamily: mono, color: colors.success, marginRight: 6 },
  input: {
    flex: 1,
    color: colors.text,
    fontFamily: mono,
    fontSize: 13,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
  },
  enviar: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    alignSelf: 'stretch',
    justifyContent: 'center',
    borderTopRightRadius: 9,
    borderBottomRightRadius: 9,
  },
});
