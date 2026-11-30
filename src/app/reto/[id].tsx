import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Chip, Header, Screen, T } from '@/components/ui';
import { colors } from '@/components/theme';
import { PistaSheet } from '@/components/PistaSheet';
import {
  RetoClasificarView,
  RetoCodigoView,
  RetoOpcionView,
  RetoOrdenarView,
  RetoTerminalView,
} from '@/components/retos/Retos';
import { misionPorId } from '@/content/misiones';
import { formatoTiempo } from '@/engine/puntuacion';
import { useJuego } from '@/store/useJuego';

/** Pantallas 5, 6 y 7: el reto de la misión (terminal, código, opción, clasificar u ordenar) */
export default function RetoPantalla() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const m = misionPorId(String(id));
  const completarMision = useJuego((s) => s.completarMision);

  const inicio = useRef(Date.now());
  const [seg, setSeg] = useState(0);
  const [pistasVistas, setPistasVistas] = useState(0);
  const [verPistas, setVerPistas] = useState(false);
  const [fallos, setFallos] = useState(0);
  const [terminado, setTerminado] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setSeg((Date.now() - inicio.current) / 1000), 500);
    return () => clearInterval(t);
  }, []);

  if (!m) {
    return (
      <Screen>
        <Header title="RETO" back />
        <T>No se encontró el reto.</T>
      </Screen>
    );
  }

  const onFallo = () => setFallos((f) => f + 1);

  const onExito = async () => {
    if (terminado) return;
    setTerminado(true);
    const segundos = (Date.now() - inicio.current) / 1000;
    const r = await completarMision({ misionId: m.id, pistas: pistasVistas, segundos, fallos });
    setTimeout(() => {
      router.replace({
        pathname: '/resultado/[id]',
        params: {
          id: m.id,
          estrellas: String(r.estrellas),
          xp: String(r.xp),
          tiempo: String(Math.round(segundos)),
          pistas: String(pistasVistas),
          insignias: r.nuevasInsignias.join(','),
          nivel: r.subioNivel ? '1' : '0',
        },
      });
    }, 900);
  };

  const props = { onFallo, onExito };
  const sugerirPista = fallos >= 2 && pistasVistas < m.pistas.length;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <Header
          title={`MISIÓN ${m.id}`}
          subtitle={m.titulo}
          back
          right={<Chip label={`⏱ ${formatoTiempo(seg)}`} color={seg > m.tiempoObjetivo ? colors.warning : colors.primary} />}
        />

        {m.reto.tipo === 'opcion' && <RetoOpcionView reto={m.reto} {...props} />}
        {m.reto.tipo === 'clasificar' && <RetoClasificarView reto={m.reto} {...props} />}
        {m.reto.tipo === 'ordenar' && <RetoOrdenarView reto={m.reto} {...props} />}
        {m.reto.tipo === 'terminal' && <RetoTerminalView reto={m.reto} {...props} />}
        {m.reto.tipo === 'codigo' && <RetoCodigoView reto={m.reto} {...props} />}

        {sugerirPista && (
          <T style={{ color: colors.warning, fontSize: 13, textAlign: 'center' }}>¿Atorado? Una pista puede ayudarte.</T>
        )}
        <Button
          title={`💡 PISTAS (${pistasVistas}/${m.pistas.length})`}
          variant="secondary"
          onPress={() => setVerPistas(true)}
        />
        <T style={{ color: colors.muted, fontSize: 11, textAlign: 'center' }}>
          3 ★ = sin pistas y en menos de {formatoTiempo(m.tiempoObjetivo)} · 2 ★ = máximo 1 pista
        </T>
      </Screen>
      <PistaSheet
        visible={verPistas}
        pistas={m.pistas}
        vistas={pistasVistas}
        onVerSiguiente={() => setPistasVistas((p) => Math.min(p + 1, m.pistas.length))}
        onCerrar={() => setVerPistas(false)}
      />
    </KeyboardAvoidingView>
  );
}
