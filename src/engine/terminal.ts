/**
 * Intérprete de comandos SIMULADO.
 * Nada de lo que ocurre aquí toca la red ni el sistema del teléfono:
 * todo se resuelve con los datos del EntornoSimulado en memoria.
 */
import { b64decode, b64encode } from './base64';
import { EntornoSimulado } from './tipos';

export type LineaSalida = { texto: string; tipo?: 'normal' | 'ok' | 'error' | 'aviso' | 'tenue' | 'prompt' };

export type ResultadoComando = {
  lineas: LineaSalida[];
  /** Si el jugador usó "reportar", aquí viene su texto. */
  reporte?: string;
  limpiar?: boolean;
};

const AYUDA: Record<string, string> = {
  ayuda: 'muestra esta lista',
  ls: 'ls [carpeta]  — lista archivos',
  cd: 'cd <carpeta>  — cambia de carpeta',
  cat: 'cat <archivo>  — muestra un archivo',
  grep: 'grep <texto> <archivo>  — busca líneas que contengan el texto',
  scan: 'scan <host>  — escanea puertos (simulado)',
  base64: 'base64 -d <texto>  — decodifica | base64 <texto> — codifica',
  conectar: 'conectar <host> <usuario> <clave>  — inicia sesión (simulado)',
  reportar: 'reportar <hallazgo>  — envía tu respuesta',
  pwd: 'pwd  — carpeta actual',
  whoami: 'whoami  — tu usuario',
  echo: 'echo <texto>  — repite el texto',
  clear: 'clear  — limpia la pantalla',
};

/** Divide respetando comillas: grep "dos palabras" archivo */
function tokens(linea: string): string[] {
  const out: string[] = [];
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(linea))) out.push(m[1] ?? m[2] ?? m[3]);
  return out;
}

export class TerminalSimulada {
  private archivos: Record<string, string>;
  cwd = '/';
  conectado = false;

  constructor(private entorno: EntornoSimulado, private permitidos: string[]) {
    this.archivos = { ...entorno.archivos };
  }

  get host() {
    return this.entorno.host;
  }

  private ruta(p?: string): string {
    if (!p || p === '.') return this.cwd;
    const base = p.startsWith('/') ? [] : this.cwd.split('/').filter(Boolean);
    for (const parte of p.split('/')) {
      if (!parte || parte === '.') continue;
      if (parte === '..') base.pop();
      else base.push(parte);
    }
    return '/' + base.join('/');
  }

  private esCarpeta(r: string): boolean {
    if (r === '/') return true;
    return Object.keys(this.archivos).some((f) => f.startsWith(r + '/'));
  }

  private hijos(r: string): string[] {
    const pref = r === '/' ? '/' : r + '/';
    const set = new Set<string>();
    for (const f of Object.keys(this.archivos)) {
      if (!f.startsWith(pref)) continue;
      const resto = f.slice(pref.length);
      const [primero, ...mas] = resto.split('/');
      set.add(mas.length ? primero + '/' : primero);
    }
    return [...set].sort();
  }

  ejecutar(linea: string): ResultadoComando {
    const entrada = linea.trim();
    if (!entrada) return { lineas: [] };
    // Soporte simple de tuberías: cmd1 | cmd2
    const etapas = entrada.split('|').map((s) => s.trim());
    let stdin: string | undefined;
    let ultimo: ResultadoComando = { lineas: [] };
    for (const etapa of etapas) {
      ultimo = this.uno(etapa, stdin);
      if (ultimo.reporte !== undefined || ultimo.limpiar) return ultimo;
      if (ultimo.lineas.some((l) => l.tipo === 'error')) return ultimo;
      stdin = ultimo.lineas.map((l) => l.texto).join('\n');
    }
    return ultimo;
  }

  private uno(etapa: string, stdin?: string): ResultadoComando {
    const [cmd0, ...args] = tokens(etapa);
    const cmd = (cmd0 ?? '').toLowerCase();
    const err = (t: string): ResultadoComando => ({ lineas: [{ texto: t, tipo: 'error' }] });
    const ok = (t: string | string[], tipo: LineaSalida['tipo'] = 'normal'): ResultadoComando => ({
      lineas: (Array.isArray(t) ? t : t.split('\n')).map((texto) => ({ texto, tipo })),
    });

    if (cmd === 'help' || cmd === 'ayuda') {
      return ok(['Comandos disponibles en esta misión:', ...this.permitidos.map((c) => '  ' + (AYUDA[c] ?? c))], 'tenue');
    }
    if (!this.permitidos.includes(cmd) && !['clear', 'pwd', 'whoami', 'echo', 'cd'].includes(cmd)) {
      return err(`${cmd}: comando no disponible en esta misión. Escribe "ayuda".`);
    }

    switch (cmd) {
      case 'clear':
        return { lineas: [], limpiar: true };
      case 'pwd':
        return ok(this.cwd);
      case 'whoami':
        return ok('agente (Unidad de Respuesta a Incidentes · autorizado)');
      case 'echo':
        return ok(args.join(' '));
      case 'cd': {
        const r = this.ruta(args[0] ?? '/');
        if (!this.esCarpeta(r)) return err(`cd: ${args[0]}: no existe la carpeta`);
        this.cwd = r;
        return { lineas: [] };
      }
      case 'ls': {
        const r = this.ruta(args[0]);
        if (this.archivos[r] !== undefined) return ok(args[0]);
        if (!this.esCarpeta(r)) return err(`ls: ${args[0]}: no existe`);
        const h = this.hijos(r);
        return ok(h.length ? h.join('   ') : '(vacío)');
      }
      case 'cat': {
        if (!args[0]) return err('uso: cat <archivo>');
        const r = this.ruta(args[0]);
        const c = this.archivos[r];
        if (c === undefined) return err(this.esCarpeta(r) ? `cat: ${args[0]}: es una carpeta` : `cat: ${args[0]}: no existe`);
        return ok(c);
      }
      case 'grep': {
        let a = [...args];
        a = a.filter((x) => x !== '-i');
        const patron = a[0];
        if (!patron) return err('uso: grep <texto> <archivo>');
        let fuente = stdin;
        if (a[1]) {
          const r = this.ruta(a[1]);
          fuente = this.archivos[r];
          if (fuente === undefined) return err(`grep: ${a[1]}: no existe`);
        }
        if (fuente === undefined) return err('uso: grep <texto> <archivo>');
        const res = fuente.split('\n').filter((l) => l.toLowerCase().includes(patron.toLowerCase()));
        return res.length ? ok(res) : ok('(sin resultados)', 'tenue');
      }
      case 'scan': {
        const h = args[0];
        if (!h) return err('uso: scan <host>');
        if (this.entorno.fueraDeAlcance?.includes(h)) {
          return ok(
            [`✋ ${h} está FUERA del alcance autorizado.`, 'Un hacker ético solo prueba los sistemas que tiene permiso por escrito de revisar.'],
            'aviso',
          );
        }
        if (h !== this.entorno.host) return err(`scan: no se encontró el host "${h}" en la red simulada`);
        const p = this.entorno.puertos ?? [];
        return ok(
          [
            `Escaneando ${h} (simulado)…`,
            ...p.map((x) => `${String(x.n + '/tcp').padEnd(9)} abierto  ${x.servicio}${x.nota ? '  ⚠ ' + x.nota : ''}`),
            `${p.length} puertos abiertos.`,
          ],
          'normal',
        );
      }
      case 'base64': {
        const decodificar = args[0] === '-d' || args[0] === '--decode';
        const texto = (decodificar ? args.slice(1) : args).join(' ') || stdin || '';
        if (!texto) return err('uso: base64 -d <texto>');
        if (!decodificar) return ok(b64encode(texto));
        // Si viene de una tubería, decodifica la última "palabra" que parezca Base64.
        const candidato = args.length > 1 ? texto : (texto.match(/[A-Za-z0-9+/]{8,}={0,2}/g) ?? [texto]).pop()!;
        const dec = b64decode(candidato);
        return dec === null ? err('base64: el texto no es Base64 válido') : ok(dec, 'ok');
      }
      case 'conectar': {
        const [h, u, c] = args;
        if (!h || !u || !c) return err('uso: conectar <host> <usuario> <clave>');
        if (this.entorno.fueraDeAlcance?.includes(h)) {
          return ok([`✋ ${h} está FUERA del alcance autorizado. No te conectes.`], 'aviso');
        }
        const con = this.entorno.conexion;
        if (!con || h !== con.host) return err(`conectar: host "${h}" desconocido`);
        if (u !== con.usuario || c !== con.clave) return err('Acceso denegado: usuario o clave incorrectos');
        this.conectado = true;
        Object.assign(this.archivos, con.archivos);
        return ok([`Conectado a ${h} como ${u} (simulado).`, 'Se montaron nuevos archivos. Usa ls para verlos.'], 'ok');
      }
      case 'reportar': {
        const texto = args.join(' ').trim();
        if (!texto) return err('uso: reportar <tu hallazgo>');
        return { lineas: [{ texto: `Reporte enviado: ${texto}`, tipo: 'tenue' }], reporte: texto };
      }
      default:
        return err(`${cmd}: comando no reconocido`);
    }
  }
}

export function normalizar(t: string) {
  return t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim();
}

export function reporteCorrecto(reporte: string, respuesta: string) {
  return normalizar(reporte).includes(normalizar(respuesta));
}
