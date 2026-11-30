/** Manual de reglas que se muestra en la pantalla "Cómo jugar". */
export type SeccionManual = { titulo: string; icono: string; puntos: string[] };

export const MANUAL: SeccionManual[] = [
  {
    titulo: '¿De qué trata?',
    icono: '🎯',
    puntos: [
      'Eres un agente junior de la Unidad de Respuesta a Incidentes (URI-MX). Tu misión: desmantelar al Sindicato NULL, una red de ciberdelincuentes ficticia.',
      'Cada misión te enseña un concepto real de ciberseguridad y te pide aplicarlo en un reto práctico.',
      'Todo ocurre en un entorno SIMULADO dentro de la app. Nada toca redes, servidores ni teléfonos reales.',
    ],
  },
  {
    titulo: 'Tu agente y el sonido',
    icono: '🎨',
    puntos: [
      'Crea tu agente con un alias y un avatar pixel-art (toca tu avatar en el mapa o en Perfil para editarlo). No necesitas internet.',
      'Usa 🎲 Aleatorio para probar combinaciones; hay más de 4.5 millones.',
      'En Perfil → Sonido puedes apagar la música o los efectos y cambiar el volumen.',
    ],
  },
  {
    titulo: 'Regla de oro (ética)',
    icono: '⚖',
    puntos: [
      'Un hacker ético solo prueba sistemas con permiso por escrito del dueño y dentro del alcance acordado.',
      'Usar estas técnicas en sistemas reales sin permiso es delito en México (Código Penal Federal, art. 211 bis 1 a 211 bis 7).',
      'Si encuentras una falla real, repórtala en privado al responsable (divulgación responsable).',
    ],
  },
  {
    titulo: 'Modo Historia',
    icono: '⌂',
    puntos: [
      '5 capítulos con 3 misiones cada uno (15 en total). Una misión se desbloquea al terminar la anterior.',
      'Cada misión tiene: briefing (la historia y los objetivos), el reto y un resumen de "lo que aprendiste".',
      'Tipos de reto: opción múltiple, clasificar mensajes, ordenar pasos, terminal simulada y editor de código.',
      'Al iniciar la historia puedes hacer el pre-test; al terminarla, el post-test, para medir cuánto aprendiste.',
    ],
  },
  {
    titulo: 'La terminal simulada',
    icono: '>_',
    puntos: [
      'Escribe "ayuda" para ver los comandos de cada misión. También puedes tocar los botones de comandos.',
      'ls (lista archivos) · cd (cambia de carpeta) · cat (lee un archivo) · grep (busca texto) · scan (escanea puertos) · base64 -d (decodifica) · conectar (inicia sesión) · reportar (envía tu respuesta).',
      'Puedes encadenar comandos con | , por ejemplo: cat /mensajes/interceptado.txt | base64 -d',
      'Cuando encuentres la respuesta, usa: reportar <tu respuesta>',
    ],
  },
  {
    titulo: 'Estrellas, XP y niveles',
    icono: '★',
    puntos: [
      '★ 1 estrella: completas la misión.  ★★ 2 estrellas: usaste como máximo 1 pista.  ★★★ 3 estrellas: sin pistas y dentro del tiempo objetivo.',
      'Cada misión da de 100 a 250 XP. Cada pista resta 10 XP (nunca recibes menos de la mitad).',
      'Para subir del nivel n al n+1 necesitas 250 × (n+1) XP. Se guarda tu mejor resultado; puedes repetir misiones.',
      'Las insignias se ganan por logros especiales (por ejemplo, terminar un capítulo sin pistas).',
    ],
  },
  {
    titulo: 'Pistas',
    icono: '💡',
    puntos: [
      'Cada misión tiene 3 pistas graduadas: la primera orienta, la última casi da la respuesta.',
      'Si fallas 2 veces, el juego te sugiere usar una pista. Usarlas reduce estrellas y XP, pero te ayudan a aprender.',
    ],
  },
  {
    titulo: 'Arena (CTF)',
    icono: '⚔',
    puntos: [
      'Capture the Flag: encuentra una cadena secreta con formato FLAG{...} escondida en archivos, registros o servicios simulados.',
      'Duelo: 3 rondas de 100 segundos. Flag correcta = 100 puntos + hasta 50 de bono por rapidez. Máximo 5 intentos por ronda. Gana quien sume más.',
      'Duelo de práctica: contra byte_bot, sin internet. Contrarreloj: tú solo contra el tiempo (máximo 450 puntos).',
      'Duelo en línea: contra otro jugador real (requiere cuenta). Victoria +25 puntos de rango, derrota −20.',
      'Rangos: Bronce, Plata (1,000+), Oro (1,200+), Platino (1,400+) y Élite (1,600+).',
    ],
  },
  {
    titulo: 'Juego limpio',
    icono: '🤝',
    puntos: [
      'En línea, las flags se validan en el servidor y solo se guardan como hash: no se pueden ver ni alterar desde la app.',
      'No compartas flags ni respuestas: la Arena es para practicar.',
      'Si te desconectas a mitad de un duelo en línea, el tiempo sigue corriendo.',
    ],
  },
  {
    titulo: 'Consejos de agente',
    icono: '🧠',
    puntos: [
      'Lee el briefing: casi siempre te dice dónde buscar.',
      'Empieza por ls y explora carpeta por carpeta. Los archivos .old, .bak y los registros (logs) suelen esconder secretos.',
      'Si ves texto raro que termina en = , probablemente es Base64: prueba base64 -d.',
      'En los retos de código, lee la lista de objetivos (✔ / ○) después de "Ejecutar pruebas": te dice qué falta.',
    ],
  },
];
