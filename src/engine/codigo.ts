/**
 * Validador de retos de código.
 * No ejecuta el código del jugador: lo revisa con reglas (contiene / no contiene / expresiones regulares).
 * Así se evita cualquier riesgo de ejecutar código arbitrario dentro del teléfono.
 */
import { ReglaCodigo } from './tipos';

export type ResultadoRegla = { regla: ReglaCodigo; cumple: boolean };

export function revisarCodigo(codigo: string, reglas: ReglaCodigo[]): ResultadoRegla[] {
  return reglas.map((regla) => {
    let cumple = false;
    switch (regla.tipo) {
      case 'contiene':
        cumple = codigo.includes(regla.valor);
        break;
      case 'no_contiene':
        cumple = !codigo.includes(regla.valor);
        break;
      case 'regex':
        cumple = new RegExp(regla.valor, 'm').test(codigo);
        break;
      case 'no_regex':
        cumple = !new RegExp(regla.valor, 'm').test(codigo);
        break;
    }
    return { regla, cumple };
  });
}
