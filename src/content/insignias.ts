export type InsigniaDef = { id: string; nombre: string; icono: string; criterio: string };

export const INSIGNIAS: InsigniaDef[] = [
  { id: 'recluta', nombre: 'Recluta', icono: '🛡', criterio: 'Completa la misión 1.1 (código del agente).' },
  { id: 'antiphish', nombre: 'Anti-phish', icono: '🎣', criterio: 'Completa la misión 1.3 (phishing).' },
  { id: 'sombra', nombre: 'Sombra', icono: '🕶', criterio: 'Completa la misión 2.3 (ofuscación) con 3 estrellas.' },
  { id: 'cerrajero', nombre: 'Cerrajero', icono: '🏅', criterio: 'Corrige la inyección SQL de la misión 3.2.' },
  { id: 'explorador', nombre: 'Explorador', icono: '🧭', criterio: 'Completa el capítulo 4 sin usar pistas.' },
  { id: 'duelista', nombre: 'Duelista', icono: '⚔', criterio: 'Gana tu primer duelo en la Arena.' },
  { id: 'racha', nombre: 'Racha de fuego', icono: '🔥', criterio: 'Juega 7 días seguidos.' },
  { id: 'guardian', nombre: 'Guardián', icono: '👑', criterio: 'Termina el modo historia completo.' },
];
