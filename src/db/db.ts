/**
 * Base de datos local con SQLite (Android e iOS).
 * En web, Metro usa automáticamente db.web.ts en su lugar.
 */
import * as SQLite from 'expo-sqlite';
import { EvaluacionRow, ProgresoRow } from './tipos';

let db: SQLite.SQLiteDatabase | null = null;

async function conn() {
  if (!db) {
    db = await SQLite.openDatabaseAsync('cyberquest.db');
  }
  return db;
}

export async function initDB() {
  const d = await conn();
  await d.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS progreso (
      mision_id TEXT PRIMARY KEY NOT NULL,
      estrellas INTEGER NOT NULL DEFAULT 0,
      intentos INTEGER NOT NULL DEFAULT 0,
      pistas INTEGER NOT NULL DEFAULT 0,
      xp INTEGER NOT NULL DEFAULT 0,
      mejor_tiempo INTEGER NOT NULL DEFAULT 0,
      actualizado TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS kv (
      clave TEXT PRIMARY KEY NOT NULL,
      valor TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS evaluaciones (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tipo TEXT NOT NULL,
      puntaje INTEGER NOT NULL,
      fecha TEXT NOT NULL
    );
  `);
}

export async function getProgreso(): Promise<ProgresoRow[]> {
  const d = await conn();
  return d.getAllAsync<ProgresoRow>('SELECT * FROM progreso');
}

/** Guarda el progreso conservando siempre el MEJOR resultado. */
export async function guardarProgreso(p: ProgresoRow) {
  const d = await conn();
  await d.runAsync(
    `INSERT INTO progreso (mision_id, estrellas, intentos, pistas, xp, mejor_tiempo, actualizado)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(mision_id) DO UPDATE SET
       estrellas = MAX(estrellas, excluded.estrellas),
       intentos = intentos + excluded.intentos,
       pistas = MIN(pistas, excluded.pistas),
       xp = MAX(xp, excluded.xp),
       mejor_tiempo = CASE WHEN mejor_tiempo = 0 THEN excluded.mejor_tiempo ELSE MIN(mejor_tiempo, excluded.mejor_tiempo) END,
       actualizado = excluded.actualizado`,
    [p.mision_id, p.estrellas, p.intentos, p.pistas, p.xp, p.mejor_tiempo, p.actualizado],
  );
}

export async function kvGet<T>(clave: string, porDefecto: T): Promise<T> {
  const d = await conn();
  const row = await d.getFirstAsync<{ valor: string }>('SELECT valor FROM kv WHERE clave = ?', [clave]);
  if (!row) return porDefecto;
  try {
    return JSON.parse(row.valor) as T;
  } catch {
    return porDefecto;
  }
}

export async function kvSet(clave: string, valor: unknown) {
  const d = await conn();
  await d.runAsync('INSERT OR REPLACE INTO kv (clave, valor) VALUES (?, ?)', [clave, JSON.stringify(valor)]);
}

export async function guardarEvaluacion(e: EvaluacionRow) {
  const d = await conn();
  await d.runAsync('INSERT INTO evaluaciones (tipo, puntaje, fecha) VALUES (?, ?, ?)', [e.tipo, e.puntaje, e.fecha]);
}

export async function getEvaluaciones(): Promise<EvaluacionRow[]> {
  const d = await conn();
  return d.getAllAsync<EvaluacionRow>('SELECT * FROM evaluaciones ORDER BY id');
}

export async function borrarTodo() {
  const d = await conn();
  await d.execAsync('DELETE FROM progreso; DELETE FROM kv; DELETE FROM evaluaciones;');
}
