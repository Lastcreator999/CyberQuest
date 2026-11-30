/** Efectos visuales: cursor parpadeante y texto tipo máquina de escribir. */
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, Text, TextStyle } from 'react-native';

/** Cursor "_" que parpadea como en una terminal. */
export function Cursor({ style }: { style?: TextStyle }) {
  const op = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(op, { toValue: 0, duration: 450, useNativeDriver: true }),
        Animated.timing(op, { toValue: 1, duration: 450, useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [op]);
  return <Animated.Text style={[style, { opacity: op }]}>_</Animated.Text>;
}

/**
 * Escribe el texto letra por letra. Si el usuario toca el texto, se completa de inmediato.
 * Respeta la opción "reducir movimiento" del teléfono.
 */
export function TextoTecleado({
  texto,
  activo = true,
  velocidad = 18,
  onTerminar,
  style,
}: {
  texto: string;
  activo?: boolean;
  velocidad?: number;
  onTerminar?: () => void;
  style?: TextStyle;
}) {
  const [n, setN] = useState(activo ? 0 : texto.length);
  const terminado = useRef(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then((r) => {
        if (r) setN(texto.length);
      })
      .catch(() => undefined);
  }, [texto]);

  useEffect(() => {
    if (!activo || n >= texto.length) return;
    const t = setTimeout(() => setN((x) => Math.min(texto.length, x + 2)), velocidad);
    return () => clearTimeout(t);
  }, [activo, n, texto, velocidad]);

  useEffect(() => {
    if (n >= texto.length && !terminado.current && activo) {
      terminado.current = true;
      onTerminar?.();
    }
  }, [n, texto, activo, onTerminar]);

  return (
    <Pressable onPress={() => setN(texto.length)} accessibilityLabel={texto}>
      <Text style={style}>
        {texto.slice(0, activo ? n : texto.length)}
        {activo && n < texto.length ? '▌' : ''}
      </Text>
    </Pressable>
  );
}
