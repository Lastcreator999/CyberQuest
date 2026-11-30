import { Pregunta } from '@/engine/tipos';

/** Mismo cuestionario para el pre-test y el post-test, para comparar el aprendizaje. */
export const EVALUACION: Pregunta[] = [
  {
    pregunta: '¿Qué necesita un hacker ético antes de probar un sistema?',
    opciones: ['Un buen equipo', 'Autorización por escrito del dueño', 'Conocer al administrador', 'Nada'],
    correcta: 1,
    explicacion: 'Sin autorización no es hacking ético.',
  },
  {
    pregunta: 'Si alguien modifica tus calificaciones sin permiso, se rompe la…',
    opciones: ['Confidencialidad', 'Integridad', 'Disponibilidad'],
    correcta: 1,
    explicacion: 'La información fue alterada: integridad.',
  },
  {
    pregunta: '¿Cuál es una señal típica de phishing?',
    opciones: ['El mensaje no tiene enlaces', 'Te pide tu NIP con urgencia', 'Viene de tu maestro en persona', 'Es un recordatorio de cita'],
    correcta: 1,
    explicacion: 'La urgencia y la petición de datos secretos son señales de alerta.',
  },
  {
    pregunta: 'Base64 es…',
    opciones: ['Un cifrado seguro', 'Una codificación reversible sin llave', 'Un antivirus', 'Un tipo de contraseña'],
    correcta: 1,
    explicacion: 'Cualquiera puede decodificar Base64.',
  },
  {
    pregunta: 'La ofuscación de código sirve para…',
    opciones: ['Hacer el código más rápido', 'Hacerlo difícil de leer sin cambiar lo que hace', 'Cifrar la base de datos', 'Eliminar errores'],
    correcta: 1,
    explicacion: 'Dificulta la lectura y la ingeniería inversa.',
  },
  {
    pregunta: '¿Qué previene la inyección SQL?',
    opciones: ['Concatenar el texto del usuario', 'Consultas parametrizadas', 'Usar mayúsculas', 'Un monitor más grande'],
    correcta: 1,
    explicacion: 'Los parámetros hacen que la entrada se trate como dato.',
  },
  {
    pregunta: 'Un ataque XSS ocurre cuando una página…',
    opciones: ['Se carga lento', 'Muestra el texto del usuario como código HTML', 'Usa HTTPS', 'Tiene muchas imágenes'],
    correcta: 1,
    explicacion: 'Interpretar la entrada como HTML permite ejecutar scripts.',
  },
  {
    pregunta: 'En CVSS, una vulnerabilidad de 9.8 es…',
    opciones: ['Baja', 'Media', 'Crítica'],
    correcta: 2,
    explicacion: 'De 9.0 a 10.0 es crítica.',
  },
  {
    pregunta: 'Muchos intentos fallidos de inicio de sesión desde la misma IP indican…',
    opciones: ['Un usuario olvidadizo', 'Un ataque de fuerza bruta', 'Un respaldo', 'Una actualización'],
    correcta: 1,
    explicacion: 'Es el patrón típico de la fuerza bruta.',
  },
  {
    pregunta: 'Ante un incidente, ¿qué se hace justo después de detectarlo?',
    opciones: ['Publicarlo en redes', 'Contenerlo (aislar el equipo)', 'Formatear todo', 'Esperar'],
    correcta: 1,
    explicacion: 'Contener evita que el daño se propague.',
  },
];
