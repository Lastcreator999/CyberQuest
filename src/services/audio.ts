/**
 * Música y efectos de sonido 8-bit (expo-audio).
 *
 * ¿Quieres cambiar una canción o un efecto? Reemplaza el archivo en assets/audio/...
 * con el MISMO nombre, o cambia la ruta del require() aquí abajo.
 * Usa .mp3 (o .m4a/.wav): iPhone no reproduce .ogg.
 */
import { AppState, Platform } from 'react-native';
import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { create } from 'zustand';
import { kvGet, kvSet } from '@/db/db';

// ─────────── Archivos de audio (edita aquí si cambias nombres) ───────────
const MUSICA = {
  menu: require('../../assets/audio/musica/menu.mp3'),
  mision: require('../../assets/audio/musica/mision.mp3'),
  duelo: require('../../assets/audio/musica/duelo.mp3'),
};

const EFECTOS = {
  click: require('../../assets/audio/sfx/click.mp3'),
  correcto: require('../../assets/audio/sfx/correcto.mp3'),
  error: require('../../assets/audio/sfx/error.mp3'),
  logro: require('../../assets/audio/sfx/logro.mp3'),
  cuenta: require('../../assets/audio/sfx/cuenta.mp3'),
  flag: require('../../assets/audio/sfx/flag.mp3'),
};

export type Pista = keyof typeof MUSICA;
export type Efecto = keyof typeof EFECTOS;

type ConfigAudio = { musica: boolean; efectos: boolean; volMusica: number; volEfectos: number };
const CONFIG_INICIAL: ConfigAudio = { musica: true, efectos: true, volMusica: 0.35, volEfectos: 0.8 };

// ─────────── Estado de la configuración (se guarda en SQLite) ───────────
type EstadoAudio = ConfigAudio & {
  cargar: () => Promise<void>;
  cambiar: (c: Partial<ConfigAudio>) => Promise<void>;
};

export const useAudio = create<EstadoAudio>((set, get) => ({
  ...CONFIG_INICIAL,
  cargar: async () => {
    const c = await kvGet<ConfigAudio>('audio', CONFIG_INICIAL);
    set({ ...CONFIG_INICIAL, ...c });
    aplicar();
  },
  cambiar: async (c) => {
    set(c);
    const { musica, efectos, volMusica, volEfectos } = get();
    await kvSet('audio', { musica, efectos, volMusica, volEfectos });
    aplicar();
  },
}));

// ─────────── Reproductores ───────────
const jugadoresMusica: Partial<Record<Pista, AudioPlayer>> = {};
const jugadoresEfecto: Partial<Record<Efecto, AudioPlayer>> = {};
let pistaActual: Pista | null = null;
let enPrimerPlano = true;
let modoListo = false;

async function prepararModo() {
  if (modoListo) return;
  modoListo = true;
  try {
    await setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers', shouldPlayInBackground: false });
  } catch {
    /* algunos dispositivos o la web no lo soportan */
  }
}

function musicaDe(p: Pista): AudioPlayer {
  if (!jugadoresMusica[p]) {
    const j = createAudioPlayer(MUSICA[p]);
    j.loop = true;
    jugadoresMusica[p] = j;
  }
  return jugadoresMusica[p]!;
}

function aplicar() {
  const { musica, volMusica } = useAudio.getState();
  for (const [p, j] of Object.entries(jugadoresMusica) as [Pista, AudioPlayer][]) {
    j.volume = volMusica;
    if (p !== pistaActual || !musica || !enPrimerPlano) j.pause();
  }
  if (pistaActual && musica && enPrimerPlano) {
    try {
      const j = musicaDe(pistaActual);
      j.volume = volMusica;
      j.play();
    } catch {
      /* en la web el navegador bloquea el audio hasta que el usuario toca la pantalla */
    }
  }
}

/** Cambia la música de fondo (no la reinicia si ya está sonando). */
export function reproducirMusica(p: Pista) {
  prepararModo();
  if (pistaActual === p) {
    aplicar();
    return;
  }
  pistaActual = p;
  aplicar();
}

/** Reproduce un efecto de sonido corto. */
export function efecto(e: Efecto) {
  const { efectos, volEfectos } = useAudio.getState();
  if (!efectos) return;
  try {
    prepararModo();
    if (!jugadoresEfecto[e]) jugadoresEfecto[e] = createAudioPlayer(EFECTOS[e]);
    const j = jugadoresEfecto[e]!;
    j.volume = volEfectos;
    j.seekTo(0).catch(() => undefined);
    j.play();
  } catch {
    /* sin audio disponible: se ignora */
  }
}

// Pausa la música cuando la app pasa a segundo plano
AppState.addEventListener('change', (estado) => {
  enPrimerPlano = estado === 'active';
  aplicar();
});

// En la web, el primer toque desbloquea el audio
const doc = (globalThis as { document?: { addEventListener: (t: string, f: () => void) => void; removeEventListener: (t: string, f: () => void) => void } }).document;
if (Platform.OS === 'web' && doc) {
  const desbloquear = () => {
    aplicar();
    doc.removeEventListener('pointerdown', desbloquear);
  };
  doc.addEventListener('pointerdown', desbloquear);
}
