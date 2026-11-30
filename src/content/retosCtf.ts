/**
 * Banco de retos tipo Capture the Flag para la Arena.
 * IMPORTANTE: los IDs y las flags deben coincidir con los que se insertan
 * en supabase/schema.sql (allí se guardan solo como hash SHA-256).
 */
import { b64encode } from '@/engine/base64';
import { RetoCTF } from '@/engine/tipos';

export const RETOS_CTF: RetoCTF[] = [
  {
    id: 'ctf-logs',
    titulo: 'Registro sospechoso',
    categoria: 'Forense',
    enunciado: 'Encuentra la flag oculta en los registros del servidor.',
    flag: 'FLAG{l0gs_h4bl4n}',
    pista: 'grep "token" logs/acceso.log y luego decodifica con base64 -d',
    entorno: {
      host: 'srv-arena',
      archivos: {
        '/logs/acceso.log': `03:10 GET /index 200\n03:11 POST /login 401\n03:12 token=${b64encode('FLAG{l0gs_h4bl4n}')}\n03:13 GET /panel 403`,
        '/logs/error.log': '03:12 advertencia: token impreso en el registro (¡mala práctica!)',
      },
    },
  },
  {
    id: 'ctf-robots',
    titulo: 'Rutas ocultas',
    categoria: 'Web',
    enunciado: 'El sitio esconde una ruta en robots.txt. Encuentra la flag.',
    flag: 'FLAG{r0b0ts_n0_3s_s3cr3t0}',
    pista: 'Lee /web/robots.txt y luego entra a la carpeta que menciona.',
    entorno: {
      host: 'srv-web',
      archivos: {
        '/web/index.html': '<h1>Bienvenido</h1>',
        '/web/robots.txt': 'User-agent: *\nDisallow: /web/admin-viejo/',
        '/web/admin-viejo/flag.txt': 'FLAG{r0b0ts_n0_3s_s3cr3t0}',
      },
    },
  },
  {
    id: 'ctf-config',
    titulo: 'Configuración expuesta',
    categoria: 'Web',
    enunciado: 'Un archivo de configuración quedó público. Encuentra la flag.',
    flag: 'FLAG{env_publico}',
    pista: 'Busca archivos que empiecen con punto o terminen en .bak dentro de /app.',
    entorno: {
      host: 'srv-app',
      archivos: {
        '/app/index.js': 'console.log("hola")',
        '/app/config.bak': 'DB_USER=app\nDB_PASS=no-usar\nSECRETO=FLAG{env_publico}',
        '/app/LEEME.md': 'Recuerden borrar los respaldos .bak',
      },
    },
  },
  {
    id: 'ctf-puertos',
    titulo: 'Servicio olvidado',
    categoria: 'Redes',
    enunciado: 'Escanea srv-red. Un servicio olvidado tiene la flag en su banner.',
    flag: 'FLAG{puerto_8081}',
    pista: 'scan srv-red y luego cat /banners/8081.txt',
    entorno: {
      host: 'srv-red',
      puertos: [
        { n: 22, servicio: 'ssh' },
        { n: 80, servicio: 'http' },
        { n: 8081, servicio: 'panel-pruebas', nota: 'olvidado' },
      ],
      archivos: {
        '/banners/22.txt': 'OpenSSH (simulado)',
        '/banners/80.txt': 'Servidor web (simulado)',
        '/banners/8081.txt': 'Panel de pruebas v0.1 — FLAG{puerto_8081}',
      },
    },
  },
  {
    id: 'ctf-doble',
    titulo: 'Doble codificación',
    categoria: 'Cripto',
    enunciado: 'El mensaje está codificado en Base64… dos veces.',
    flag: 'FLAG{d0bl3_b64}',
    pista: 'Decodifica, y lo que salga, decodifícalo otra vez.',
    entorno: {
      host: 'srv-cripto',
      archivos: {
        '/mensaje.txt': b64encode(b64encode('FLAG{d0bl3_b64}')),
      },
    },
  },
  {
    id: 'ctf-phish',
    titulo: 'Correo malicioso',
    categoria: 'Ing. social',
    enunciado: 'Analiza el correo de phishing. La flag está en el enlace real al que apunta.',
    flag: 'FLAG{revisa_el_enlace}',
    pista: 'grep href /correo/mensaje.eml',
    entorno: {
      host: 'srv-correo',
      archivos: {
        '/correo/mensaje.eml':
          'De: soporte@bancofictici0.xyz\nAsunto: URGENTE verifica tu cuenta\n<a href="https://bancofictici0.xyz/FLAG{revisa_el_enlace}">www.banco-oficial.mx</a>',
      },
    },
  },
  {
    id: 'ctf-historial',
    titulo: 'Historial indiscreto',
    categoria: 'Forense',
    enunciado: 'Un administrador escribió una contraseña en la terminal. Revisa su historial.',
    flag: 'FLAG{h1st0r14l}',
    pista: 'cat /home/admin/.historial',
    entorno: {
      host: 'srv-admin',
      archivos: {
        '/home/admin/notas.txt': 'Pendiente: limpiar historial',
        '/home/admin/.historial': 'ls\ncd /var\nmysql -u root -pFLAG{h1st0r14l}\nexit',
      },
    },
  },
  {
    id: 'ctf-usuarios',
    titulo: 'Cuenta de prueba',
    categoria: 'Acceso',
    enunciado: 'Alguien dejó una cuenta de prueba activa. Conéctate a srv-test y lee la flag.',
    flag: 'FLAG{cuenta_de_prueba}',
    pista: 'La credencial está en /docs/instalacion.txt. Usa conectar srv-test <usuario> <clave>',
    entorno: {
      host: 'srv-test',
      archivos: {
        '/docs/instalacion.txt': 'Usuario de prueba creado:\n  usuario: prueba\n  clave: prueba123\n(BORRAR ANTES DE PRODUCCIÓN)',
      },
      conexion: {
        host: 'srv-test',
        usuario: 'prueba',
        clave: 'prueba123',
        archivos: { '/privado/flag.txt': 'FLAG{cuenta_de_prueba}' },
      },
    },
  },
];

export const retoCtfPorId = (id: string) => RETOS_CTF.find((r) => r.id === id);

export function retosAleatorios(n = 3): RetoCTF[] {
  const copia = [...RETOS_CTF];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia.slice(0, n);
}
