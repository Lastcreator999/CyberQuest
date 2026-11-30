import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Button, Card, Header, Mono, Screen, T } from '@/components/ui';
import { colors, mono } from '@/components/theme';
import { MISIONES } from '@/content/misiones';
import { formatoTiempo } from '@/engine/puntuacion';
import { FilaRanking, obtenerRanking } from '@/services/arenaOnline';
import { mensajeError, onlineDisponible } from '@/services/supabase';
import { useJuego } from '@/store/useJuego';
import { Avatar } from '@/components/Avatar';
import { avatarDesdeTexto } from '@/engine/avatar';

/** Pantalla 11: Tablas de clasificación */
export default function Ranking() {
  const s = useJuego();
  const [tab, setTab] = useState<'xp' | 'arena' | 'local'>(s.sesion ? 'xp' : 'local');
  const [filas, setFilas] = useState<FilaRanking[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    if (tab === 'local' || !s.sesion) return;
    setCargando(true);
    setError(null);
    try {
      setFilas(await obtenerRanking(tab, s.sesion.userId));
    } catch (e) {
      setError(mensajeError(e));
    } finally {
      setCargando(false);
    }
  }, [tab, s.sesion]);

  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  const tabs: { id: typeof tab; nombre: string }[] = [
    { id: 'xp', nombre: 'Global XP' },
    { id: 'arena', nombre: 'Arena' },
    { id: 'local', nombre: 'Mis récords' },
  ];

  const podio = filas.slice(0, 3);

  return (
    <Screen>
      <Header title="CLASIFICACIÓN" />
      <View style={{ flexDirection: 'row', backgroundColor: colors.surface, borderRadius: 10, padding: 3 }}>
        {tabs.map((t) => (
          <Pressable
            key={t.id}
            onPress={() => setTab(t.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: tab === t.id }}
            style={{ flex: 1, padding: 9, borderRadius: 8, alignItems: 'center', backgroundColor: tab === t.id ? colors.surface2 : 'transparent' }}
          >
            <Text style={{ color: tab === t.id ? colors.primary : colors.muted, fontWeight: '700', fontSize: 12 }}>{t.nombre}</Text>
          </Pressable>
        ))}
      </View>

      {tab !== 'local' && !s.sesion && (
        <Card style={{ gap: 10 }}>
          <T>
            {onlineDisponible
              ? 'Inicia sesión para ver la clasificación global y competir con otros agentes.'
              : 'La clasificación global necesita el modo en línea (Supabase). Mientras tanto, revisa "Mis récords".'}
          </T>
          {onlineDisponible && <Button title="INICIAR SESIÓN" onPress={() => router.push('/acceso')} />}
        </Card>
      )}

      {tab !== 'local' && s.sesion && (
        <>
          {cargando && <ActivityIndicator color={colors.primary} />}
          {error && <T style={{ color: colors.error }}>{error}</T>}
          {podio.length > 0 && (
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 130 }}>
              {[1, 0, 2].map((i) => {
                const f = podio[i];
                if (!f) return <View key={i} style={{ flex: 1 }} />;
                const alto = [90, 65, 50][i];
                const c = [colors.warning, '#cbd5e1', '#d97706'][i];
                return (
                  <View key={i} style={{ flex: 1, alignItems: 'center' }}>
                    {i === 0 && <Text style={{ color: colors.warning }}>♛</Text>}
                    <Avatar avatar={f.avatar ?? avatarDesdeTexto(f.alias)} size={i === 0 ? 46 : 38} />
                    <Mono style={{ fontSize: 11, color: i === 0 ? colors.warning : colors.text }}>{f.alias}</Mono>
                    <View
                      style={{
                        width: '100%',
                        height: alto,
                        marginTop: 4,
                        borderTopLeftRadius: 8,
                        borderTopRightRadius: 8,
                        backgroundColor: i === 0 ? '#422006' : colors.surface2,
                        borderWidth: i === 0 ? 1 : 0,
                        borderColor: colors.warning,
                        alignItems: 'center',
                        paddingTop: 6,
                      }}
                    >
                      <Text style={{ color: c, fontWeight: '800' }}>{i + 1}</Text>
                      <Mono style={{ fontSize: 11, color: colors.muted }}>{f.valor}</Mono>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
          {filas.slice(3).map((f, i) => (
            <Card
              key={f.alias}
              style={[{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9 }, f.esYo ? { borderColor: colors.primary, backgroundColor: '#0c2b36' } : {}]}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={{ color: colors.muted }}>{i + 4}.</Text>
                <Avatar avatar={f.avatar ?? avatarDesdeTexto(f.alias)} size={26} borde={false} />
                <T>
                  {f.alias}
                  {f.esYo ? ' (tú)' : ''}
                </T>
              </View>
              <Mono style={{ color: f.esYo ? colors.primary : colors.text }}>{f.valor.toLocaleString('es-MX')}</Mono>
            </Card>
          ))}
          {!cargando && filas.length === 0 && !error && <T style={{ color: colors.muted }}>Aún no hay jugadores en la clasificación.</T>}
        </>
      )}

      {tab === 'local' && (
        <>
          <T style={{ color: colors.muted, fontSize: 12 }}>Tus mejores resultados por misión (guardados en tu teléfono).</T>
          {MISIONES.map((m) => {
            const p = s.progreso[m.id];
            return (
              <Card key={m.id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, opacity: p ? 1 : 0.5 }}>
                <T style={{ flex: 1 }}>
                  <Text style={{ fontFamily: mono, color: colors.primary }}>{m.id} </Text>
                  {m.titulo}
                </T>
                <Mono style={{ color: colors.warning }}>
                  {p ? `${'★'.repeat(p.estrellas)}${'☆'.repeat(3 - p.estrellas)} ${formatoTiempo(p.mejor_tiempo)}` : '—'}
                </Mono>
              </Card>
            );
          })}
        </>
      )}
    </Screen>
  );
}
