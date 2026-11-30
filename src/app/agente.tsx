/**
 * Crear / editar agente: alias + avatar pixel-art.
 * Funciona sin internet; si hay cuenta en línea, el avatar también se guarda en Supabase.
 */
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Avatar } from '@/components/Avatar';
import { Button, Card, Header, Label, Screen, T } from '@/components/ui';
import { colors, mono } from '@/components/theme';
import { Avatar as AvatarT, AVATAR_INICIAL, avatarAleatorio, CategoriaAvatar, NOMBRES, OPCIONES } from '@/engine/avatar';
import { efecto } from '@/services/audio';
import { nombreJugador, useJuego } from '@/store/useJuego';

type Pestana = { id: CategoriaAvatar; nombre: string; tipo: 'color' | 'estilo' };

const PESTANAS: Pestana[] = [
  { id: 'peinado', nombre: 'Cabeza', tipo: 'estilo' },
  { id: 'ojos', nombre: 'Ojos', tipo: 'estilo' },
  { id: 'accesorio', nombre: 'Accesorio', tipo: 'estilo' },
  { id: 'ropa', nombre: 'Ropa', tipo: 'estilo' },
  { id: 'piel', nombre: 'Piel', tipo: 'color' },
  { id: 'colorPelo', nombre: 'Color pelo', tipo: 'color' },
  { id: 'colorRopa', nombre: 'Color ropa', tipo: 'color' },
  { id: 'acento', nombre: 'Neón', tipo: 'color' },
  { id: 'fondo', nombre: 'Fondo', tipo: 'color' },
];

const REGEX_ALIAS = /^[A-Za-z0-9_]{3,20}$/;

export default function CrearAgente() {
  const { nuevo } = useLocalSearchParams<{ nuevo?: string }>();
  const s = useJuego();
  const [alias, setAlias] = useState(s.agente?.alias ?? (s.sesion?.alias ?? ''));
  const [avatar, setAvatar] = useState<AvatarT>(s.agente?.avatar ?? s.sesion?.avatar ?? AVATAR_INICIAL);
  const [pestana, setPestana] = useState<Pestana>(PESTANAS[0]);
  const [error, setError] = useState<string | null>(null);

  const aliasBloqueado = !!s.sesion; // con cuenta en línea, el alias es el de la cuenta
  const valido = REGEX_ALIAS.test(alias.trim());

  function elegir(cat: CategoriaAvatar, i: number) {
    efecto('click');
    setAvatar((a) => ({ ...a, [cat]: i }));
  }

  async function guardar() {
    const a = alias.trim();
    if (!REGEX_ALIAS.test(a)) {
      setError('El alias debe tener de 3 a 20 letras, números o guion bajo (sin espacios).');
      return;
    }
    await s.guardarAgente({ alias: a, avatar });
    efecto('logro');
    if (nuevo) router.replace('/historia');
    else router.back();
  }

  const opciones = pestana.tipo === 'color' ? (OPCIONES[pestana.id as 'piel'] as string[]) : (OPCIONES[pestana.id as 'peinado'] as readonly string[]);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <Header title={nuevo ? 'CREA TU AGENTE' : 'EDITAR AGENTE'} subtitle="Tu identidad en la URI-MX" back={!nuevo} />

        <View style={{ alignItems: 'center', gap: 10, marginTop: 4 }}>
          <View
            style={{
              shadowColor: colors.primary,
              shadowOpacity: 0.7,
              shadowRadius: 18,
              elevation: 10,
              borderRadius: 34,
            }}
          >
            <Avatar avatar={avatar} size={150} />
          </View>
          <Text style={{ fontFamily: mono, color: colors.primary, fontSize: 18, fontWeight: '700' }}>
            {alias.trim() || nombreJugador(s)}
          </Text>
          <Button
            title="🎲 ALEATORIO"
            variant="secondary"
            style={{ paddingHorizontal: 28 }}
            onPress={() => {
              efecto('cuenta');
              setAvatar(avatarAleatorio());
            }}
          />
        </View>

        <View>
          <Label>ALIAS DE AGENTE</Label>
          <TextInput
            value={alias}
            onChangeText={(t) => {
              setAlias(t);
              setError(null);
            }}
            editable={!aliasBloqueado}
            maxLength={20}
            placeholder="neo_mx"
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            autoCorrect={false}
            style={{
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: alias && !valido ? colors.error : colors.border,
              borderRadius: 10,
              padding: 12,
              color: aliasBloqueado ? colors.muted : colors.text,
              fontFamily: mono,
            }}
            accessibilityLabel="Alias de agente"
          />
          <T style={{ fontSize: 11, color: colors.muted, marginTop: 4 }}>
            {aliasBloqueado ? 'Usas el alias de tu cuenta en línea.' : '3 a 20 letras, números o guion bajo.'}
          </T>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {PESTANAS.map((p) => (
            <Pressable
              key={p.id}
              onPress={() => setPestana(p)}
              accessibilityRole="tab"
              accessibilityState={{ selected: pestana.id === p.id }}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: pestana.id === p.id ? colors.primary : colors.border,
                backgroundColor: pestana.id === p.id ? '#0c2b36' : colors.surface,
              }}
            >
              <Text style={{ color: pestana.id === p.id ? colors.primary : colors.muted, fontWeight: '700', fontSize: 12 }}>{p.nombre}</Text>
            </Pressable>
          ))}
        </ScrollView>

        <Card style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
          {opciones.map((op, i) => {
            const sel = avatar[pestana.id] === i;
            if (pestana.tipo === 'color') {
              return (
                <Pressable
                  key={op}
                  onPress={() => elegir(pestana.id, i)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: sel }}
                  accessibilityLabel={`Color ${i + 1}`}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    backgroundColor: op,
                    borderWidth: sel ? 3 : 1,
                    borderColor: sel ? colors.primary : colors.border,
                  }}
                />
              );
            }
            return (
              <Pressable
                key={op}
                onPress={() => elegir(pestana.id, i)}
                accessibilityRole="radio"
                accessibilityState={{ selected: sel }}
                accessibilityLabel={NOMBRES[op] ?? op}
                style={{ alignItems: 'center', gap: 4, opacity: sel ? 1 : 0.75 }}
              >
                <Avatar avatar={{ ...avatar, [pestana.id]: i }} size={58} borde={sel} />
                <Text style={{ color: sel ? colors.primary : colors.muted, fontSize: 11 }}>{NOMBRES[op] ?? op}</Text>
              </Pressable>
            );
          })}
        </Card>

        {error && <T style={{ color: colors.error }}>{error}</T>}
        <Button title="GUARDAR AGENTE" onPress={guardar} disabled={!alias.trim()} />
        {nuevo && <Button title="Ahora no" variant="ghost" onPress={() => router.replace('/historia')} />}
      </Screen>
    </KeyboardAvoidingView>
  );
}
