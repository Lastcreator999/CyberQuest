import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Header, Label, Screen, T } from '@/components/ui';
import { colors } from '@/components/theme';
import { entrar, registrar } from '@/services/auth';
import { mensajeError, onlineDisponible } from '@/services/supabase';
import { useJuego } from '@/store/useJuego';

function fuerza(clave: string) {
  let p = 0;
  if (clave.length >= 12) p++;
  if (/[A-Z]/.test(clave) && /[a-z]/.test(clave)) p++;
  if (/\d/.test(clave)) p++;
  if (/[^A-Za-z0-9]/.test(clave)) p++;
  return p;
}

/** Pantalla 2: Registro / inicio de sesión */
export default function Acceso() {
  const [modo, setModo] = useState<'entrar' | 'registro'>('entrar');
  const [alias, setAlias] = useState(useJuego.getState().agente?.alias ?? '');
  const [email, setEmail] = useState('');
  const [clave, setClave] = useState('');
  const [ver, setVer] = useState(false);
  const [acepto, setAcepto] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const actualizarSesion = useJuego((s) => s.actualizarSesion);
  const f = fuerza(clave);

  async function enviar() {
    setError(null);
    setCargando(true);
    try {
      if (modo === 'registro') await registrar(email.trim(), clave, alias.trim());
      else await entrar(email.trim(), clave);
      await actualizarSesion();
      router.replace('/historia');
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  }

  const campo = (props: React.ComponentProps<typeof TextInput>) => (
    <TextInput
      placeholderTextColor={colors.muted}
      autoCapitalize="none"
      autoCorrect={false}
      style={{
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 10,
        padding: 12,
        color: colors.text,
        fontSize: 14,
      }}
      {...props}
    />
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <Header title="ACCESO" subtitle="Crea tu identidad de agente" back />
        {!onlineDisponible && (
          <Card style={{ borderColor: colors.warning }}>
            <T>El modo en línea no está configurado. Puedes jugar como invitado; consulta GUIA_INSTALACION.md para activar Supabase.</T>
          </Card>
        )}
        <View style={{ flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 10, padding: 3 }}>
          {(['entrar', 'registro'] as const).map((m) => (
            <Pressable
              key={m}
              onPress={() => setModo(m)}
              accessibilityRole="tab"
              accessibilityState={{ selected: modo === m }}
              style={{ flex: 1, padding: 10, borderRadius: 8, alignItems: 'center', backgroundColor: modo === m ? colors.surface2 : 'transparent' }}
            >
              <Text style={{ color: modo === m ? colors.primary : colors.muted, fontWeight: '700' }}>
                {m === 'entrar' ? 'Entrar' : 'Registrarme'}
              </Text>
            </Pressable>
          ))}
        </View>

        {modo === 'registro' && (
          <View>
            <Label>Alias de agente</Label>
            {campo({ value: alias, onChangeText: setAlias, placeholder: 'neo_mx', maxLength: 20 })}
          </View>
        )}
        <View>
          <Label>Correo electrónico</Label>
          {campo({ value: email, onChangeText: setEmail, placeholder: 'tu@correo.com', keyboardType: 'email-address' })}
        </View>
        <View>
          <Label>Contraseña</Label>
          <View>
            {campo({ value: clave, onChangeText: setClave, placeholder: '12 caracteres o más', secureTextEntry: !ver })}
            <Pressable onPress={() => setVer(!ver)} style={{ position: 'absolute', right: 12, top: 12 }} accessibilityLabel="Mostrar contraseña">
              <Text style={{ color: colors.muted }}>{ver ? '🙈' : '👁'}</Text>
            </Pressable>
          </View>
          {modo === 'registro' && clave.length > 0 && (
            <>
              <View style={{ flexDirection: 'row', gap: 4, marginTop: 6 }}>
                {[0, 1, 2, 3].map((i) => (
                  <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i < f ? (f >= 3 ? colors.success : colors.warning) : colors.surface2 }} />
                ))}
              </View>
              <T style={{ fontSize: 11, color: f >= 3 ? colors.success : colors.warning }}>
                {f >= 3 ? 'Contraseña fuerte' : 'Usa 12+ caracteres, mayúsculas, números y símbolos'}
              </T>
            </>
          )}
        </View>

        {modo === 'registro' && (
          <Card onPress={() => setAcepto(!acepto)} style={{ flexDirection: 'row', gap: 8 }} accessibilityLabel="Aceptar aviso de privacidad">
            <Text style={{ color: colors.primary }}>{acepto ? '☑' : '☐'}</Text>
            <T style={{ flex: 1, fontSize: 12, color: colors.muted }}>
              Acepto el aviso de privacidad (solo se guarda alias, correo y resultados del juego) y el código de ética del agente.
            </T>
          </Card>
        )}

        {error && (
          <Card style={{ borderColor: colors.error }}>
            <T style={{ color: colors.error }}>{error}</T>
          </Card>
        )}

        <Button
          title={modo === 'registro' ? 'CREAR CUENTA' : 'ENTRAR'}
          onPress={enviar}
          loading={cargando}
          disabled={!onlineDisponible || !email || !clave || (modo === 'registro' && (!alias || !acepto))}
        />
        <T style={{ textAlign: 'center', color: colors.muted, fontSize: 12 }}>Tu progreso como invitado se conservará y se subirá a tu cuenta.</T>
      </Screen>
    </KeyboardAvoidingView>
  );
}
