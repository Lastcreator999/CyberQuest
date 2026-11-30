/** Reglas de progresión (sección 2.4 del diseño E3). */

export const COSTO_PISTA = 10;

export function calcularEstrellas(pistas: number, segundos: number, tiempoObjetivo: number): number {
  if (pistas === 0 && segundos <= tiempoObjetivo) return 3;
  if (pistas <= 1) return 2;
  return 1;
}

export function calcularXP(base: number, pistas: number): number {
  return Math.max(Math.round(base / 2), base - pistas * COSTO_PISTA);
}

/** Para pasar del nivel n al n+1 se necesitan 250 × (n + 1) XP. */
export function nivelDesdeXP(xp: number) {
  let nivel = 1;
  let resto = xp;
  while (resto >= 250 * (nivel + 1)) {
    resto -= 250 * (nivel + 1);
    nivel++;
  }
  return { nivel, actual: resto, necesario: 250 * (nivel + 1) };
}

export function nombreRango(puntos: number): string {
  const tabla: [number, string][] = [
    [1600, 'Élite'],
    [1400, 'Platino'],
    [1200, 'Oro'],
    [1000, 'Plata'],
    [0, 'Bronce'],
  ];
  const [min, nombre] = tabla.find(([m]) => puntos >= m)!;
  if (nombre === 'Élite') return 'Élite';
  const ancho = nombre === 'Bronce' ? 1000 : 200;
  const base = nombre === 'Bronce' ? 0 : min;
  const div = Math.min(2, Math.floor(((puntos - base) / ancho) * 3));
  return `${nombre} ${['III', 'II', 'I'][div]}`;
}

/** Puntos por resolver una ronda de duelo: 100 + bono de hasta 50 por tiempo restante. */
export function puntosRonda(segundosRestantes: number, duracion = 100): number {
  return 100 + Math.floor((50 * Math.max(0, segundosRestantes)) / duracion);
}

export function formatoTiempo(seg: number): string {
  const s = Math.max(0, Math.floor(seg));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
