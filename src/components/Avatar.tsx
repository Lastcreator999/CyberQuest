import React, { memo, useMemo } from 'react';
import { View } from 'react-native';
import { Avatar as AvatarT, fondoDe, generarPixeles } from '@/engine/avatar';
import { colors } from './theme';

/**
 * Dibuja un avatar pixel-art. Une los píxeles iguales de cada fila
 * para usar pocas vistas y que se dibuje rápido incluso en listas.
 */
function AvatarPixel({ avatar, size = 48, borde = true }: { avatar: AvatarT; size?: number; borde?: boolean }) {
  const filas = useMemo(() => {
    const g = generarPixeles(avatar);
    return g.map((fila) => {
      const tramos: { color: string | null; ancho: number }[] = [];
      for (const c of fila) {
        const u = tramos[tramos.length - 1];
        if (u && u.color === c) u.ancho++;
        else tramos.push({ color: c, ancho: 1 });
      }
      return tramos;
    });
  }, [avatar]);

  const px = size / 12;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Avatar del agente"
      style={{
        width: size,
        height: size,
        backgroundColor: fondoDe(avatar),
        borderRadius: size * 0.22,
        overflow: 'hidden',
        borderWidth: borde ? Math.max(1, size / 40) : 0,
        borderColor: colors.primary,
      }}
    >
      {filas.map((tramos, y) => (
        <View key={y} style={{ flexDirection: 'row', height: px }}>
          {tramos.map((t, i) => (
            <View key={i} style={{ width: px * t.ancho, height: px, backgroundColor: t.color ?? 'transparent' }} />
          ))}
        </View>
      ))}
    </View>
  );
}

export const Avatar = memo(AvatarPixel);
