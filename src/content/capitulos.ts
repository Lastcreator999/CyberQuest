import { Capitulo } from '@/engine/tipos';

export const CAPITULOS: Capitulo[] = [
  { id: 1, codigo: 'CAP_01', titulo: 'Reclutamiento', descripcion: 'Ética, tríada CIA, contraseñas y phishing', nivel: 'Básico', color: '#22D3EE' },
  { id: 2, codigo: 'CAP_02', titulo: 'Código en la sombra', descripcion: 'Lógica, Base64 y ofuscación de código', nivel: 'Básico–medio', color: '#4ADE80' },
  { id: 3, codigo: 'CAP_03', titulo: 'Puertas abiertas', descripcion: 'Vulnerabilidades, inyección SQL y XSS', nivel: 'Medio', color: '#FACC15' },
  { id: 4, codigo: 'CAP_04', titulo: 'Infiltración autorizada', descripcion: 'Pentesting: reconocimiento, acceso y reporte', nivel: 'Medio–avanzado', color: '#F472B6' },
  { id: 5, codigo: 'CAP_05', titulo: 'Operación Apagón', descripcion: 'Detección y respuesta a incidentes', nivel: 'Avanzado', color: '#A78BFA' },
];

export const PERSONAJES = {
  oraculo: { nombre: 'ORÁCULO', color: '#F472B6', icono: '◉' },
  hernandez: { nombre: 'CMDTE. HERNÁNDEZ', color: '#22D3EE', icono: '★' },
  pixel: { nombre: 'PIXEL', color: '#4ADE80', icono: '◆' },
  cero: { nombre: 'CERO', color: '#F87171', icono: '✕' },
} as const;
