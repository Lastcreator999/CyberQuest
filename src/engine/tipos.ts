/** Tipos del contenido del juego y del motor de retos. */

export type Personaje = 'oraculo' | 'hernandez' | 'pixel' | 'cero';

export type Dialogo = { personaje: Personaje; texto: string };

export type Pregunta = {
  pregunta: string;
  opciones: string[];
  correcta: number;
  explicacion: string;
};

export type RetoOpcion = { tipo: 'opcion'; preguntas: Pregunta[] };

export type RetoClasificar = {
  tipo: 'clasificar';
  instruccion: string;
  categorias: [string, string];
  elementos: { texto: string; categoria: 0 | 1; explicacion: string }[];
};

export type RetoOrdenar = {
  tipo: 'ordenar';
  instruccion: string;
  /** Pasos en el orden CORRECTO; la app los muestra revueltos. */
  pasos: string[];
};

export type Conexion = {
  host: string;
  usuario: string;
  clave: string;
  /** Archivos que aparecen después de conectarse con éxito. */
  archivos: Record<string, string>;
};

/** Definición de un entorno simulado: archivos, puertos y conexiones ficticias. */
export type EntornoSimulado = {
  host: string;
  /** Rutas absolutas -> contenido del archivo. Las carpetas se deducen de las rutas. */
  archivos: Record<string, string>;
  puertos?: { n: number; servicio: string; nota?: string }[];
  conexion?: Conexion;
  /** Hosts que existen pero están FUERA del alcance autorizado. */
  fueraDeAlcance?: string[];
};

export type RetoTerminal = {
  tipo: 'terminal';
  objetivo: string;
  entorno: EntornoSimulado;
  comandos: string[];
  /** El reporte del jugador debe contener este texto (sin importar mayúsculas). */
  respuesta: string;
};

export type ReglaCodigo = {
  tipo: 'contiene' | 'no_contiene' | 'regex' | 'no_regex';
  valor: string;
  descripcion: string;
};

export type RetoCodigo = {
  tipo: 'codigo';
  instruccion: string;
  original?: string;
  codigoInicial: string;
  reglas: ReglaCodigo[];
  teclas: string[];
};

export type Reto = RetoOpcion | RetoClasificar | RetoOrdenar | RetoTerminal | RetoCodigo;

export type Mision = {
  id: string;
  capitulo: number;
  titulo: string;
  concepto: string;
  xp: number;
  /** Segundos para lograr 3 estrellas. */
  tiempoObjetivo: number;
  briefing: Dialogo[];
  objetivos: string[];
  pistas: string[];
  aprendiste: string;
  insignia?: string;
  reto: Reto;
};

export type Capitulo = {
  id: number;
  codigo: string;
  titulo: string;
  descripcion: string;
  nivel: string;
  color: string;
};

/** Reto de la Arena (tipo Capture the Flag). */
export type RetoCTF = {
  id: string;
  titulo: string;
  categoria: string;
  enunciado: string;
  entorno: EntornoSimulado;
  flag: string;
  pista: string;
};
