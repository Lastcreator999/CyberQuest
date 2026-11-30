/**
 * Generador de avatares pixel-art (12 × 12) para los agentes.
 * Cada avatar es un objeto pequeño (índices de opciones) que se guarda en SQLite
 * y, si hay cuenta, en Supabase.
 */

export const OPCIONES = {
  piel: ['#F5D0A9', '#E0AC69', '#C68642', '#8D5524', '#5C3A21'],
  colorPelo: ['#0B1220', '#4B2E1E', '#D4A017', '#E2E8F0', '#22D3EE', '#F472B6', '#4ADE80', '#A78BFA', '#F87171'],
  colorRopa: ['#1E293B', '#0E7490', '#7C3AED', '#BE185D', '#166534', '#B45309', '#E2E8F0', '#0B1220'],
  fondo: ['#0B1220', '#0C2B36', '#2E1065', '#3B0A1E', '#052E16', '#1C1407', '#1E293B'],
  acento: ['#22D3EE', '#4ADE80', '#F472B6', '#FACC15', '#F87171'],
  peinado: ['capucha', 'corto', 'largo', 'mohicano', 'gorra', 'pelon'] as const,
  ojos: ['normal', 'visor', 'lentes', 'cyborg', 'antifaz'] as const,
  accesorio: ['ninguno', 'audifonos', 'mascara', 'antena'] as const,
  ropa: ['sudadera', 'chamarra', 'playera'] as const,
};

export const NOMBRES: Record<string, string> = {
  capucha: 'Capucha', corto: 'Corto', largo: 'Largo', mohicano: 'Mohicano', gorra: 'Gorra', pelon: 'Rapado',
  normal: 'Normal', visor: 'Visor', lentes: 'Lentes', cyborg: 'Cyborg', antifaz: 'Antifaz',
  ninguno: 'Ninguno', audifonos: 'Audífonos', mascara: 'Paliacate', antena: 'Antena',
  sudadera: 'Sudadera', chamarra: 'Chamarra', playera: 'Playera >_',
};

export type Avatar = {
  piel: number;
  colorPelo: number;
  colorRopa: number;
  fondo: number;
  acento: number;
  peinado: number;
  ojos: number;
  accesorio: number;
  ropa: number;
};

export type CategoriaAvatar = keyof Avatar;

export const AVATAR_INICIAL: Avatar = { piel: 1, colorPelo: 0, colorRopa: 1, fondo: 1, acento: 0, peinado: 0, ojos: 1, accesorio: 0, ropa: 0 };

const N = 12;
type Grid = (string | null)[][];

function pintar(g: Grid, plantilla: string[], colores: Record<string, string>) {
  plantilla.forEach((fila, y) => {
    [...fila].forEach((c, x) => {
      if (c !== '.' && colores[c]) g[y][x] = colores[c];
    });
  });
}

function oscurecer(hex: string, f = 0.7) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * f);
  const gg = Math.round(((n >> 8) & 255) * f);
  const b = Math.round((n & 255) * f);
  return `#${((r << 16) | (gg << 8) | b).toString(16).padStart(6, '0')}`;
}

const BASE = [
  '............',
  '............',
  '...SSSSSS...',
  '..SSSSSSSS..',
  '..SSSSSSSS..',
  '..SSSSSSSS..',
  '..SSSMMSSS..',
  '...SSSSSS...',
  '....SSSS....',
  '..CCCCCCCC..',
  '.CCCCCCCCCC.',
  '.CCCCCCCCCC.',
];

const PEINADOS: Record<string, string[]> = {
  capucha: [
    '....HHHH....',
    '..HHHHHHHH..',
    '.HHHHHHHHHH.',
    '.HH......HH.',
    '.HH......HH.',
    '.HH......HH.',
    '.HH......HH.',
    '.HHH....HHH.',
    '..HHH..HHH..',
  ],
  corto: ['............', '...HHHHHH...', '..HHHHHHHH..', '..HH....HH..'],
  largo: [
    '............',
    '...HHHHHH...',
    '..HHHHHHHH..',
    '.HHH....HHH.',
    '.HH......HH.',
    '.HH......HH.',
    '.HH......HH.',
    '.HH......HH.',
    '.HH......HH.',
  ],
  mohicano: ['.....HH.....', '.....HH.....', '....HHHH....'],
  gorra: ['............', '...HHHHHH...', '..HHHHHHHH..', '.DDDDDD.....'],
  pelon: [],
};

const OJOS: Record<string, string[]> = {
  normal: ['', '', '', '', '', '....E..E....'],
  visor: ['', '', '', '', '..DDDDDDDD..', '..AAAAAAAA..'],
  lentes: ['', '', '', '', '', '...KLKKLK...'],
  cyborg: ['', '', '', '', '.......GG...', '....E..RG...'],
  antifaz: ['', '', '', '', '..KKKKKKKK..', '..KKWKKWKK..'],
};

const ACCESORIOS: Record<string, string[]> = {
  ninguno: [],
  audifonos: ['', '..GGGGGGGG..', '.G........G.', '', '.GG......GG.', '.GA......AG.', '.GG......GG.'],
  mascara: ['', '', '', '', '', '', '..PPPPPPPP..', '...PPPPPP...'],
  antena: ['.........A..', '.........G..', '.........G..'],
};

const ROPA: Record<string, string[]> = {
  sudadera: ['', '', '', '', '', '', '', '', '', '....T..T....', '....T..T....'],
  chamarra: ['', '', '', '', '', '', '', '', '', '.....DD.....', '.....DD.....', '.....DD.....'],
  playera: ['', '', '', '', '', '', '', '', '', '....A.......', '.....A......', '....A..AA...'],
};

/** Devuelve la cuadrícula de 12 × 12 colores (null = fondo). */
export function generarPixeles(a: Avatar): Grid {
  const g: Grid = Array.from({ length: N }, () => Array<string | null>(N).fill(null));
  const piel = OPCIONES.piel[a.piel % OPCIONES.piel.length];
  const pelo = OPCIONES.colorPelo[a.colorPelo % OPCIONES.colorPelo.length];
  const ropa = OPCIONES.colorRopa[a.colorRopa % OPCIONES.colorRopa.length];
  const acento = OPCIONES.acento[a.acento % OPCIONES.acento.length];
  const peinado = OPCIONES.peinado[a.peinado % OPCIONES.peinado.length];
  const ojos = OPCIONES.ojos[a.ojos % OPCIONES.ojos.length];
  const acc = OPCIONES.accesorio[a.accesorio % OPCIONES.accesorio.length];
  const estiloRopa = OPCIONES.ropa[a.ropa % OPCIONES.ropa.length];

  pintar(g, BASE, { S: piel, M: oscurecer(piel, 0.6), C: ropa });
  pintar(g, ROPA[estiloRopa], { T: '#E2E8F0', D: oscurecer(ropa, 0.5), A: acento });
  // La capucha usa el color de la ropa para verse como una sudadera
  pintar(g, PEINADOS[peinado], { H: peinado === 'capucha' ? oscurecer(ropa, 0.8) : pelo, D: oscurecer(pelo, 0.6) });
  pintar(g, OJOS[ojos], {
    E: '#0B1220',
    A: acento,
    D: oscurecer(acento, 0.45),
    K: '#0B1220',
    L: acento,
    W: '#E2E8F0',
    G: '#94A3B8',
    R: '#F87171',
  });
  pintar(g, ACCESORIOS[acc], { G: '#475569', A: acento, P: oscurecer(acento, 0.75) });
  return g;
}

export function fondoDe(a: Avatar) {
  return OPCIONES.fondo[a.fondo % OPCIONES.fondo.length];
}

/** Avatar al azar. */
export function avatarAleatorio(rnd: () => number = Math.random): Avatar {
  const r = (n: number) => Math.floor(rnd() * n);
  return {
    piel: r(OPCIONES.piel.length),
    colorPelo: r(OPCIONES.colorPelo.length),
    colorRopa: r(OPCIONES.colorRopa.length),
    fondo: r(OPCIONES.fondo.length),
    acento: r(OPCIONES.acento.length),
    peinado: r(OPCIONES.peinado.length),
    ojos: r(OPCIONES.ojos.length),
    accesorio: r(OPCIONES.accesorio.length),
    ropa: r(OPCIONES.ropa.length),
  };
}

/** Avatar fijo calculado a partir de un texto (para jugadores sin avatar y para el bot). */
const cache = new Map<string, Avatar>();

export function avatarDesdeTexto(texto: string): Avatar {
  const guardado = cache.get(texto);
  if (guardado) return guardado; // misma referencia siempre (evita renders infinitos)
  let h = 2166136261;
  for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let s = h >>> 0;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const av = avatarAleatorio(rnd);
  cache.set(texto, av);
  return av;
}

export const AVATAR_BOT: Avatar = { piel: 0, colorPelo: 3, colorRopa: 7, fondo: 3, acento: 4, peinado: 5, ojos: 3, accesorio: 3, ropa: 1 };

export function esAvatar(x: unknown): x is Avatar {
  return !!x && typeof x === 'object' && (Object.keys(AVATAR_INICIAL) as CategoriaAvatar[]).every((k) => typeof (x as Avatar)[k] === 'number');
}
