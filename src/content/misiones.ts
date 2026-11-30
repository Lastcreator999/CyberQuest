/**
 * Las 15 misiones del modo historia.
 * Todos los servidores, archivos, IPs y credenciales son FICTICIOS.
 * Las IP usan el rango 203.0.113.0/24, reservado para documentación.
 */
import { b64encode } from '@/engine/base64';
import { Mision } from '@/engine/tipos';

export const MISIONES: Mision[] = [
  // ───────────────────────────── CAPÍTULO 1 ─────────────────────────────
  {
    id: '1.1',
    capitulo: 1,
    titulo: 'Código del agente',
    concepto: 'Hacking ético y marco legal',
    xp: 100,
    tiempoObjetivo: 120,
    insignia: 'recluta',
    briefing: [
      { personaje: 'hernandez', texto: 'Bienvenido a la Unidad de Respuesta a Incidentes, agente. Antes de tocar un solo teclado, firmarás nuestro código de ética.' },
      { personaje: 'oraculo', texto: 'Un hacker ético usa las mismas técnicas que un atacante, pero con PERMISO y para proteger. Responde las preguntas del código.' },
    ],
    objetivos: ['Responde correctamente las 3 preguntas del código de ética'],
    pistas: [
      'La palabra clave del hacking ético es "autorización".',
      'Si no tienes permiso por escrito del dueño del sistema, no es hacking ético.',
      'Las vulnerabilidades se reportan al responsable para que las corrija; nunca se venden ni se publican para dañar.',
    ],
    aprendiste: 'El hacking ético siempre requiere autorización por escrito y un alcance definido. En México, entrar sin permiso a un sistema es delito (Código Penal Federal, art. 211 bis 1 a 211 bis 7).',
    reto: {
      tipo: 'opcion',
      preguntas: [
        {
          pregunta: '¿Qué distingue a un hacker ético de un ciberdelincuente?',
          opciones: ['Usa herramientas diferentes', 'Tiene autorización del dueño del sistema', 'Solo ataca empresas grandes', 'Trabaja de noche'],
          correcta: 1,
          explicacion: 'Las técnicas pueden ser las mismas; la diferencia es el permiso por escrito y el objetivo de proteger.',
        },
        {
          pregunta: 'Encuentras una falla en la página de tu escuela sin que nadie te lo pida. ¿Qué haces?',
          opciones: ['La aprovecho para cambiar calificaciones', 'La publico en redes para presumir', 'La reporto de forma privada al área de sistemas', 'La vendo'],
          correcta: 2,
          explicacion: 'Se llama divulgación responsable: avisas en privado al responsable para que la corrija, sin explotarla.',
        },
        {
          pregunta: 'En México, acceder sin permiso a un sistema informático…',
          opciones: ['Es legal si no borras nada', 'Es delito sancionado por el Código Penal Federal', 'Solo es ilegal en bancos', 'Es legal si eres estudiante'],
          correcta: 1,
          explicacion: 'Los artículos 211 bis 1 a 211 bis 7 del Código Penal Federal sancionan el acceso ilícito a sistemas y equipos de informática.',
        },
      ],
    },
  },
  {
    id: '1.2',
    capitulo: 1,
    titulo: 'Llave maestra',
    concepto: 'Tríada CIA y contraseñas seguras',
    xp: 120,
    tiempoObjetivo: 120,
    briefing: [
      { personaje: 'oraculo', texto: 'Toda la seguridad informática protege tres cosas: Confidencialidad, Integridad y Disponibilidad. Los expertos le dicen "tríada CIA".' },
      { personaje: 'pixel', texto: 'Yo trabajaba para el Sindicato NULL. Te lo digo en serio: el 90 % de nuestras entradas fue por contraseñas débiles.' },
    ],
    objetivos: ['Identifica qué principio se rompe en cada caso', 'Elige la contraseña más segura'],
    pistas: [
      'Confidencialidad = que solo lo vea quien debe. Integridad = que nadie lo altere. Disponibilidad = que funcione cuando se necesite.',
      'Si alguien cambia tus calificaciones, la información ya no es "íntegra".',
      'Una contraseña larga y con palabras al azar es mejor que una corta con símbolos predecibles.',
    ],
    aprendiste: 'La tríada CIA (confidencialidad, integridad, disponibilidad) resume qué protege la ciberseguridad. Una contraseña fuerte es larga (12+ caracteres), única para cada sitio y difícil de adivinar; un gestor de contraseñas y la verificación en dos pasos ayudan mucho.',
    reto: {
      tipo: 'opcion',
      preguntas: [
        {
          pregunta: 'Un atacante publica las fotos privadas de un chat. ¿Qué principio se rompió?',
          opciones: ['Confidencialidad', 'Integridad', 'Disponibilidad'],
          correcta: 0,
          explicacion: 'La información llegó a personas que no debían verla: se rompió la confidencialidad.',
        },
        {
          pregunta: 'El sitio del metro se cae por un ataque y nadie puede recargar su tarjeta. ¿Qué principio se rompió?',
          opciones: ['Confidencialidad', 'Integridad', 'Disponibilidad'],
          correcta: 2,
          explicacion: 'El servicio no está disponible cuando se necesita: se rompió la disponibilidad.',
        },
        {
          pregunta: '¿Cuál es la contraseña más segura?',
          opciones: ['Daniel2006', 'P@ssw0rd!', 'cactus-lunes-trompeta-azul-94', '12345678'],
          correcta: 2,
          explicacion: 'Una frase larga de palabras al azar es mucho más difícil de adivinar que una palabra corta con cambios predecibles.',
        },
      ],
    },
  },
  {
    id: '1.3',
    capitulo: 1,
    titulo: 'El anzuelo',
    concepto: 'Phishing e ingeniería social',
    xp: 150,
    tiempoObjetivo: 150,
    insignia: 'antiphish',
    briefing: [
      { personaje: 'hernandez', texto: 'El Sindicato envió miles de mensajes falsos a usuarios del Banco Ficticio del Norte. Necesito que separes los legítimos de los fraudes.' },
      { personaje: 'oraculo', texto: 'Fíjate en la urgencia, el remitente, los enlaces y lo que te piden. Ningún banco te pide tu NIP por mensaje.' },
    ],
    objetivos: ['Clasifica correctamente los 6 mensajes'],
    pistas: [
      'Los fraudes suelen crear urgencia: "tu cuenta será bloqueada HOY".',
      'Revisa el dominio: "bancofictici0-seguro.xyz" no es el sitio oficial.',
      'Nadie legítimo te pedirá tu contraseña, NIP o código de verificación.',
    ],
    aprendiste: 'El phishing usa mensajes falsos para robar datos. Señales de alerta: urgencia, premios inesperados, dominios raros, faltas de ortografía y peticiones de contraseñas o códigos. Ante la duda, entra tú mismo al sitio oficial; no uses el enlace del mensaje.',
    reto: {
      tipo: 'clasificar',
      instruccion: 'Toca cada mensaje y clasifícalo.',
      categorias: ['Legítimo', 'Phishing'],
      elementos: [
        { texto: '🚨 Tu cuenta será BLOQUEADA en 2 horas. Verifica tu NIP aquí: bancofictici0-seguro.xyz', categoria: 1, explicacion: 'Urgencia, dominio falso y te pide tu NIP.' },
        { texto: 'Tu estado de cuenta de octubre ya está disponible en la app oficial del banco.', categoria: 0, explicacion: 'Solo informa; no pide datos ni trae enlaces raros.' },
        { texto: '¡Felicidades! Ganaste un iPhone. Paga $99 de envío con tu tarjeta para reclamarlo.', categoria: 1, explicacion: 'Premio que no pediste a cambio de datos de tarjeta.' },
        { texto: 'Tu código de verificación es 482913. No lo compartas con nadie.', categoria: 0, explicacion: 'Mensaje típico de verificación que tú solicitaste; advierte no compartirlo.' },
        { texto: 'Hola, soy de soporte técnico. Dime el código que te llegó por SMS para "proteger" tu cuenta.', categoria: 1, explicacion: 'Ingeniería social: nadie legítimo te pide ese código.' },
        { texto: 'Recordatorio: tu cita en sucursal es mañana a las 10:00. No necesitas responder.', categoria: 0, explicacion: 'Recordatorio sin enlaces ni peticiones.' },
      ],
    },
  },

  // ───────────────────────────── CAPÍTULO 2 ─────────────────────────────
  {
    id: '2.1',
    capitulo: 2,
    titulo: 'Lógica del intruso',
    concepto: 'Lógica de programación defensiva',
    xp: 150,
    tiempoObjetivo: 180,
    briefing: [
      { personaje: 'pixel', texto: 'El portal escolar bloquea la cuenta después de demasiados intentos… pero el programador se equivocó en una condición. El Sindicato aprovecha intentos infinitos.' },
      { personaje: 'oraculo', texto: 'Corrige la condición para que la cuenta se bloquee al llegar a 3 intentos fallidos.' },
    ],
    objetivos: ['Bloquear la cuenta con 3 o más intentos', 'No eliminar la función'],
    pistas: [
      'Con "> 3" la cuenta se bloquea hasta el cuarto intento.',
      'Necesitas un operador que incluya el 3: "mayor o igual".',
      'Cambia la condición a: intentos >= 3',
    ],
    aprendiste: 'Un error de un solo carácter en una condición puede abrir una vulnerabilidad. La programación defensiva revisa los límites (¿se incluye el 3 o no?) y asume que un atacante probará todos los casos.',
    reto: {
      tipo: 'codigo',
      instruccion: 'Corrige la función para que bloquee la cuenta a partir del tercer intento fallido.',
      codigoInicial: 'function debeBloquear(intentos) {\n  if (intentos > 3) {\n    return true;\n  }\n  return false;\n}',
      reglas: [
        { tipo: 'regex', valor: 'intentos\\s*>=\\s*3|3\\s*<=\\s*intentos|intentos\\s*>\\s*2', descripcion: 'La condición bloquea desde 3 intentos' },
        { tipo: 'no_regex', valor: 'intentos\\s*>\\s*3', descripcion: 'Ya no usa "intentos > 3"' },
        { tipo: 'contiene', valor: 'function debeBloquear', descripcion: 'La función se conserva' },
        { tipo: 'contiene', valor: 'return true', descripcion: 'Sigue devolviendo true al bloquear' },
      ],
      teclas: ['>=', '<=', '>', '3', '(', ')', '{', '}', ';'],
    },
  },
  {
    id: '2.2',
    capitulo: 2,
    titulo: 'Mensajes en clave',
    concepto: 'Codificación Base64 vs. cifrado',
    xp: 150,
    tiempoObjetivo: 180,
    briefing: [
      { personaje: 'hernandez', texto: 'Interceptamos un mensaje del Sindicato en el servidor srv-intercept. Creen que está "cifrado".' },
      { personaje: 'oraculo', texto: 'Base64 NO es cifrado: es solo una forma de representar datos. Cualquiera puede revertirlo. Encuentra dónde se reunirán.' },
    ],
    objetivos: ['Encuentra el mensaje interceptado', 'Decodifícalo', 'Reporta el punto de reunión'],
    pistas: [
      'Usa ls para ver qué carpetas hay y cat para leer archivos.',
      'El archivo está en /mensajes. Copia el texto raro y usa: base64 -d <texto>',
      'También puedes encadenar: cat /mensajes/interceptado.txt | base64 -d',
    ],
    aprendiste: 'Base64 es una codificación, no un cifrado: no usa llave y cualquiera puede decodificarla. Para proteger información de verdad se usa cifrado (por ejemplo, AES) con una llave secreta.',
    reto: {
      tipo: 'terminal',
      objetivo: 'Decodifica el mensaje interceptado y reporta el punto de reunión con: reportar <lugar>',
      comandos: ['ls', 'cd', 'cat', 'base64', 'reportar', 'ayuda'],
      respuesta: 'PUERTA-NORTE',
      entorno: {
        host: 'srv-intercept',
        archivos: {
          '/LEEME.txt': 'Servidor de intercepción de la URI-MX.\nLos mensajes capturados están en /mensajes',
          '/mensajes/interceptado.txt': b64encode('Reunion del Sindicato NULL en PUERTA-NORTE a las 23:00. Traigan las llaves USB.'),
          '/mensajes/nota.txt': 'Formato detectado: Base64 (no es cifrado).',
        },
      },
    },
  },
  {
    id: '2.3',
    capitulo: 2,
    titulo: 'Ofusca el script',
    concepto: 'Ofuscación de código',
    xp: 180,
    tiempoObjetivo: 240,
    insignia: 'sombra',
    briefing: [
      { personaje: 'oraculo', texto: 'Este script de la Unidad muestra su clave a simple vista. Ofúscalo para que sea difícil de leer, sin cambiar lo que hace.' },
      { personaje: 'pixel', texto: 'Truco del oficio: renombra todo con nombres sin sentido y esconde las cadenas de texto. Ojo: ofuscar NO es cifrar, solo lo hace más difícil.' },
    ],
    objetivos: ['Renombrar la función', 'Ocultar la cadena "mx2026" con Base64', 'Mantener la lógica'],
    pistas: [
      'Cambia el nombre validarClave por algo como _0x3f.',
      '"mx2026" en Base64 es "bXgyMDI2". Puedes usar atob("bXgyMDI2") para recuperarlo.',
      'Ejemplo: function _0x3f(_a){ return _a === atob("bXgyMDI2"); }',
    ],
    aprendiste: 'La ofuscación transforma el código para que sea difícil de entender (renombrar identificadores, codificar cadenas, alterar el flujo) sin cambiar su comportamiento. Protege contra miradas casuales e ingeniería inversa, pero NO es seguridad real: nunca guardes contraseñas dentro del código.',
    reto: {
      tipo: 'codigo',
      instruccion: 'Ofusca la función: renombra los identificadores y codifica la cadena secreta.',
      original: 'function validarClave(c) {\n  return c === "mx2026";\n}',
      codigoInicial: 'function validarClave(c) {\n  return c === "mx2026";\n}',
      reglas: [
        { tipo: 'no_contiene', valor: 'validarClave', descripcion: 'Renombrar identificadores' },
        { tipo: 'no_contiene', valor: 'mx2026', descripcion: 'La cadena secreta ya no aparece' },
        { tipo: 'contiene', valor: 'bXgyMDI2', descripcion: 'Codificar la cadena (Base64)' },
        { tipo: 'regex', valor: 'return[\\s\\S]*===', descripcion: 'El código sigue comparando la clave' },
      ],
      teclas: ['_0x', 'atob(', '"', '(', ')', '{', '}', '===', ';'],
    },
  },

  // ───────────────────────────── CAPÍTULO 3 ─────────────────────────────
  {
    id: '3.1',
    capitulo: 3,
    titulo: 'Inventario de fallas',
    concepto: 'Análisis de vulnerabilidades (CVE y CVSS)',
    xp: 150,
    tiempoObjetivo: 150,
    briefing: [
      { personaje: 'hernandez', texto: 'El Sindicato prepara un ataque contra el portal del Metro CDMX (ficticio). Primero, entiende cómo se clasifican las fallas.' },
      { personaje: 'oraculo', texto: 'Las vulnerabilidades públicas tienen un identificador CVE y una calificación de gravedad CVSS de 0 a 10.' },
    ],
    objetivos: ['Responde las 3 preguntas sobre vulnerabilidades'],
    pistas: [
      'CVE es un identificador; CVSS es una calificación.',
      'En CVSS, mientras más alto el número, más grave.',
      'Una vulnerabilidad es una debilidad; una amenaza es quien puede aprovecharla.',
    ],
    aprendiste: 'Una vulnerabilidad es una debilidad; una amenaza es quien puede aprovecharla; el riesgo combina probabilidad e impacto. Las fallas públicas se identifican con CVE y se califican con CVSS (0 a 10). Se corrigen primero las más graves.',
    reto: {
      tipo: 'opcion',
      preguntas: [
        {
          pregunta: '¿Qué es un CVE?',
          opciones: ['Un antivirus', 'Un identificador público de una vulnerabilidad conocida', 'Un tipo de malware', 'Una contraseña'],
          correcta: 1,
          explicacion: 'CVE (Common Vulnerabilities and Exposures) asigna un identificador único, como CVE-2024-12345, a cada falla pública.',
        },
        {
          pregunta: 'Tienes tres fallas con CVSS 3.1, 9.8 y 6.5. ¿Cuál corriges primero?',
          opciones: ['3.1', '6.5', '9.8'],
          correcta: 2,
          explicacion: 'CVSS 9.8 es crítica: se atiende primero.',
        },
        {
          pregunta: 'El portal no valida lo que escribe el usuario. Eso es…',
          opciones: ['Una amenaza', 'Una vulnerabilidad', 'Un incidente', 'Un parche'],
          correcta: 1,
          explicacion: 'Es una debilidad del sistema, es decir, una vulnerabilidad.',
        },
      ],
    },
  },
  {
    id: '3.2',
    capitulo: 3,
    titulo: 'Puertas abiertas',
    concepto: 'Inyección SQL y consultas parametrizadas',
    xp: 200,
    tiempoObjetivo: 240,
    insignia: 'cerrajero',
    briefing: [
      { personaje: 'oraculo', texto: 'El Sindicato entró al portal del Metro escribiendo código SQL en el campo de usuario. Esto se llama inyección SQL.' },
      { personaje: 'pixel', texto: 'Escribíamos  \' OR 1=1 --  y el sistema nos dejaba pasar. La consulta pegaba nuestro texto tal cual.' },
      { personaje: 'hernandez', texto: 'Cierra esa puerta: reescribe la consulta para que use parámetros.' },
    ],
    objetivos: ['Quitar la concatenación de texto', 'Usar marcadores ? en la consulta', 'Pasar usuario y clave como parámetros'],
    pistas: [
      'El problema es el + que pega el texto del usuario dentro del SQL.',
      'Una consulta parametrizada usa ? en lugar del valor: WHERE user = ? AND pass = ?',
      'Ejemplo: db.query("SELECT * FROM usuarios WHERE user = ? AND pass = ?", [usuario, clave]);',
    ],
    aprendiste: 'La inyección SQL ocurre cuando el texto del usuario se pega dentro de una consulta. La solución es usar consultas parametrizadas: la base de datos trata la entrada como dato, nunca como código. Es parte del riesgo "Inyección" del OWASP Top 10.',
    reto: {
      tipo: 'codigo',
      instruccion: 'Reescribe la consulta usando parámetros (?) en lugar de concatenar texto.',
      codigoInicial:
        'function login(usuario, clave) {\n  const sql = "SELECT * FROM usuarios WHERE user = \'" + usuario + "\' AND pass = \'" + clave + "\'";\n  return db.query(sql);\n}',
      reglas: [
        { tipo: 'no_regex', valor: '\\+\\s*(usuario|clave)|(usuario|clave)\\s*\\+', descripcion: 'No concatenar usuario ni clave' },
        { tipo: 'regex', valor: 'user\\s*=\\s*\\?', descripcion: 'Usar ? para el usuario' },
        { tipo: 'regex', valor: 'pass\\s*=\\s*\\?', descripcion: 'Usar ? para la clave' },
        { tipo: 'regex', valor: '\\[\\s*usuario\\s*,\\s*clave\\s*\\]', descripcion: 'Pasar [usuario, clave] como parámetros' },
      ],
      teclas: ['?', '[usuario, clave]', '"', ',', '(', ')', ';'],
    },
  },
  {
    id: '3.3',
    capitulo: 3,
    titulo: 'Mensajes trampa',
    concepto: 'XSS y escape de contenido',
    xp: 200,
    tiempoObjetivo: 240,
    briefing: [
      { personaje: 'hernandez', texto: 'En los comentarios del portal aparecen mensajes que roban sesiones. El Sindicato escribe <script> en lugar de texto.' },
      { personaje: 'oraculo', texto: 'Eso es XSS (Cross-Site Scripting). Ocurre cuando la página muestra el texto del usuario como si fuera código HTML.' },
    ],
    objetivos: ['Dejar de usar innerHTML', 'Mostrar el comentario como texto plano'],
    pistas: [
      'innerHTML interpreta etiquetas como <script> o <img onerror>.',
      'Existe una propiedad que muestra el texto tal cual, sin interpretarlo.',
      'Cambia div.innerHTML por div.textContent',
    ],
    aprendiste: 'El XSS permite que un atacante ejecute código en el navegador de otras personas. Se previene mostrando el contenido del usuario como texto (textContent) o escapándolo, y validando las entradas.',
    reto: {
      tipo: 'codigo',
      instruccion: 'Corrige la función para que el comentario se muestre como texto, no como HTML.',
      codigoInicial: 'function mostrarComentario(div, comentario) {\n  div.innerHTML = comentario;\n}',
      reglas: [
        { tipo: 'no_contiene', valor: 'innerHTML', descripcion: 'No usar innerHTML' },
        { tipo: 'regex', valor: 'textContent\\s*=\\s*comentario|innerText\\s*=\\s*comentario', descripcion: 'Asignar el comentario como texto' },
        { tipo: 'contiene', valor: 'function mostrarComentario', descripcion: 'La función se conserva' },
      ],
      teclas: ['textContent', '=', '.', ';'],
    },
  },

  // ───────────────────────────── CAPÍTULO 4 ─────────────────────────────
  {
    id: '4.1',
    capitulo: 4,
    titulo: 'Reconocimiento',
    concepto: 'Pentesting: reconocimiento y escaneo',
    xp: 200,
    tiempoObjetivo: 300,
    briefing: [
      { personaje: 'hernandez', texto: 'El Metro (ficticio) nos CONTRATÓ para una prueba de penetración. Tenemos autorización por escrito para revisar srv-metro y nada más.' },
      { personaje: 'oraculo', texto: 'Fase 1, reconocimiento: escanea el servidor, revisa sus archivos y busca credenciales expuestas.' },
    ],
    objetivos: ['Escanea srv-metro', 'Explora los archivos del sitio', 'Reporta la contraseña expuesta'],
    pistas: [
      'Empieza con: scan srv-metro',
      'El sitio web vive en /var/www. Usa ls /var/www',
      'Los respaldos olvidados son peligrosos: cat /var/www/backup.old',
    ],
    aprendiste: 'El pentesting tiene fases: planeación (con permiso), reconocimiento, escaneo, explotación controlada y reporte. Los respaldos olvidados en servidores web son una fuente frecuente de credenciales expuestas.',
    reto: {
      tipo: 'terminal',
      objetivo: 'Encuentra la contraseña expuesta en srv-metro y repórtala con: reportar <contraseña>',
      comandos: ['scan', 'ls', 'cd', 'cat', 'grep', 'reportar', 'ayuda'],
      respuesta: 'Metro2026!',
      entorno: {
        host: 'srv-metro',
        puertos: [
          { n: 22, servicio: 'ssh' },
          { n: 80, servicio: 'http' },
          { n: 3306, servicio: 'mysql', nota: 'expuesto a internet' },
        ],
        fueraDeAlcance: ['srv-banco'],
        archivos: {
          '/autorizacion.txt': 'AUTORIZACIÓN DE PRUEBA DE PENETRACIÓN\nAlcance: srv-metro\nFuera de alcance: srv-banco y cualquier otro sistema.',
          '/var/www/index.php': "<?php include 'login.php'; ?>",
          '/var/www/login.php': '<?php // formulario de acceso del portal ?>',
          '/var/www/backup.old': 'Respaldo de configuración (NO SUBIR AL SERVIDOR)\ndb_host=localhost\ndb_user=admin\ndb_pass=Metro2026!',
          '/var/log/acceso.log': '10:01 GET /index.php 200\n10:02 GET /login.php 200',
        },
      },
    },
  },
  {
    id: '4.2',
    capitulo: 4,
    titulo: 'Acceso autorizado',
    concepto: 'Explotación controlada dentro del alcance',
    xp: 220,
    tiempoObjetivo: 300,
    briefing: [
      { personaje: 'oraculo', texto: 'Con la credencial encontrada, el contrato permite demostrar el impacto en la base de datos de srv-metro. Solo srv-metro.' },
      { personaje: 'cero', texto: 'Yo que tú también entraría a srv-banco… nadie se dará cuenta. 😈' },
      { personaje: 'hernandez', texto: 'Ignora a Cero. Fuera del alcance es delito. Demuestra el impacto y reporta cuántos usuarios tienen la contraseña sin cifrar.' },
    ],
    objetivos: ['Conéctate a srv-metro con la credencial', 'Revisa la tabla de usuarios', 'Reporta cuántos tienen contraseña en texto plano'],
    pistas: [
      'Usa: conectar srv-metro admin Metro2026!',
      'Después de conectarte aparece la carpeta /db. Usa ls /db y cat.',
      'Cuenta las filas que dicen "texto_plano" en /db/usuarios.csv. Puedes usar grep texto_plano /db/usuarios.csv',
    ],
    aprendiste: 'En una prueba autorizada, la "explotación" solo demuestra el impacto, sin dañar ni extraer más de lo necesario, y SIEMPRE dentro del alcance firmado. Las contraseñas nunca deben guardarse en texto plano: se almacenan con un hash lento (por ejemplo, bcrypt o Argon2).',
    reto: {
      tipo: 'terminal',
      objetivo: 'Conéctate SOLO a srv-metro y reporta cuántos usuarios tienen la contraseña en texto plano: reportar <número>',
      comandos: ['scan', 'ls', 'cd', 'cat', 'grep', 'conectar', 'reportar', 'ayuda'],
      respuesta: '3',
      entorno: {
        host: 'srv-metro',
        puertos: [
          { n: 22, servicio: 'ssh' },
          { n: 3306, servicio: 'mysql' },
        ],
        fueraDeAlcance: ['srv-banco'],
        archivos: {
          '/autorizacion.txt': 'Alcance autorizado: srv-metro (base de datos incluida).\nFuera de alcance: srv-banco.',
        },
        conexion: {
          host: 'srv-metro',
          usuario: 'admin',
          clave: 'Metro2026!',
          archivos: {
            '/db/LEEME.txt': 'Base de datos del portal (copia de prueba).',
            '/db/usuarios.csv':
              'usuario,almacenamiento\nana,bcrypt\nluis,texto_plano\nmaria,bcrypt\njorge,texto_plano\nsofia,argon2\nraul,texto_plano',
          },
        },
      },
    },
  },
  {
    id: '4.3',
    capitulo: 4,
    titulo: 'El reporte',
    concepto: 'Reporte de hallazgos y severidad',
    xp: 180,
    tiempoObjetivo: 180,
    insignia: 'explorador',
    briefing: [
      { personaje: 'hernandez', texto: 'Un pentest sin reporte no sirve. El Metro necesita saber qué encontramos y cómo arreglarlo.' },
      { personaje: 'oraculo', texto: 'Un buen reporte describe el hallazgo, su gravedad, la evidencia y una recomendación clara.' },
    ],
    objetivos: ['Completa el reporte respondiendo 3 preguntas'],
    pistas: [
      'Una contraseña expuesta que da acceso a la base de datos es grave.',
      'La recomendación debe corregir la causa, no esconderla.',
      'El reporte se entrega al cliente que te contrató, de forma confidencial.',
    ],
    aprendiste: 'El reporte de pentesting incluye: resumen ejecutivo, hallazgos con su severidad (por ejemplo, con CVSS), evidencia y recomendaciones. Se entrega de forma confidencial al cliente y debe permitir corregir las fallas.',
    reto: {
      tipo: 'opcion',
      preguntas: [
        {
          pregunta: '¿Qué severidad tiene "contraseña de la base de datos expuesta en un respaldo público"?',
          opciones: ['Baja', 'Media', 'Crítica'],
          correcta: 2,
          explicacion: 'Da acceso total a los datos de los usuarios: es crítica.',
        },
        {
          pregunta: '¿Cuál es la mejor recomendación?',
          opciones: [
            'Cambiar el nombre del archivo backup.old',
            'Eliminar el respaldo del servidor, cambiar la contraseña y guardar las claves con hash',
            'Apagar el servidor para siempre',
          ],
          correcta: 1,
          explicacion: 'Se corrige la causa: se quita el archivo, se rota la credencial y se protegen las contraseñas.',
        },
        {
          pregunta: '¿A quién se entrega el reporte?',
          opciones: ['A redes sociales', 'Al cliente que autorizó la prueba, de forma confidencial', 'Al Sindicato NULL'],
          correcta: 1,
          explicacion: 'El reporte es confidencial y se entrega a quien contrató y autorizó la prueba.',
        },
      ],
    },
  },

  // ───────────────────────────── CAPÍTULO 5 ─────────────────────────────
  {
    id: '5.1',
    capitulo: 5,
    titulo: 'Alerta roja',
    concepto: 'Detección de incidentes en registros',
    xp: 220,
    tiempoObjetivo: 300,
    briefing: [
      { personaje: 'hernandez', texto: '¡Alerta! El hospital (ficticio) San Rafael reporta miles de intentos de inicio de sesión. El Sindicato está atacando.' },
      { personaje: 'oraculo', texto: 'Revisa el registro de autenticación y encuentra la IP que hace el ataque de fuerza bruta.' },
    ],
    objetivos: ['Revisa /var/log/auth.log', 'Encuentra la IP con más intentos fallidos', 'Repórtala'],
    pistas: [
      'Lee el registro con: cat /var/log/auth.log',
      'Filtra solo los fallos: grep FALLIDO /var/log/auth.log',
      'Una IP se repite muchísimo en los intentos fallidos.',
    ],
    aprendiste: 'Los registros (logs) son la primera fuente para detectar incidentes. Muchos intentos fallidos desde una misma IP en poco tiempo indican un ataque de fuerza bruta. Los equipos de seguridad usan herramientas SIEM para automatizar esta detección.',
    reto: {
      tipo: 'terminal',
      objetivo: 'Reporta la IP atacante: reportar <ip>',
      comandos: ['ls', 'cd', 'cat', 'grep', 'reportar', 'ayuda'],
      respuesta: '203.0.113.45',
      entorno: {
        host: 'srv-hospital',
        archivos: {
          '/var/log/auth.log': [
            '02:10:01 OK      usuario=drlopez   ip=203.0.113.10',
            '02:10:05 FALLIDO usuario=admin     ip=203.0.113.45',
            '02:10:06 FALLIDO usuario=admin     ip=203.0.113.45',
            '02:10:06 FALLIDO usuario=root      ip=203.0.113.45',
            '02:10:07 FALLIDO usuario=enfermeria ip=203.0.113.88',
            '02:10:07 FALLIDO usuario=admin     ip=203.0.113.45',
            '02:10:08 FALLIDO usuario=soporte   ip=203.0.113.45',
            '02:10:08 OK      usuario=recepcion ip=203.0.113.22',
            '02:10:09 FALLIDO usuario=admin     ip=203.0.113.45',
            '02:10:09 FALLIDO usuario=test      ip=203.0.113.45',
          ].join('\n'),
          '/var/log/sistema.log': '02:00 Respaldo nocturno completado\n02:09 Uso de CPU alto en el servicio de acceso',
        },
      },
    },
  },
  {
    id: '5.2',
    capitulo: 5,
    titulo: 'Contención',
    concepto: 'Respuesta a incidentes',
    xp: 200,
    tiempoObjetivo: 150,
    briefing: [
      { personaje: 'hernandez', texto: 'Confirmado: el atacante logró entrar a una computadora del hospital. Hay que responder en el orden correcto.' },
      { personaje: 'oraculo', texto: 'La respuesta a incidentes sigue fases. Si te las saltas, el atacante puede regresar.' },
    ],
    objetivos: ['Ordena las 5 fases de la respuesta a incidentes'],
    pistas: [
      'Primero hay que saber qué pasó; al final, aprender de lo que pasó.',
      'Antes de limpiar, aísla el equipo para que el ataque no se propague.',
      'Orden: detectar → contener → erradicar → recuperar → lecciones aprendidas.',
    ],
    aprendiste: 'Las fases de la respuesta a incidentes son: detección y análisis, contención, erradicación, recuperación y lecciones aprendidas (modelo basado en el NIST). Contener primero evita que el daño crezca.',
    reto: {
      tipo: 'ordenar',
      instruccion: 'Toca las fases en el orden correcto.',
      pasos: [
        'Detectar y analizar el incidente',
        'Contener: aislar el equipo afectado de la red',
        'Erradicar: eliminar el malware y cambiar credenciales',
        'Recuperar: restaurar servicios desde respaldos limpios',
        'Lecciones aprendidas: documentar y mejorar',
      ],
    },
  },
  {
    id: '5.3',
    capitulo: 5,
    titulo: 'Operación Apagón',
    concepto: 'Misión integradora final',
    xp: 250,
    tiempoObjetivo: 420,
    insignia: 'guardian',
    briefing: [
      { personaje: 'cero', texto: 'Llegaste lejos, agente. Pero mi plan final ya está en marcha: apagaré la red eléctrica (ficticia) de la ciudad.' },
      { personaje: 'pixel', texto: 'Cero dejó la orden de activación en su servidor de control. Si encuentras el código de cancelación, lo detenemos.' },
      { personaje: 'hernandez', texto: 'Tienes autorización judicial para revisar srv-null. Usa todo lo que aprendiste.' },
    ],
    objetivos: ['Escanea srv-null', 'Encuentra la credencial en los registros', 'Conéctate y decodifica el código de cancelación', 'Repórtalo'],
    pistas: [
      'Escanea y luego revisa /logs. Busca la palabra "clave" con grep.',
      'La clave está en Base64. Decodifícala y úsala con: conectar srv-null cero <clave>',
      'Después de conectarte, lee /control/orden.txt y decodifica el código.',
    ],
    aprendiste: '¡Misión cumplida! Usaste reconocimiento, análisis de registros, decodificación, acceso autorizado y reporte: el ciclo completo de un analista de seguridad. Recuerda: estas habilidades solo se usan con permiso y para proteger.',
    reto: {
      tipo: 'terminal',
      objetivo: 'Encuentra el código de cancelación y repórtalo: reportar <código>',
      comandos: ['scan', 'ls', 'cd', 'cat', 'grep', 'base64', 'conectar', 'reportar', 'ayuda'],
      respuesta: 'FLAG{apagon_cancelado}',
      entorno: {
        host: 'srv-null',
        puertos: [
          { n: 22, servicio: 'ssh' },
          { n: 8080, servicio: 'panel-control' },
        ],
        archivos: {
          '/orden_judicial.txt': 'Autorización para revisar: srv-null.',
          '/logs/panel.log': [
            '23:50 inicio de sesión: cero',
            '23:51 cambio de configuración',
            `23:52 clave temporal guardada: ${b64encode('Apagon#99')}`,
            '23:53 programada orden de apagado',
          ].join('\n'),
        },
        conexion: {
          host: 'srv-null',
          usuario: 'cero',
          clave: 'Apagon#99',
          archivos: {
            '/control/orden.txt': `ORDEN DE APAGADO ACTIVA\nCódigo de cancelación (Base64): ${b64encode('FLAG{apagon_cancelado}')}`,
          },
        },
      },
    },
  },
];

export const misionPorId = (id: string) => MISIONES.find((m) => m.id === id);
export const misionesDeCapitulo = (c: number) => MISIONES.filter((m) => m.capitulo === c);
export function siguienteMision(id: string) {
  const i = MISIONES.findIndex((m) => m.id === id);
  return i >= 0 ? MISIONES[i + 1] : undefined;
}
