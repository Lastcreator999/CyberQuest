import { MISIONES } from '@/content/misiones';
import { RETOS_CTF } from '@/content/retosCtf';
import { TerminalSimulada, reporteCorrecto } from '@/engine/terminal';
import { revisarCodigo } from '@/engine/codigo';
import { b64decode, b64encode } from '@/engine/base64';
import { nivelDesdeXP, nombreRango, calcularEstrellas, calcularXP } from '@/engine/puntuacion';
import { RetoTerminal, RetoCodigo } from '@/engine/tipos';

/** Prueba automática del motor: resuelve las 15 misiones y los 8 retos CTF. Uso: npm run test:motor */
let fallos = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'OK   ' : 'FAIL ') + m); if (!c) fallos++; };

ok(b64decode(b64encode('Reunión ñ €')) === 'Reunión ñ €', 'base64 ida y vuelta UTF-8');
ok(b64encode('mx2026') === 'bXgyMDI2', 'mx2026 -> bXgyMDI2');

const guiones: Record<string, string[]> = {
  '2.2': ['ls', 'cd mensajes', 'ls', 'cat interceptado.txt | base64 -d', 'reportar PUERTA-NORTE'],
  '4.1': ['scan srv-metro', 'scan srv-banco', 'ls /var/www', 'cat /var/www/backup.old', 'reportar Metro2026!'],
  '4.2': ['conectar srv-banco admin x', 'conectar srv-metro admin Metro2026!', 'ls /db', 'grep texto_plano /db/usuarios.csv', 'reportar 3'],
  '5.1': ['grep FALLIDO /var/log/auth.log', 'reportar 203.0.113.45'],
  '5.3': ['scan srv-null', 'grep clave /logs/panel.log | base64 -d', 'conectar srv-null cero Apagon#99', 'cat /control/orden.txt | base64 -d', 'reportar FLAG{apagon_cancelado}'],
};
for (const m of MISIONES) {
  if (m.reto.tipo === 'terminal') {
    const r = m.reto as RetoTerminal;
    const t = new TerminalSimulada(r.entorno, r.comandos);
    let reporte: string | undefined;
    for (const c of guiones[m.id] ?? []) {
      const res = t.ejecutar(c);
      
      if (res.reporte !== undefined) reporte = res.reporte;
    }
    ok(!!reporte && reporteCorrecto(reporte, r.respuesta), `misión ${m.id} se resuelve por terminal`);
  }
}

const soluciones: Record<string, string> = {
  '2.1': 'function debeBloquear(intentos) {\n  if (intentos >= 3) {\n    return true;\n  }\n  return false;\n}',
  '2.3': 'function _0x3f(_a) {\n  return _a === atob("bXgyMDI2");\n}',
  '3.2': 'function login(usuario, clave) {\n  return db.query("SELECT * FROM usuarios WHERE user = ? AND pass = ?", [usuario, clave]);\n}',
  '3.3': 'function mostrarComentario(div, comentario) {\n  div.textContent = comentario;\n}',
};
for (const m of MISIONES) {
  if (m.reto.tipo === 'codigo') {
    const r = m.reto as RetoCodigo;
    const inicial = revisarCodigo(r.codigoInicial, r.reglas).every(x => x.cumple);
    const sol = revisarCodigo(soluciones[m.id], r.reglas);
    ok(!inicial, `misión ${m.id}: el código inicial NO pasa`);
    ok(sol.every(x => x.cumple), `misión ${m.id}: la solución pasa ` + sol.filter(x=>!x.cumple).map(x=>x.regla.descripcion).join(','));
  }
}

const ctf: Record<string, string[]> = {
  'ctf-logs': ['grep token /logs/acceso.log | base64 -d'],
  'ctf-robots': ['cat /web/robots.txt', 'cat /web/admin-viejo/flag.txt'],
  'ctf-config': ['ls /app', 'cat /app/config.bak'],
  'ctf-puertos': ['scan srv-red', 'cat /banners/8081.txt'],
  'ctf-doble': ['cat /mensaje.txt | base64 -d | base64 -d'],
  'ctf-phish': ['grep href /correo/mensaje.eml'],
  'ctf-historial': ['cat /home/admin/.historial'],
  'ctf-usuarios': ['cat /docs/instalacion.txt', 'conectar srv-test prueba prueba123', 'cat /privado/flag.txt'],
};
for (const r of RETOS_CTF) {
  const t = new TerminalSimulada(r.entorno, ['ls','cd','cat','grep','scan','base64','conectar','ayuda']);
  let salida = '';
  for (const c of ctf[r.id]) salida += t.ejecutar(c).lineas.map(l => l.texto).join('\n') + '\n';
  ok(salida.includes(r.flag), `CTF ${r.id} se puede resolver`);
}
ok(nivelDesdeXP(0).nivel === 1 && nivelDesdeXP(500).nivel === 2, 'niveles');
ok(nombreRango(1000) === 'Plata III' && nombreRango(1650) === 'Élite' && nombreRango(500).startsWith('Bronce'), 'rangos ' + nombreRango(1000) + ' ' + nombreRango(1199));
ok(calcularEstrellas(0, 10, 100) === 3 && calcularEstrellas(1, 10, 100) === 2 && calcularEstrellas(3, 10, 100) === 1, 'estrellas');
ok(calcularXP(200, 3) === 170 && calcularXP(100, 9) === 50, 'xp');
console.log(fallos ? `\n${fallos} FALLAS` : '\nTODO OK');
if (fallos) process.exit(1);
