/**
 * Pantalla 10: Duelo CTF.
 *  - modo "bot":    contra un rival simulado (sin internet)
 *  - modo "solo":   contrarreloj individual
 *  - modo "online": contra otro jugador usando Supabase (validación en el servidor)
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Chip, Header, Mono, ProgressBar, Screen, T } from '@/components/ui';
import { colors, mono } from '@/components/theme';
import { TerminalView } from '@/components/retos/TerminalView';
import { vibrar } from '@/components/retos/Retos';
import { retoCtfPorId, retosAleatorios } from '@/content/retosCtf';
import { formatoTiempo, puntosRonda } from '@/engine/puntuacion';
import { RetoCTF } from '@/engine/tipos';
import * as Online from '@/services/arenaOnline';
import { mensajeError } from '@/services/supabase';
import { avatarJugador, nombreJugador, useJuego } from '@/store/useJuego';
import { Avatar } from '@/components/Avatar';
import { Avatar as AvatarT, AVATAR_BOT, avatarDesdeTexto } from '@/engine/avatar';
import { efecto } from '@/services/audio';

const DURACION = 100; // segundos por ronda
const RONDAS = 3;
const COMANDOS_CTF = ['ls', 'cd', 'cat', 'grep', 'scan', 'base64', 'conectar', 'ayuda'];

type Fase = 'buscando' | 'cuenta' | 'jugando' | 'fin';

export default function Duelo() {
  const { modo = 'bot' } = useLocalSearchParams<{ modo: 'bot' | 'solo' | 'online' }>();
  return modo === 'online' ? <DueloOnline /> : <DueloLocal modo={modo === 'solo' ? 'solo' : 'bot'} />;
}

// ───────────────────────────── Interfaz común ─────────────────────────────
function Tablero(props: {
  yo: string;
  rival?: string;
  miAvatar: AvatarT;
  suAvatar?: AvatarT;
  misPuntos: number;
  susPuntos?: number;
  ronda: number;
  restante: number;
  reto?: RetoCTF;
  resuelta: boolean;
  intentos: number;
  mensaje: { tipo: 'ok' | 'error' | 'info'; texto: string } | null;
  onEnviar: (flag: string) => void;
  enviando?: boolean;
}) {
  const [flag, setFlag] = useState('');
  const { reto } = props;
  const total = props.misPuntos + (props.susPuntos ?? 0) || 1;

  return (
    <>
      <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Avatar avatar={props.miAvatar} size={40} />
          <View>
            <Mono style={{ color: colors.success, fontSize: 11 }}>{props.yo} (tú)</Mono>
            <Text style={{ fontFamily: mono, fontSize: 24, fontWeight: '700', color: colors.text }}>{props.misPuntos}</Text>
          </View>
        </View>
        {props.rival !== undefined && (
          <>
            <Mono style={{ color: colors.muted }}>VS</Mono>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ alignItems: 'flex-end' }}>
                <Mono style={{ color: colors.accent, fontSize: 11 }}>{props.rival}</Mono>
                <Text style={{ fontFamily: mono, fontSize: 24, fontWeight: '700', color: colors.text }}>{props.susPuntos}</Text>
              </View>
              {props.suAvatar && <Avatar avatar={props.suAvatar} size={40} />}
            </View>
          </>
        )}
      </Card>
      {props.rival !== undefined && (
        <View style={{ flexDirection: 'row', gap: 4 }}>
          <View style={{ flex: Math.max(props.misPuntos, 1) }}>
            <ProgressBar value={1} color={colors.success} />
          </View>
          <View style={{ flex: Math.max(props.susPuntos ?? 0, 1) }}>
            <ProgressBar value={1} color={colors.accent} />
          </View>
        </View>
      )}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <T style={{ color: colors.muted, fontSize: 12 }}>
          Ronda {props.ronda} de {RONDAS} · {reto?.categoria}
        </T>
        <Chip label={`⏱ ${formatoTiempo(props.restante)}`} color={props.restante < 20 ? colors.error : colors.warning} />
      </View>
      {reto && (
        <>
          <Card>
            <T style={{ fontWeight: '700' }}>{reto.titulo}</T>
            <T style={{ fontSize: 13, color: colors.muted }}>{reto.enunciado}</T>
          </Card>
          <TerminalView entorno={reto.entorno} comandos={COMANDOS_CTF} alto={220} reinicio={`${reto.id}-${props.ronda}`} />
          {props.restante < 50 && !props.resuelta && (
            <T style={{ fontSize: 12, color: colors.warning }}>💡 {reto.pista}</T>
          )}
        </>
      )}
      {props.mensaje && (
        <Card style={{ borderColor: props.mensaje.tipo === 'ok' ? colors.success : props.mensaje.tipo === 'error' ? colors.error : colors.border }}>
          <T style={{ color: props.mensaje.tipo === 'ok' ? colors.success : props.mensaje.tipo === 'error' ? colors.error : colors.text }}>
            {props.mensaje.texto}
          </T>
        </Card>
      )}
      {!props.resuelta ? (
        <>
          <TextInput
            value={flag}
            onChangeText={setFlag}
            placeholder="FLAG{...}"
            placeholderTextColor={colors.muted}
            autoCapitalize="none"
            autoCorrect={false}
            spellCheck={false}
            style={{
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: 10,
              padding: 12,
              color: colors.text,
              fontFamily: mono,
            }}
            accessibilityLabel="Escribe la flag"
          />
          <Button
            title={`ENVIAR FLAG (${5 - props.intentos} intentos)`}
            onPress={() => {
              props.onEnviar(flag.trim());
              setFlag('');
            }}
            disabled={!flag.trim() || props.intentos >= 5}
            loading={props.enviando}
          />
        </>
      ) : (
        <Card style={{ borderColor: colors.success }}>
          <T style={{ color: colors.success }}>✔ Ronda resuelta. Esperando la siguiente…</T>
        </Card>
      )}
    </>
  );
}

function Final({ titulo, detalle, color, onOtra }: { titulo: string; detalle: string; color: string; onOtra: () => void }) {
  useEffect(() => {
    efecto(color === colors.error ? 'error' : 'logro');
  }, [color]);
  return (
    <View style={{ gap: 12, marginTop: 20 }}>
      <Mono style={{ color, textAlign: 'center' }}>[ DUELO TERMINADO ]</Mono>
      <Text style={{ color, fontSize: 30, fontWeight: '800', textAlign: 'center' }}>{titulo}</Text>
      <T style={{ textAlign: 'center', color: colors.muted }}>{detalle}</T>
      <Button title="JUGAR OTRA VEZ" onPress={onOtra} />
      <Button title="VOLVER A LA ARENA" variant="secondary" onPress={() => router.replace('/arena')} />
    </View>
  );
}

// ───────────────────────────── Duelo local (bot / contrarreloj) ─────────────────────────────
function DueloLocal({ modo }: { modo: 'bot' | 'solo' }) {
  const registrarDuelo = useJuego((s) => s.registrarDuelo);
  const alias = useJuego((s) => nombreJugador(s));
  const miAvatar = useJuego((s) => avatarJugador(s));
  const [partida, setPartida] = useState(0);
  const retos = useMemo(() => retosAleatorios(RONDAS), [partida]);
  // Tiempo en que el bot resolverá cada ronda (o Infinity si no la resuelve)
  const tiemposBot = useMemo(() => retos.map(() => (Math.random() < 0.8 ? 30 + Math.random() * 65 : Infinity)), [retos]);

  const [fase, setFase] = useState<Fase>('cuenta');
  const [cuenta, setCuenta] = useState(3);
  const [ronda, setRonda] = useState(1);
  const inicioRonda = useRef(Date.now());
  const [restante, setRestante] = useState(DURACION);
  const [yo, setYo] = useState(0);
  const [bot, setBot] = useState(0);
  const [yoResolvi, setYoResolvi] = useState(false);
  const [botResolvio, setBotResolvio] = useState(false);
  const [intentos, setIntentos] = useState(0);
  const [mensaje, setMensaje] = useState<{ tipo: 'ok' | 'error' | 'info'; texto: string } | null>(null);
  const [resultado, setResultado] = useState<'victoria' | 'derrota' | 'empate' | null>(null);
  const cerrando = useRef(false);

  // Cuenta regresiva 3-2-1
  useEffect(() => {
    if (fase !== 'cuenta') return;
    efecto('cuenta');
    if (cuenta <= 0) {
      setFase('jugando');
      inicioRonda.current = Date.now();
      return;
    }
    const t = setTimeout(() => setCuenta((c) => c - 1), 800);
    return () => clearTimeout(t);
  }, [fase, cuenta]);

  const siguienteRonda = useCallback(() => {
    if (ronda >= RONDAS) {
      setFase('fin');
      return;
    }
    setRonda((r) => r + 1);
    setYoResolvi(false);
    setBotResolvio(false);
    setIntentos(0);
    setMensaje(null);
    cerrando.current = false;
    inicioRonda.current = Date.now();
  }, [ronda]);

  const cerrarRonda = useCallback(
    (bonusBot: boolean) => {
      if (cerrando.current) return;
      cerrando.current = true;
      // Si el bot iba a resolver dentro del tiempo, se le cuenta su resultado
      const tb = tiemposBot[ronda - 1];
      if (modo === 'bot' && bonusBot && !botResolvio && tb < DURACION) {
        setBot((b) => b + puntosRonda(DURACION - tb));
      }
      setTimeout(siguienteRonda, 1500);
    },
    [modo, ronda, tiemposBot, botResolvio, siguienteRonda],
  );

  // Reloj de la ronda y comportamiento del bot
  useEffect(() => {
    if (fase !== 'jugando') return;
    const t = setInterval(() => {
      const trans = (Date.now() - inicioRonda.current) / 1000;
      setRestante(Math.max(0, DURACION - trans));
      if (cerrando.current) return;
      const tb = tiemposBot[ronda - 1];
      if (modo === 'bot' && !botResolvio && trans >= tb) {
        setBotResolvio(true);
        setBot((b) => b + puntosRonda(DURACION - tb));
        setMensaje({ tipo: 'info', texto: '🤖 byte_bot resolvió esta ronda.' });
      }
      if (trans >= DURACION) cerrarRonda(false);
    }, 250);
    return () => clearInterval(t);
  }, [fase, ronda, modo, botResolvio, tiemposBot, cerrarRonda]);

  // Si ambos resolvieron, se pasa de ronda
  useEffect(() => {
    if (fase === 'jugando' && yoResolvi && (modo === 'solo' || botResolvio)) cerrarRonda(false);
  }, [fase, yoResolvi, botResolvio, modo, cerrarRonda]);

  // Final
  useEffect(() => {
    if (fase !== 'fin' || resultado) return;
    if (modo === 'solo') {
      setResultado('victoria');
      return;
    }
    const r = yo > bot ? 'victoria' : yo < bot ? 'derrota' : 'empate';
    setResultado(r);
    registrarDuelo(r);
  }, [fase, modo, yo, bot, resultado, registrarDuelo]);

  function enviar(flag: string) {
    const reto = retos[ronda - 1];
    setIntentos((i) => i + 1);
    if (flag === reto.flag) {
      vibrar('ok');
      efecto('flag');
      const pts = puntosRonda(restante);
      setYo((y) => y + pts);
      setYoResolvi(true);
      setMensaje({ tipo: 'ok', texto: `✔ ¡Flag correcta! +${pts} puntos` });
      if (modo === 'bot' && !botResolvio) cerrarRonda(true);
    } else {
      vibrar('error');
      setMensaje({ tipo: 'error', texto: '✕ Flag incorrecta.' });
    }
  }

  function otra() {
    setPartida((p) => p + 1);
    setFase('cuenta');
    setCuenta(3);
    setRonda(1);
    setYo(0);
    setBot(0);
    setYoResolvi(false);
    setBotResolvio(false);
    setIntentos(0);
    setMensaje(null);
    setResultado(null);
    cerrando.current = false;
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <Header title={modo === 'bot' ? 'DUELO DE PRÁCTICA' : 'CONTRARRELOJ'} subtitle={modo === 'bot' ? 'vs byte_bot' : '3 retos individuales'} back />
        {fase === 'cuenta' && (
          <View style={{ alignItems: 'center', marginTop: 60, gap: 10 }}>
            <Mono style={{ color: colors.primary }}>EL DUELO COMIENZA EN</Mono>
            <Text style={{ fontFamily: mono, fontSize: 72, color: colors.text, fontWeight: '700' }}>{Math.max(cuenta, 1)}</Text>
          </View>
        )}
        {fase === 'jugando' && (
          <Tablero
            yo={alias}
            miAvatar={miAvatar}
            suAvatar={modo === 'bot' ? AVATAR_BOT : undefined}
            rival={modo === 'bot' ? 'byte_bot' : undefined}
            misPuntos={yo}
            susPuntos={bot}
            ronda={ronda}
            restante={restante}
            reto={retos[ronda - 1]}
            resuelta={yoResolvi}
            intentos={intentos}
            mensaje={mensaje}
            onEnviar={enviar}
          />
        )}
        {fase === 'fin' && (
          <Final
            titulo={modo === 'solo' ? `${yo} puntos` : resultado === 'victoria' ? '¡VICTORIA!' : resultado === 'derrota' ? 'DERROTA' : 'EMPATE'}
            detalle={modo === 'solo' ? 'Máximo posible: 450 puntos.' : `Tú ${yo} · byte_bot ${bot}`}
            color={resultado === 'derrota' ? colors.error : colors.success}
            onOtra={otra}
          />
        )}
      </Screen>
    </KeyboardAvoidingView>
  );
}

// ───────────────────────────── Duelo en línea (Supabase) ─────────────────────────────
function DueloOnline() {
  const sesion = useJuego((s) => s.sesion);
  const miAvatar = useJuego((s) => avatarJugador(s));
  const registrarDuelo = useJuego((s) => s.registrarDuelo);
  const [fase, setFase] = useState<Fase>('buscando');
  const [espera, setEspera] = useState(0);
  const [duelo, setDuelo] = useState<Online.DueloOnline | null>(null);
  const desfase = useRef(0);
  const [ahora, setAhora] = useState(Date.now());
  const [mensaje, setMensaje] = useState<{ tipo: 'ok' | 'error' | 'info'; texto: string } | null>(null);
  const [intentos, setIntentos] = useState<Record<number, number>>({});
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const finalizado = useRef(false);
  const [intento, setIntento] = useState(0);

  // 1) Búsqueda de rival (máximo 60 s)
  useEffect(() => {
    if (fase !== 'buscando') return;
    let activo = true;
    const t0 = Date.now();
    const buscar = async () => {
      try {
        const id = await Online.buscarDuelo();
        if (!activo) return;
        if (id) {
          desfase.current = await Online.desfaseReloj();
          setDuelo(await Online.obtenerDuelo(id));
          setFase('jugando');
        }
      } catch (e) {
        if (activo) setError(mensajeError(e));
      }
    };
    buscar();
    const t = setInterval(() => {
      const s = (Date.now() - t0) / 1000;
      setEspera(s);
      if (s >= 60) {
        clearInterval(t);
        Online.cancelarBusqueda().catch(() => undefined);
        setError('No se encontró rival en 60 segundos. Prueba el duelo de práctica o el contrarreloj.');
        return;
      }
      buscar();
    }, 2000);
    return () => {
      activo = false;
      clearInterval(t);
    };
  }, [fase, intento]);

  // Al salir de la pantalla mientras se busca, se sale de la cola
  useEffect(
    () => () => {
      Online.cancelarBusqueda().catch(() => undefined);
    },
    [],
  );

  // 2) Tiempo real + respaldo con consultas periódicas
  const recargar = useCallback(async () => {
    if (!duelo) return;
    try {
      setDuelo(await Online.obtenerDuelo(duelo.id));
    } catch {
      /* se reintenta en el siguiente ciclo */
    }
  }, [duelo?.id]);

  useEffect(() => {
    if (!duelo || fase !== 'jugando') return;
    const desuscribir = Online.suscribirDuelo(duelo.id, recargar);
    const poll = setInterval(recargar, 3000);
    const reloj = setInterval(() => setAhora(Date.now()), 250);
    return () => {
      desuscribir();
      clearInterval(poll);
      clearInterval(reloj);
    };
  }, [duelo?.id, fase, recargar]);

  const lado: 'a' | 'b' = duelo && sesion && duelo.jugador_a === sesion.userId ? 'a' : 'b';
  const trans = duelo ? (ahora + desfase.current - new Date(duelo.inicio).getTime()) / 1000 : 0;
  const ronda = Math.min(RONDAS, Math.max(1, Math.floor(trans / DURACION) + 1));
  const restante = Math.max(0, DURACION - (trans - (ronda - 1) * DURACION));
  const reto = duelo ? retoCtfPorId(duelo.retos[ronda - 1]) : undefined;
  const resuelta = !!duelo?.resueltos?.includes(`${lado}${ronda}`);

  // 3) Fin del duelo
  useEffect(() => {
    if (!duelo || fase !== 'jugando' || finalizado.current) return;
    const todo = (duelo.resueltos?.length ?? 0) >= RONDAS * 2;
    if (trans >= DURACION * RONDAS || todo || duelo.estado === 'finalizado') {
      finalizado.current = true;
      Online.finalizarDuelo(duelo.id)
        .then((d) => {
          setDuelo(d);
          setFase('fin');
          const r = !d.ganador ? 'empate' : d.ganador === sesion?.userId ? 'victoria' : 'derrota';
          registrarDuelo(r);
        })
        .catch((e) => {
          finalizado.current = false;
          setError(mensajeError(e));
        });
    }
  }, [duelo, trans, fase, sesion?.userId, registrarDuelo]);

  async function enviar(flag: string) {
    if (!duelo) return;
    setEnviando(true);
    try {
      const r = await Online.enviarFlag(duelo.id, flag);
      setIntentos((i) => ({ ...i, [ronda]: (i[ronda] ?? 0) + 1 }));
      if (r.correcto) {
        vibrar('ok');
        efecto('flag');
        setMensaje({ tipo: 'ok', texto: `✔ ¡Flag correcta! +${r.puntos} puntos` });
      } else {
        vibrar('error');
        setMensaje({ tipo: 'error', texto: `✕ ${r.mensaje ?? 'Flag incorrecta'}` });
      }
      await recargar();
    } catch (e) {
      setMensaje({ tipo: 'error', texto: mensajeError(e) });
    } finally {
      setEnviando(false);
    }
  }

  useEffect(() => setMensaje(null), [ronda]);

  const misPuntos = duelo ? (lado === 'a' ? duelo.puntos_a : duelo.puntos_b) : 0;
  const susPuntos = duelo ? (lado === 'a' ? duelo.puntos_b : duelo.puntos_a) : 0;
  const rival = duelo ? ((lado === 'a' ? duelo.alias_b : duelo.alias_a) ?? 'rival') : 'rival';
  const suAvatar = (duelo && (lado === 'a' ? duelo.avatar_b : duelo.avatar_a)) || avatarDesdeTexto(rival);

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen>
        <Header title="DUELO EN LÍNEA" subtitle={duelo ? `vs ${rival}` : 'Emparejamiento'} back />
        {error && (
          <Card style={{ borderColor: colors.error, gap: 10 }}>
            <T style={{ color: colors.error }}>{error}</T>
            <Button
              title="REINTENTAR"
              variant="secondary"
              onPress={() => {
                setError(null);
                setEspera(0);
                setFase('buscando');
                setIntento((n) => n + 1);
              }}
            />
          </Card>
        )}
        {fase === 'buscando' && !error && (
          <Card style={{ alignItems: 'center', padding: 24, borderColor: colors.primary, gap: 8 }}>
            <Mono style={{ color: colors.primary }}>◎ BUSCANDO RIVAL…</Mono>
            <Text style={{ fontFamily: mono, fontSize: 32, color: colors.text, fontWeight: '700' }}>{formatoTiempo(espera)}</Text>
            <T style={{ color: colors.muted, fontSize: 12, textAlign: 'center' }}>
              Pide a otro jugador que entre a "Duelo en línea" al mismo tiempo.
            </T>
          </Card>
        )}
        {fase === 'jugando' && duelo && trans < 0 && (
          <View style={{ alignItems: 'center', marginTop: 40, gap: 8 }}>
            <Mono style={{ color: colors.primary }}>RIVAL ENCONTRADO: {rival}</Mono>
            <Text style={{ fontFamily: mono, fontSize: 72, color: colors.text, fontWeight: '700' }}>{Math.ceil(-trans)}</Text>
          </View>
        )}
        {fase === 'jugando' && duelo && trans >= 0 && (
          <Tablero
            yo={sesion?.alias ?? 'tú'}
            miAvatar={miAvatar}
            suAvatar={suAvatar}
            rival={rival}
            misPuntos={misPuntos}
            susPuntos={susPuntos}
            ronda={ronda}
            restante={restante}
            reto={reto}
            resuelta={resuelta}
            intentos={intentos[ronda] ?? 0}
            mensaje={mensaje}
            onEnviar={enviar}
            enviando={enviando}
          />
        )}
        {fase === 'fin' && duelo && (
          <Final
            titulo={!duelo.ganador ? 'EMPATE' : duelo.ganador === sesion?.userId ? '¡VICTORIA!' : 'DERROTA'}
            detalle={`Tú ${misPuntos} · ${rival} ${susPuntos}`}
            color={duelo.ganador && duelo.ganador !== sesion?.userId ? colors.error : colors.success}
            onOtra={() => {
              finalizado.current = false;
              setDuelo(null);
              setIntentos({});
              setEspera(0);
              setFase('buscando');
              setIntento((n) => n + 1);
            }}
          />
        )}
      </Screen>
    </KeyboardAvoidingView>
  );
}
