export type ProgresoRow = {
  mision_id: string;
  estrellas: number;
  intentos: number;
  pistas: number;
  xp: number;
  mejor_tiempo: number;
  actualizado: string;
};

export type EvaluacionRow = { id?: number; tipo: 'pre' | 'post'; puntaje: number; fecha: string };
