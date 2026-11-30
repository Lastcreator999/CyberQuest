/** Sincroniza el progreso local con Supabase (si hay sesión). */
import { EvaluacionRow, ProgresoRow } from '@/db/tipos';
import { supabase } from './supabase';

export async function subirProgreso(items: ProgresoRow[]) {
  if (!supabase || items.length === 0) return;
  const payload = items.map((p) => ({
    mision_id: p.mision_id,
    estrellas: p.estrellas,
    intentos: p.intentos,
    pistas: p.pistas,
    xp: p.xp,
  }));
  const { error } = await supabase.rpc('sincronizar_progreso', { p_items: payload });
  if (error) throw error;
}

export async function bajarProgreso(): Promise<ProgresoRow[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('progreso_mision')
    .select('mision_id, estrellas, intentos, pistas_usadas, xp, actualizado');
  if (error) throw error;
  return (data ?? []).map((r) => ({
    mision_id: r.mision_id as string,
    estrellas: r.estrellas as number,
    intentos: 0,
    pistas: r.pistas_usadas as number,
    xp: r.xp as number,
    mejor_tiempo: 0,
    actualizado: r.actualizado as string,
  }));
}

export async function subirEvaluacion(e: EvaluacionRow) {
  if (!supabase) return;
  const { error } = await supabase.from('evaluaciones').insert({ tipo: e.tipo, puntaje: e.puntaje });
  if (error) throw error;
}
