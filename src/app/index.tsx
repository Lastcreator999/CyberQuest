import React from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { Avatar } from '@/components/Avatar';
import { Cursor } from '@/components/Efectos';
import { Button, Mono, Screen, T } from '@/components/ui';
import { colors, mono } from '@/components/theme';
import { AVATAR_BOT, avatarDesdeTexto } from '@/engine/avatar';
import { onlineDisponible } from '@/services/supabase';
import { avatarJugador, nombreJugador, useJuego } from '@/store/useJuego';

/** Pantalla 1: Bienvenida */
export default function Bienvenida() {
  const s = useJuego();
  const tieneIdentidad = !!s.sesion || !!s.agente;

  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 }}>
        <Mono style={{ color: colors.primary, opacity: 0.7, fontSize: 12 }}>[ conexión segura establecida ]</Mono>
        <View
          style={{
            width: 100,
            height: 100,
            borderWidth: 2,
            borderColor: colors.primary,
            borderRadius: 26,
            alignItems: 'center',
            justifyContent: 'center',
            shadowColor: colors.primary,
            shadowOpacity: 0.6,
            shadowRadius: 20,
            elevation: 8,
            backgroundColor: colors.bg,
            flexDirection: 'row',
          }}
        >
          <Text style={{ fontFamily: mono, color: colors.primary, fontSize: 40, fontWeight: '700' }}>&gt;</Text>
          <Cursor style={{ fontFamily: mono, color: colors.primary, fontSize: 40, fontWeight: '700' }} />
        </View>
        <Text style={{ fontFamily: mono, fontSize: 30, fontWeight: '700', color: colors.text }}>
          Cyber<Text style={{ color: colors.primary }}>Quest</Text>
        </Text>
        <T style={{ color: colors.muted, textAlign: 'center' }}>
          Aprende ciberseguridad.{'\n'}Desmantela al Sindicato NULL.
        </T>

        {tieneIdentidad ? (
          <View style={{ alignItems: 'center', gap: 6, marginTop: 8 }}>
            <Avatar avatar={avatarJugador(s)} size={72} />
            <Mono style={{ color: colors.primary }}>{nombreJugador(s)}</Mono>
          </View>
        ) : (
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 8, opacity: 0.9 }}>
            {['neo', 'byte', 'root', 'kali'].map((n) => (
              <Avatar key={n} avatar={n === 'byte' ? AVATAR_BOT : avatarDesdeTexto(n)} size={52} borde={false} />
            ))}
          </View>
        )}
      </View>

      <View style={{ gap: 12, paddingBottom: 24 }}>
        {tieneIdentidad ? (
          <>
            <Button title={`CONTINUAR COMO ${nombreJugador(s).toUpperCase()}`} onPress={() => router.replace('/historia')} />
            <Button title="EDITAR AGENTE" variant="secondary" onPress={() => router.push('/agente')} />
          </>
        ) : (
          <>
            <Button title="CREAR MI AGENTE" onPress={() => router.push({ pathname: '/agente', params: { nuevo: '1' } })} />
            {onlineDisponible && <Button title="INICIAR SESIÓN" variant="secondary" onPress={() => router.push('/acceso')} />}
            <Button title="Jugar como invitado" variant="ghost" onPress={() => router.replace('/historia')} />
          </>
        )}
        <Button title="CÓMO JUGAR" variant="ghost" onPress={() => router.push('/manual')} />
        <T style={{ color: colors.muted, fontSize: 11, textAlign: 'center' }}>
          Todos los retos ocurren en un entorno simulado.{'\n'}Hackear sin permiso es delito.
        </T>
      </View>
    </Screen>
  );
}
