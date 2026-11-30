/**
 * Estado global del jugador (Zustand).
 * La fuente de verdad es la base local (SQLite); este store es una copia en memoria
 * para que las pantallas se actualicen al instante.
 */
import { create } from 'zustand';
import * as DB from '@/db/db';
import { EvaluacionRow, ProgresoRow } from '@/db/tipos';
import { MISIONES } from '@/content/misiones';
import { INSIGNIAS } from '@/content/insignias';
import { calcularEstrellas, calcularXP, nivelDesdeXP } from '@/engine/puntuacion';
import { Sesion, actualizarAvatar, sesionActual } from '@/services/auth';
import { Avatar, avatarDesdeTexto, esAvatar } from '@/engine/avatar';
import { bajarProgreso, subirEvaluacion, subirProgreso } from '@/services/sync';

type Estadisticas = { victorias: number; derrotas: number; empates: number; xpDuelos: number };

/** Perfil local del jugador (funciona sin internet). */
export type Agente = { alias: string; avatar: Avatar };

type Estado = {
  listo: boolean;
  progreso: Record<string, ProgresoRow>;
  stats: Estadisticas;
  racha: number;
  evaluaciones: EvaluacionRow[];
  preTestOmitido: boolean;
  sesion: Sesion | null;
  sincronizando: boolean;
  agente: Agente | null;

  cargar: () => Promise<void>;
  completarMision: (p: { misionId: string; pistas: number; segundos: number; fallos: number }) => Promise<{
    estrellas: number;
    xp: number;
    nuevasInsignias: string[];
    subioNivel: boolean;
  }>;
  registrarDuelo: (r: 'victoria' | 'derrota' | 'empate') => Promise<string[]>;
  guardarEvaluacion: (tipo: 'pre' | 'post', puntaje: number) => Promise<void>;
  omitirPreTest: () => Promise<void>;
  guardarAgente: (a: Agente) => Promise<void>;
  actualizarSesion: () => Promise<void>;
  sincronizar: () => Promise<void>;
  reiniciar: () => Promise<void>;
};

const hoy = () => new Date().toISOString().slice(0, 10);

export const useJuego = create<Estado>((set, get) => ({
  listo: false,
  progreso: {},
  stats: { victorias: 0, derrotas: 0, empates: 0, xpDuelos: 0 },
  racha: 0,
  evaluaciones: [],
  preTestOmitido: false,
  sesion: null,
  sincronizando: false,
  agente: null,

  cargar: async () => {
    await DB.initDB();
    const filas = await DB.getProgreso();
    const stats = await DB.kvGet<Estadisticas>('stats', { victorias: 0, derrotas: 0, empates: 0, xpDuelos: 0 });
    const evaluaciones = await DB.getEvaluaciones();
    const preTestOmitido = await DB.kvGet<boolean>('preTestOmitido', false);
    const guardado = await DB.kvGet<Agente | null>('agente', null);
    const agente = guardado && guardado.alias && esAvatar(guardado.avatar) ? guardado : null;

    // Racha de días seguidos jugando
    const ultimo = await DB.kvGet<string>('ultimoDia', '');
    let racha = await DB.kvGet<number>('racha', 0);
    const ayer = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (ultimo !== hoy()) {
      racha = ultimo === ayer ? racha + 1 : 1;
      await DB.kvSet('racha', racha);
      await DB.kvSet('ultimoDia', hoy());
    }

    let sesion: Sesion | null = null;
    try {
      sesion = await sesionActual();
    } catch {
      sesion = null;
    }

    set({
      listo: true,
      progreso: Object.fromEntries(filas.map((f) => [f.mision_id, f])),
      stats,
      racha,
      evaluaciones,
      preTestOmitido,
      sesion,
      agente,
    });
  },

  completarMision: async ({ misionId, pistas, segundos, fallos }) => {
    const m = MISIONES.find((x) => x.id === misionId)!;
    const antes = get();
    const insigniasAntes = insigniasObtenidas(antes);
    const nivelAntes = nivelDesdeXP(xpTotal(antes)).nivel;

    const estrellas = calcularEstrellas(pistas, segundos, m.tiempoObjetivo);
    const xp = calcularXP(m.xp, pistas);
    const fila: ProgresoRow = {
      mision_id: misionId,
      estrellas,
      intentos: fallos + 1,
      pistas,
      xp,
      mejor_tiempo: Math.round(segundos),
      actualizado: new Date().toISOString(),
    };
    await DB.guardarProgreso(fila);
    const filas = await DB.getProgreso();
    set({ progreso: Object.fromEntries(filas.map((f) => [f.mision_id, f])) });

    const despues = get();
    const nuevas = insigniasObtenidas(despues).filter((i) => !insigniasAntes.includes(i));
    const subioNivel = nivelDesdeXP(xpTotal(despues)).nivel > nivelAntes;

    // Sincroniza en segundo plano si hay sesión
    if (despues.sesion) get().sincronizar().catch(() => undefined);
    return { estrellas, xp, nuevasInsignias: nuevas, subioNivel };
  },

  registrarDuelo: async (r) => {
    const antes = insigniasObtenidas(get());
    const s = { ...get().stats };
    if (r === 'victoria') {
      s.victorias++;
      s.xpDuelos += 50;
    } else if (r === 'derrota') {
      s.derrotas++;
      s.xpDuelos += 10;
    } else {
      s.empates++;
      s.xpDuelos += 25;
    }
    await DB.kvSet('stats', s);
    set({ stats: s });
    return insigniasObtenidas(get()).filter((i) => !antes.includes(i));
  },

  guardarEvaluacion: async (tipo, puntaje) => {
    const e: EvaluacionRow = { tipo, puntaje, fecha: new Date().toISOString() };
    await DB.guardarEvaluacion(e);
    set({ evaluaciones: await DB.getEvaluaciones() });
    if (get().sesion) subirEvaluacion(e).catch(() => undefined);
  },

  guardarAgente: async (a) => {
    await DB.kvSet('agente', a);
    set({ agente: a });
    if (get().sesion) actualizarAvatar(a.avatar).catch(() => undefined);
  },

  omitirPreTest: async () => {
    await DB.kvSet('preTestOmitido', true);
    set({ preTestOmitido: true });
  },

  actualizarSesion: async () => {
    let sesion: Sesion | null = null;
    try {
      sesion = await sesionActual();
    } catch {
      sesion = null;
    }
    set({ sesion });
    if (sesion) {
      const ag = get().agente;
      if (ag) await actualizarAvatar(ag.avatar).catch(() => undefined);
      await get().sincronizar().catch(() => undefined);
    }
  },

  /** Sube el progreso local y baja el de la nube; se conserva el mejor resultado. */
  sincronizar: async () => {
    if (!get().sesion) return;
    set({ sincronizando: true });
    try {
      await subirProgreso(Object.values(get().progreso));
      const nube = await bajarProgreso();
      for (const f of nube) await DB.guardarProgreso({ ...f, intentos: 0 });
      const filas = await DB.getProgreso();
      set({ progreso: Object.fromEntries(filas.map((f) => [f.mision_id, f])) });
    } finally {
      set({ sincronizando: false });
    }
  },

  reiniciar: async () => {
    await DB.borrarTodo();
    await DB.kvSet('ultimoDia', hoy());
    await DB.kvSet('racha', 1);
    set({
      progreso: {},
      stats: { victorias: 0, derrotas: 0, empates: 0, xpDuelos: 0 },
      evaluaciones: [],
      preTestOmitido: false,
      racha: 1,
    });
  },
}));

// ───────────── Funciones derivadas (selectores) ─────────────

/** Nombre a mostrar: cuenta en línea > agente local > Invitado. */
export function nombreJugador(s: Pick<Estado, 'sesion' | 'agente'>) {
  return s.sesion?.alias ?? s.agente?.alias ?? 'Invitado';
}

export function avatarJugador(s: Pick<Estado, 'sesion' | 'agente'>): Avatar {
  return s.agente?.avatar ?? s.sesion?.avatar ?? avatarDesdeTexto(nombreJugador(s));
}

export function xpTotal(s: Pick<Estado, 'progreso' | 'stats'>) {
  return Object.values(s.progreso).reduce((a, p) => a + p.xp, 0) + s.stats.xpDuelos;
}

export function misionCompletada(s: Pick<Estado, 'progreso'>, id: string) {
  return (s.progreso[id]?.estrellas ?? 0) > 0;
}

export function misionDesbloqueada(s: Pick<Estado, 'progreso'>, id: string) {
  const i = MISIONES.findIndex((m) => m.id === id);
  if (i <= 0) return true;
  return misionCompletada(s, MISIONES[i - 1].id);
}

export function misionActual(s: Pick<Estado, 'progreso'>) {
  return MISIONES.find((m) => !misionCompletada(s, m.id)) ?? MISIONES[MISIONES.length - 1];
}

export function historiaTerminada(s: Pick<Estado, 'progreso'>) {
  return MISIONES.every((m) => misionCompletada(s, m.id));
}

export function insigniasObtenidas(s: Pick<Estado, 'progreso' | 'stats' | 'racha'>): string[] {
  const p = s.progreso;
  const ok = (id: string) => (p[id]?.estrellas ?? 0) > 0;
  const res: string[] = [];
  if (ok('1.1')) res.push('recluta');
  if (ok('1.3')) res.push('antiphish');
  if ((p['2.3']?.estrellas ?? 0) >= 3) res.push('sombra');
  if (ok('3.2')) res.push('cerrajero');
  if (['4.1', '4.2', '4.3'].every((id) => ok(id) && p[id].pistas === 0)) res.push('explorador');
  if (s.stats.victorias > 0) res.push('duelista');
  if (s.racha >= 7) res.push('racha');
  if (MISIONES.every((m) => ok(m.id))) res.push('guardian');
  return INSIGNIAS.filter((i) => res.includes(i.id)).map((i) => i.id);
}
