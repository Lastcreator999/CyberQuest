import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Header, Label, Mono, ProgressBar, Screen, T } from '@/components/ui';
import { colors, mono } from '@/components/theme';
import { INSIGNIAS } from '@/content/insignias';
import { MISIONES } from '@/content/misiones';
import { nivelDesdeXP } from '@/engine/puntuacion';
import { salir } from '@/services/auth';
import { mensajeError, onlineDisponible } from '@/services/supabase';
import { avatarJugador, historiaTerminada, insigniasObtenidas, misionCompletada, nombreJugador, useJuego, xpTotal } from '@/store/useJuego';
import { Avatar } from '@/components/Avatar';
import { useAudio } from '@/services/audio';

/** Pantalla 12: Perfil, insignias, evaluación y ajustes */
export default function Perfil() {
  const s = useJuego();
  const audio = useAudio();
  const [seleccion, setSeleccion] = useState<string | null>(null);
  const [confirmar, setConfirmar] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const xp = xpTotal(s);
  const niv = nivelDesdeXP(xp);
  const obtenidas = insigniasObtenidas(s);
  const hechas = MISIONES.filter((m) => misionCompletada(s, m.id)).length;
  const total = s.stats.victorias + s.stats.derrotas + s.stats.empates;
  const pre = [...s.evaluaciones].reverse().find((e) => e.tipo === 'pre');
  const post = [...s.evaluaciones].reverse().find((e) => e.tipo === 'post');
  const alias = nombreJugador(s);
  const ins = INSIGNIAS.find((i) => i.id === seleccion);

  return (
    <Screen>
      <Header title="PERFIL" />
      <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <Pressable onPress={() => router.push('/agente')} accessibilityRole="button" accessibilityLabel="Editar agente">
          <Avatar avatar={avatarJugador(s)} size={72} />
        </Pressable>
        <View style={{ flex: 1, gap: 4 }}>
          <T style={{ fontWeight: '800', fontSize: 17 }}>{alias}</T>
          <T style={{ color: colors.muted, fontSize: 12 }}>
            Analista Nv {niv.nivel} · {xp.toLocaleString('es-MX')} XP
          </T>
          <ProgressBar value={niv.actual / niv.necesario} />
          <Pressable onPress={() => router.push('/agente')} hitSlop={8}>
            <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '700', marginTop: 2 }}>
              {s.agente || s.sesion ? '✎ Editar agente' : '+ Crear agente'}
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        {[
          [`${hechas}/15`, 'misiones', colors.primary],
          [total ? `${Math.round((s.stats.victorias / total) * 100)}%` : '—', 'victorias', colors.success],
          [`${s.racha}🔥`, 'racha (días)', colors.warning],
        ].map(([v, l, c]) => (
          <Card key={l} style={{ flex: 1, alignItems: 'center' }}>
            <Text style={{ fontFamily: mono, fontSize: 17, fontWeight: '700', color: c }}>{v}</Text>
            <Text style={{ color: colors.muted, fontSize: 10 }}>{l}</Text>
          </Card>
        ))}
      </View>

      <Label>
        INSIGNIAS ({obtenidas.length}/{INSIGNIAS.length}) · toca para ver cómo obtenerlas
      </Label>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {INSIGNIAS.map((i) => {
          const ok = obtenidas.includes(i.id);
          return (
            <Pressable
              key={i.id}
              onPress={() => setSeleccion(seleccion === i.id ? null : i.id)}
              accessibilityRole="button"
              accessibilityLabel={`${i.nombre}${ok ? ', obtenida' : ', bloqueada'}`}
              style={{
                width: '23%',
                alignItems: 'center',
                paddingVertical: 8,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: seleccion === i.id ? colors.primary : ok ? colors.warning : colors.border,
                backgroundColor: colors.surface,
                opacity: ok ? 1 : 0.45,
              }}
            >
              <Text style={{ fontSize: 22 }}>{ok ? i.icono : '🔒'}</Text>
              <Text style={{ color: colors.text, fontSize: 10, marginTop: 2 }} numberOfLines={1}>
                {i.nombre}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {ins && (
        <Card>
          <T>
            <Text style={{ fontWeight: '700' }}>{ins.icono} {ins.nombre}: </Text>
            {ins.criterio}
          </T>
        </Card>
      )}

      <Label>EVALUACIÓN DE CONOCIMIENTOS</Label>
      <Card style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <T>Inicial (pre-test)</T>
          <Mono>{pre ? `${pre.puntaje}%` : '—'}</Mono>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <T>Final (post-test)</T>
          <Mono style={{ color: colors.success }}>{post ? `${post.puntaje}%` : '—'}</Mono>
        </View>
        {pre && post && (
          <T style={{ color: post.puntaje >= pre.puntaje ? colors.success : colors.warning }}>
            Cambio: {post.puntaje - pre.puntaje >= 0 ? '+' : ''}
            {post.puntaje - pre.puntaje} puntos
          </T>
        )}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Button title="Pre-test" variant="secondary" style={{ flex: 1 }} onPress={() => router.push({ pathname: '/evaluacion', params: { tipo: 'pre' } })} />
          <Button
            title="Post-test"
            variant="secondary"
            style={{ flex: 1 }}
            disabled={!historiaTerminada(s)}
            onPress={() => router.push({ pathname: '/evaluacion', params: { tipo: 'post' } })}
          />
        </View>
        {!historiaTerminada(s) && <T style={{ color: colors.muted, fontSize: 11 }}>El post-test se desbloquea al terminar las 15 misiones.</T>}
      </Card>

      <Label>SONIDO</Label>
      <Card style={{ gap: 10 }}>
        {[
          { clave: 'musica' as const, nombre: '🎵 Música 8-bit', valor: audio.musica },
          { clave: 'efectos' as const, nombre: '🔊 Efectos de sonido', valor: audio.efectos },
        ].map((o) => (
          <Pressable
            key={o.clave}
            onPress={() => audio.cambiar({ [o.clave]: !o.valor })}
            accessibilityRole="switch"
            accessibilityState={{ checked: o.valor }}
            style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 40 }}
          >
            <T>{o.nombre}</T>
            <View style={{ width: 48, height: 26, borderRadius: 13, padding: 3, backgroundColor: o.valor ? colors.primary : colors.surface2 }}>
              <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: o.valor ? colors.bg : colors.muted, marginLeft: o.valor ? 22 : 0 }} />
            </View>
          </Pressable>
        ))}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <T style={{ flex: 1, color: colors.muted, fontSize: 12 }}>Volumen de la música</T>
          {[0.15, 0.35, 0.6, 0.9].map((v, i) => (
            <Pressable
              key={v}
              onPress={() => audio.cambiar({ volMusica: v, musica: true })}
              accessibilityLabel={`Volumen ${i + 1} de 4`}
              style={{
                width: 14,
                height: 10 + i * 6,
                borderRadius: 3,
                alignSelf: 'flex-end',
                backgroundColor: audio.volMusica >= v ? colors.primary : colors.surface2,
              }}
            />
          ))}
        </View>
      </Card>

      <Label>CUENTA Y AJUSTES</Label>
      {s.sesion ? (
        <Card style={{ gap: 8 }}>
          <T style={{ color: colors.muted, fontSize: 12 }}>Conectado como {s.sesion.email}</T>
          <Button
            title={s.sincronizando ? 'SINCRONIZANDO…' : 'SINCRONIZAR PROGRESO'}
            variant="secondary"
            onPress={() =>
              s
                .sincronizar()
                .then(() => setMsg('Progreso sincronizado ✔'))
                .catch((e) => setMsg(mensajeError(e)))
            }
          />
          <Button title="CERRAR SESIÓN" variant="ghost" onPress={() => salir()} />
        </Card>
      ) : (
        onlineDisponible && <Button title="INICIAR SESIÓN / CREAR CUENTA" variant="secondary" onPress={() => router.push('/acceso')} />
      )}
      {msg && <T style={{ color: colors.muted, fontSize: 12 }}>{msg}</T>}
      <Button title="📖 CÓMO JUGAR (MANUAL)" variant="secondary" onPress={() => router.push('/manual')} />
      <Button
        title={confirmar ? '¿SEGURO? TOCA OTRA VEZ PARA BORRAR' : 'REINICIAR PROGRESO LOCAL'}
        variant="ghost"
        onPress={() => {
          if (!confirmar) {
            setConfirmar(true);
            setTimeout(() => setConfirmar(false), 4000);
            return;
          }
          s.reiniciar();
          setConfirmar(false);
          setMsg('Progreso local borrado.');
        }}
      />
      <T style={{ color: colors.muted, fontSize: 11, textAlign: 'center' }}>CyberQuest v1.1 · Proyecto Final de Aplicaciones Móviles</T>
    </Screen>
  );
}
