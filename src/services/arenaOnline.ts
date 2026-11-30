/**
 * Duelos en línea con Supabase:
 *  - Emparejamiento y validación de flags con funciones SQL (RPC) del archivo supabase/schema.sql.
 *  - Marcador en tiempo real con Supabase Realtime (cambios en la tabla "duelos").
 */
import { supabase } from './supabase';
import { Avatar, esAvatar } from '@/engine/avatar';

export type DueloOnline = {
  id: string;
  jugador_a: string;
  jugador_b: string;
  retos: string[];
  inicio: string;
  estado: 'en_curso' | 'finalizado';
  puntos_a: number;
  puntos_b: number;
  resueltos: string[];
  ganador: string | null;
  alias_a?: string;
  alias_b?: string;
  avatar_a?: Avatar | null;
  avatar_b?: Avatar | null;
};

function sb() {
  if (!supabase) throw new Error('Modo en línea no configurado');
  return supabase;
}

/** Devuelve el id del duelo si ya hay rival; si no, te deja en la cola y devuelve null. */
export async function buscarDuelo(): Promise<string | null> {
  const { data, error } = await sb().rpc('buscar_duelo');
  if (error) throw error;
  return (data as string | null) ?? null;
}

export async function cancelarBusqueda() {
  await sb().rpc('cancelar_busqueda');
}

export async function obtenerDuelo(id: string): Promise<DueloOnline> {
  const { data, error } = await sb().rpc('obtener_duelo', { p_duelo: id });
  if (error) throw error;
  return data as DueloOnline;
}

/** Diferencia (ms) entre el reloj del servidor y el del teléfono. */
export async function desfaseReloj(): Promise<number> {
  const t0 = Date.now();
  const { data, error } = await sb().rpc('hora_servidor');
  if (error) throw error;
  const t1 = Date.now();
  return new Date(data as string).getTime() - (t0 + t1) / 2;
}

export type RespuestaFlag = { ok: boolean; correcto?: boolean; puntos?: number; mensaje?: string; intentos_restantes?: number };

export async function enviarFlag(id: string, flag: string): Promise<RespuestaFlag> {
  const { data, error } = await sb().rpc('enviar_flag', { p_duelo: id, p_flag: flag });
  if (error) throw error;
  return data as RespuestaFlag;
}

export async function finalizarDuelo(id: string): Promise<DueloOnline> {
  const { data, error } = await sb().rpc('finalizar_duelo', { p_duelo: id });
  if (error) throw error;
  return data as DueloOnline;
}

export function suscribirDuelo(id: string, alCambiar: () => void): () => void {
  const canal = sb()
    .channel(`duel:${id}`)
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'duelos', filter: `id=eq.${id}` }, () => alCambiar())
    .subscribe();
  return () => {
    sb().removeChannel(canal);
  };
}

export type FilaRanking = { alias: string; valor: number; esYo: boolean; avatar: Avatar | null };

export async function obtenerRanking(tipo: 'xp' | 'arena', miId?: string): Promise<FilaRanking[]> {
  const columna = tipo === 'xp' ? 'xp_total' : 'rango';
  const { data, error } = await sb()
    .from('perfiles')
    .select(`id, alias, avatar, ${columna}`)
    .order(columna, { ascending: false })
    .limit(50);
  if (error) throw error;
  return (data ?? []).map((r: Record<string, unknown>) => ({
    alias: r.alias as string,
    valor: r[columna] as number,
    esYo: r.id === miId,
    avatar: esAvatar(r.avatar) ? r.avatar : null,
  }));
}

export async function miPerfilOnline(): Promise<{ rango: number; victorias: number; derrotas: number; xp_total: number } | null> {
  const s = sb();
  const { data: u } = await s.auth.getUser();
  if (!u.user) return null;
  const { data } = await s.from('perfiles').select('rango, victorias, derrotas, xp_total').eq('id', u.user.id).maybeSingle();
  return data;
}
