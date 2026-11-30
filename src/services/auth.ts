import { supabase } from './supabase';
import { Avatar, esAvatar } from '@/engine/avatar';

export type Sesion = { userId: string; email: string; alias: string; avatar: Avatar | null };

function requiereOnline() {
  if (!supabase) throw new Error('El modo en línea no está configurado. Revisa el archivo .env (ver GUIA_INSTALACION.md).');
  return supabase;
}

export async function aliasDisponible(alias: string): Promise<boolean> {
  const sb = requiereOnline();
  const { data, error } = await sb.rpc('alias_disponible', { p_alias: alias });
  if (error) throw error;
  return Boolean(data);
}

export async function registrar(email: string, clave: string, alias: string) {
  const sb = requiereOnline();
  if (!/^[A-Za-z0-9_]{3,20}$/.test(alias)) throw new Error('El alias debe tener de 3 a 20 letras, números o guion bajo.');
  if (clave.length < 12) throw new Error('La contraseña debe tener al menos 12 caracteres.');
  if (!(await aliasDisponible(alias))) throw new Error('Ese alias ya está ocupado.');
  const { data, error } = await sb.auth.signUp({ email, password: clave, options: { data: { alias } } });
  if (error) throw error;
  if (!data.session) {
    throw new Error('Cuenta creada. Revisa tu correo para confirmarla y después inicia sesión. (Puedes desactivar la confirmación en Supabase para pruebas.)');
  }
}

export async function entrar(email: string, clave: string) {
  const sb = requiereOnline();
  const { error } = await sb.auth.signInWithPassword({ email, password: clave });
  if (error) throw error;
}

export async function salir() {
  if (supabase) await supabase.auth.signOut();
}

export async function sesionActual(): Promise<Sesion | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  const u = data.session?.user;
  if (!u) return null;
  const { data: perfil } = await supabase.from('perfiles').select('alias, avatar').eq('id', u.id).maybeSingle();
  return {
    userId: u.id,
    email: u.email ?? '',
    alias: perfil?.alias ?? (u.user_metadata?.alias as string) ?? 'agente',
    avatar: esAvatar(perfil?.avatar) ? perfil.avatar : null,
  };
}

/** Guarda el avatar del jugador en su perfil en línea. */
export async function actualizarAvatar(avatar: Avatar) {
  if (!supabase) return;
  const { error } = await supabase.rpc('actualizar_mi_avatar', { p_avatar: avatar });
  if (error) throw error;
}

export async function borrarCuenta() {
  const sb = requiereOnline();
  const { error } = await sb.rpc('borrar_mi_cuenta');
  if (error) throw error;
  await sb.auth.signOut();
}
