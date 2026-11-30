import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Button, T } from './ui';
import { colors, mono } from './theme';
import { COSTO_PISTA } from '@/engine/puntuacion';

type Props = {
  visible: boolean;
  pistas: string[];
  vistas: number;
  onVerSiguiente: () => void;
  onCerrar: () => void;
};

/** Hoja inferior con pistas graduadas (cada una cuesta XP). */
export function PistaSheet({ visible, pistas, vistas, onVerSiguiente, onCerrar }: Props) {
  const quedan = pistas.length - vistas;
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onCerrar}>
      <Pressable style={styles.fondo} onPress={onCerrar} accessibilityLabel="Cerrar pistas" />
      <View style={styles.hoja}>
        <View style={styles.agarre} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ color: colors.warning, fontWeight: '800', fontSize: 15 }}>💡 Pistas ({vistas}/{pistas.length})</Text>
          <Text style={{ color: colors.muted, fontFamily: mono, fontSize: 12 }}>-{COSTO_PISTA} XP c/u</Text>
        </View>
        {vistas === 0 && <T style={{ color: colors.muted }}>Usar pistas reduce tu XP y tus estrellas. ¿Quieres ver la primera?</T>}
        {pistas.slice(0, vistas).map((p, i) => (
          <View key={i} style={styles.pista}>
            <T>
              <Text style={{ color: colors.warning, fontWeight: '700' }}>Pista {i + 1}: </Text>
              {p}
            </T>
          </View>
        ))}
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
          {quedan > 0 && (
            <Button title={vistas === 0 ? 'VER PISTA 1' : `VER PISTA ${vistas + 1}`} variant="secondary" style={{ flex: 1 }} onPress={onVerSiguiente} />
          )}
          <Button title="ENTENDIDO" style={{ flex: 1 }} onPress={onCerrar} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)' },
  hoja: {
    backgroundColor: colors.surface,
    borderTopWidth: 2,
    borderTopColor: colors.warning,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 18,
    paddingBottom: 34,
    gap: 10,
  },
  agarre: { width: 40, height: 4, backgroundColor: colors.surface2, borderRadius: 2, alignSelf: 'center' },
  pista: { backgroundColor: colors.terminal, borderRadius: 10, padding: 10, borderWidth: 1, borderColor: colors.border },
});
