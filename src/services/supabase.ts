/**
 * Cliente de Supabase (OPCIONAL).
 * Si no configuras el archivo .env, la app funciona completa en modo local
 * y solo se desactivan: Arena en línea, ranking global y respaldo en la nube.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

export const supabase: SupabaseClient | null =
  url && anonKey
    ? createClient(url, anonKey, {
        auth: {
          storage: AsyncStorage,
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: false,
        },
      })
    : null;

export const onlineDisponible = supabase !== null;

export function mensajeError(e: unknown): string {
  if (e && typeof e === 'object' && 'message' in e) return String((e as { message: string }).message);
  return 'Ocurrió un error inesperado. Revisa tu conexión.';
}
