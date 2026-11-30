import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors, mono, radius, space } from './theme';
import { efecto } from '@/services/audio';

/** Contenedor de pantalla con fondo oscuro y márgenes seguros. */
export function Screen({
  children,
  scroll = true,
  padded = true,
}: {
  children: React.ReactNode;
  scroll?: boolean;
  padded?: boolean;
}) {
  const inner = padded ? styles.padded : undefined;
  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      {scroll ? (
        <ScrollView contentContainerStyle={[inner, { paddingBottom: 32 }]} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, inner]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

/** Encabezado con título monoespaciado y botón de regresar opcional. */
export function Header({
  title,
  subtitle,
  back = false,
  right,
}: {
  title: string;
  subtitle?: string;
  back?: boolean;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.header}>
      <View style={{ flex: 1 }}>
        <Pressable
          disabled={!back}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/historia'))}
          accessibilityRole={back ? 'button' : 'header'}
          accessibilityLabel={back ? `Regresar. ${title}` : title}
          hitSlop={12}
        >
          <Text style={styles.headerTitle}>
            {back ? '< ' : ''}
            {title}
          </Text>
        </Pressable>
        {subtitle ? <Text style={styles.headerSub}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

type BtnProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
};

export function Button({ title, onPress, variant = 'primary', disabled, loading, style }: BtnProps) {
  const isPrimary = variant === 'primary';
  return (
    <Pressable
      onPress={() => {
        efecto('click');
        onPress();
      }}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={title}
      style={({ pressed }) => [
        styles.btn,
        isPrimary ? styles.btnPrimary : variant === 'secondary' ? styles.btnSecondary : styles.btnGhost,
        (disabled || loading) && { opacity: 0.45 },
        pressed && { opacity: 0.8 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? colors.bg : colors.primary} />
      ) : (
        <Text style={[styles.btnText, { color: isPrimary ? colors.bg : colors.primary }]}>{title}</Text>
      )}
    </Pressable>
  );
}

export function Card({
  children,
  style,
  onPress,
  accessibilityLabel,
}: {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        style={({ pressed }) => [styles.card, style as ViewStyle, pressed && { opacity: 0.85 }]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, style as ViewStyle]}>{children}</View>;
}

export function Chip({
  label,
  onPress,
  color = colors.primary,
}: {
  label: string;
  onPress?: () => void;
  color?: string;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      style={({ pressed }) => [styles.chip, pressed && { opacity: 0.7 }]}
      hitSlop={6}
    >
      <Text style={[styles.chipText, { color }]}>{label}</Text>
    </Pressable>
  );
}

export function ProgressBar({ value, color = colors.primary, height = 6 }: { value: number; color?: string; height?: number }) {
  const pct = Math.max(0, Math.min(1, value));
  return (
    <View style={[styles.barBg, { height, borderRadius: height / 2 }]}>
      <View style={{ width: `${pct * 100}%`, height: '100%', backgroundColor: color, borderRadius: height / 2 }} />
    </View>
  );
}

export function Label({ children, style }: { children: React.ReactNode; style?: TextStyle }) {
  return <Text style={[styles.label, style]}>{children}</Text>;
}

export function T({ children, style }: { children: React.ReactNode; style?: TextStyle | TextStyle[] }) {
  return <Text style={[styles.text, style as TextStyle]}>{children}</Text>;
}

export function Mono({ children, style }: { children: React.ReactNode; style?: TextStyle | TextStyle[] }) {
  return <Text style={[styles.mono, style as TextStyle]}>{children}</Text>;
}

/** Aviso de entorno simulado (aparece en varias pantallas). */
export function AvisoLegal() {
  return (
    <Card style={{ backgroundColor: '#1c1407', borderColor: '#713f12' }}>
      <T style={{ fontSize: 12, color: colors.muted }}>
        <Text style={{ color: colors.warning, fontWeight: '700' }}>⚠ Entorno simulado. </Text>
        Usar estas técnicas en sistemas reales sin permiso del dueño es delito (Código Penal Federal, art. 211 bis).
      </T>
    </Card>
  );
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  padded: { paddingHorizontal: space.lg, paddingTop: space.sm, gap: space.md },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: space.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.surface2,
    marginBottom: space.xs,
  },
  headerTitle: { fontFamily: mono, color: colors.primary, fontWeight: '700', fontSize: 16, letterSpacing: 0.5 },
  headerSub: { color: colors.muted, fontSize: 12, marginTop: 2 },
  btn: { minHeight: 46, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.lg },
  btnPrimary: { backgroundColor: colors.primary },
  btnSecondary: { borderWidth: 1.5, borderColor: colors.primary },
  btnGhost: {},
  btnText: { fontWeight: '800', fontSize: 14, letterSpacing: 0.5 },
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: space.md,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 6,
    minHeight: 32,
    justifyContent: 'center',
  },
  chipText: { fontFamily: mono, fontSize: 12 },
  barBg: { backgroundColor: colors.surface2, overflow: 'hidden', width: '100%' },
  label: { color: colors.muted, fontSize: 12, fontWeight: '700', letterSpacing: 0.8, marginTop: space.xs },
  text: { color: colors.text, fontSize: 14, lineHeight: 20 },
  mono: { color: colors.text, fontFamily: mono, fontSize: 13 },
});
