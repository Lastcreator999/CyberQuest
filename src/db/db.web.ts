/**
 * Versión web de la base local (solo para probar en el navegador).
 * Usa localStorage con la misma interfaz que db.ts.
 */
import { EvaluacionRow, ProgresoRow } from './tipos';

const PREFIJO = 'cyberquest:';
const mem: Record<string, string> = {};

function leer(k: string): string | null {
  try {
    return globalThis.localStorage?.getItem(PREFIJO + k) ?? mem[k] ?? null;
  } catch {
    return mem[k] ?? null;
  }
}
function escribir(k: string, v: string) {
  mem[k] = v;
  try {
    globalThis.localStorage?.setItem(PREFIJO + k, v);
  } catch {
    /* almacenamiento no disponible: se queda en memoria */
  }
}
function json<T>(k: string, def: T): T {
  const v = leer(k);
  if (!v) return def;
  try {
    return JSON.parse(v) as T;
  } catch {
    return def;
  }
}

export async function initDB() {}

export async function getProgreso(): Promise<ProgresoRow[]> {
  return Object.values(json<Record<string, ProgresoRow>>('progreso', {}));
}

export async function guardarProgreso(p: ProgresoRow) {
  const todo = json<Record<string, ProgresoRow>>('progreso', {});
  const a = todo[p.mision_id];
  todo[p.mision_id] = a
    ? {
        ...a,
        estrellas: Math.max(a.estrellas, p.estrellas),
        intentos: a.intentos + p.intentos,
        pistas: Math.min(a.pistas, p.pistas),
        xp: Math.max(a.xp, p.xp),
        mejor_tiempo: a.mejor_tiempo === 0 ? p.mejor_tiempo : Math.min(a.mejor_tiempo, p.mejor_tiempo),
        actualizado: p.actualizado,
      }
    : p;
  escribir('progreso', JSON.stringify(todo));
}

export async function kvGet<T>(clave: string, porDefecto: T): Promise<T> {
  return json<Record<string, T>>('kv', {})[clave] ?? porDefecto;
}

export async function kvSet(clave: string, valor: unknown) {
  const kv = json<Record<string, unknown>>('kv', {});
  kv[clave] = valor;
  escribir('kv', JSON.stringify(kv));
}

export async function guardarEvaluacion(e: EvaluacionRow) {
  const l = json<EvaluacionRow[]>('evaluaciones', []);
  l.push({ ...e, id: l.length + 1 });
  escribir('evaluaciones', JSON.stringify(l));
}

export async function getEvaluaciones(): Promise<EvaluacionRow[]> {
  return json<EvaluacionRow[]>('evaluaciones', []);
}

export async function borrarTodo() {
  for (const k of ['progreso', 'kv', 'evaluaciones']) escribir(k, k === 'evaluaciones' ? '[]' : '{}');
}
