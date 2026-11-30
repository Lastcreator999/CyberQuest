# CyberQuest 🛡️

Videojuego móvil educativo de ciberseguridad con modo historia y Arena multijugador.
Proyecto Final de Aplicaciones Móviles · Android e iOS con un solo código.

- **Lenguaje principal:** TypeScript (React Native + Expo SDK 58)
- **Base de datos local:** SQLite (expo-sqlite)
- **Backend opcional:** Supabase (PostgreSQL + Realtime) con SQL / PL/pgSQL

## Inicio rápido

```bash
npm install
npx expo start          # en la misma red Wi-Fi
npx expo start --tunnel ngrok  # si usas WSL o redes distintas (o: npm run tunnel)
```

Escanea el código QR con **Expo Go** (Android) o con la **Cámara** (iPhone).
La guía paso a paso para WSL y PowerShell está en **[docs/GUIA_INSTALACION.md](docs/GUIA_INSTALACION.md)**.

## ¿Qué funciona sin configurar nada?

Todo el modo historia (15 misiones), la Arena contra bot, el contrarreloj, el perfil, las insignias,
el pre-test / post-test y el manual. El progreso se guarda en SQLite dentro del teléfono.

Para la **Arena en línea, el ranking global y el respaldo en la nube** hay que configurar Supabase
(gratis): ver la sección 6 de la guía.

## Estructura de carpetas

```
cyberquest/
├── src/
│   ├── app/                    # Pantallas (Expo Router: cada archivo es una ruta)
│   │   ├── _layout.tsx         # Raíz: carga la base local y la sesión
│   │   ├── index.tsx           # 1. Bienvenida
│   │   ├── acceso.tsx          # 2. Registro / inicio de sesión
│   │   ├── (tabs)/             # Navegación por pestañas
│   │   │   ├── historia.tsx    # 3. Mapa de operaciones
│   │   │   ├── arena.tsx       # 9. Lobby de la Arena
│   │   │   ├── ranking.tsx     # 11. Clasificación
│   │   │   └── perfil.tsx      # 12. Perfil e insignias
│   │   ├── mision/[id].tsx     # 4. Briefing narrativo
│   │   ├── reto/[id].tsx       # 5-7. Reto de la misión + pistas
│   │   ├── resultado/[id].tsx  # 8. Resultado de misión
│   │   ├── duelo.tsx           # 10. Duelo (bot / contrarreloj / en línea)
│   │   ├── agente.tsx          # Crear / editar agente (alias + avatar pixel-art)
│   │   ├── evaluacion.tsx      # Pre-test y post-test
│   │   └── manual.tsx          # Cómo jugar
│   ├── components/             # Sistema de diseño, Avatar, Efectos (cursor, texto tecleado) y vistas de retos
│   ├── content/                # Capítulos, 15 misiones, retos CTF, evaluación, insignias, manual
│   ├── engine/                 # Motor de retos, generador de avatares, Base64, validador, puntuación
│   ├── db/                     # SQLite (db.ts) y versión web (db.web.ts)
│   ├── services/               # audio.ts (música y efectos) y Supabase: auth, sincronización, Arena
│   └── store/                  # Estado global con Zustand
├── supabase/schema.sql         # Tablas, seguridad RLS y funciones del servidor
├── docs/                       # Guía de instalación y manual del juego
├── assets/
│   ├── audio/musica/           # menu.mp3, mision.mp3, duelo.mp3 (8-bit, en loop)
│   ├── audio/sfx/              # click, correcto, error, logro, cuenta, flag (.mp3)
│   └── icon.png, splash-icon.png…
├── scripts/                    # probar-motor.ts, generar_audio.py, generar_iconos.py
├── app.json                    # Configuración de Expo
├── eas.json                    # Perfiles para compilar APK / iOS en la nube
└── .env.example                # Plantilla de llaves de Supabase
```

## Comandos útiles

| Comando | Para qué |
|---|---|
| `npx expo start` | Inicia el servidor de desarrollo |
| `npm run tunnel` | Igual, pero accesible desde cualquier red con ngrok (ideal en WSL) |
| `npm run audio` | Vuelve a generar la música y los efectos 8-bit originales |
| `npm run iconos` | Vuelve a generar el ícono y el splash |
| `npx expo start -c` | Inicia limpiando la caché (úsalo si algo raro pasa) |
| `npm run typecheck` | Revisa errores de TypeScript |
| `npm run test:motor` | Prueba automática: resuelve las 15 misiones y los 8 retos CTF |
| `npx eas-cli build -p android --profile preview` | Genera un APK instalable (en la nube) |

## Notas técnicas (diferencias con el diseño E3)

- Los retos de código se validan con **reglas** (contiene / no contiene / expresiones regulares) en lugar de
  ejecutar el código con un intérprete: es más simple y no ejecuta código arbitrario en el teléfono.
- La sesión de Supabase se guarda con AsyncStorage (recomendación oficial de Supabase para Expo), porque
  SecureStore tiene límite de tamaño.
- El emparejamiento y la validación de flags usan funciones SQL (RPC) en lugar de Edge Functions: así todo el
  backend se instala pegando un solo archivo SQL.
