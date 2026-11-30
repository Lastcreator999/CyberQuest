# CyberQuest

- Juego móvil para aprender ciberseguridad
- Expo, React Native y TypeScript
- Funciona sin conexión, con modo en línea opcional

*[Visual recomendado]: `assets/splash-icon.png`, logo `>_` neón cian sobre fondo azul oscuro*
*[Layout Canva]: portada con logo centrado y título grande*

---

# Qué hace la app

- Historia de 15 misiones por capítulos
- 8 retos CTF y duelos (bot, local, en línea)
- Pre-test y post-test de aprendizaje
- XP, niveles, insignias y ranking

*[Visual recomendado]: `test.jpg.jpeg`, pantalla "Misión completada"*
*[Layout Canva]: texto a la izquierda, captura de celular a la derecha*

---

# Stack tecnológico

- Expo SDK 58, React Native 0.88, React 19
- TypeScript strict, SQL y PL/pgSQL, Python
- Expo Router, Zustand, expo-sqlite, expo-audio
- Supabase (PostgreSQL + Realtime) y EAS Build

*[Visual recomendado]: grilla de logos de las tecnologías y `assets/icon.png`*
*[Layout Canva]: cuadrícula de 2 × 4 íconos con etiqueta*

---

# Por qué este stack

- Un código para Android, iOS y web
- Progreso local en SQLite, sin cuenta
- Backend sin servidor: funciones SQL
- APK en la nube con EAS

*[Visual recomendado]: capas `android-icon-foreground.png` + `android-icon-background.png` y `favicon.png`*
*[Layout Canva]: cuatro tarjetas con ícono y frase corta*

---

# Organización del proyecto

- `src/app`: pantallas y rutas
- `src/engine` y `src/content`: lógica y datos
- `src/store`, `src/db`, `src/services`: estado y datos
- `scripts` y `supabase`: herramientas y backend

*[Visual recomendado]: árbol de carpetas como diagrama*
*[Layout Canva]: diagrama de capas apiladas*

---

# Los nodos más conectados

- `useJuego`: store global, 47 conexiones
- `T`, `Button`, `Card`, `Screen`, `Header`, `Mono`: kit de UI
- `DueloOnline`: llama a 23 piezas distintas

*[Visual recomendado]: captura de `graphify-out/graph.html` con estos nodos resaltados*
*[Layout Canva]: imagen grande con tabla chica al costado*

---

# useJuego une todo

- 26 conexiones con acceso, perfil e insignias
- 16 con pantallas y navegación
- 5 con agente y duelos
- Único camino entre UI y datos

*[Visual recomendado]: zoom del grafo sobre `useJuego` y sus tres comunidades*
*[Layout Canva]: nodo central con tres ramas de color*

---

# Orden de construcción

- Base: Expo, UI, rutas y contenido
- Motor, SQLite y store
- Evaluación, insignias, avatar y audio
- Supabase, duelos, pruebas y APK

*[Visual recomendado]: línea de tiempo de 10 pasos*
*[Layout Canva]: línea de tiempo horizontal*

---

# Estado y persistencia local

- `completarMision`: estrellas, XP, insignias, nivel
- `db.ts` y `db.web.ts`: misma API, otra plataforma
- `sync.ts`: sube y baja progreso con sesión

*[Visual recomendado]: diagrama pantalla → store → SQLite → Supabase*
*[Layout Canva]: diagrama de flujo de izquierda a derecha*

---

# Motor de retos

- Terminal simulada con sistema de archivos
- Código revisado por reglas, sin ejecutarlo
- XP: base menos pistas, mínimo la mitad
- Cinco tipos de reto con `onExito` / `onFallo`

*[Visual recomendado]: `docs/screenshots/reto-terminal.png`, terminal del Contrarreloj con chips de comandos*
*[Layout Canva]: captura de celular a la izquierda, viñetas a la derecha*

---

# Pantallas y kit de UI

- Entrada: bienvenida, acceso, crear agente
- Pestañas: Aprender, Practicar, Ranking, Perfil
- Misión: briefing, reto, resultado
- Efectos: cursor, texto tecleado, pistas

*[Visual recomendado]: mapa de rutas de `src/app/`*
*[Layout Canva]: diagrama de navegación en árbol*

---

# Agente, duelos y modo en línea

- Agente con alias y avatar, sin red
- Cola, emparejamiento y Realtime
- Flags validadas en el servidor
- Reloj corregido con `desfaseReloj`

*[Visual recomendado]: diagrama de secuencia del duelo en línea*
*[Layout Canva]: dos columnas, jugador A y jugador B*

---

# Esquema de Supabase

- 6 tablas con RLS activo
- Lectura limitada; ninguna tabla acepta UPDATE
- 11 funciones RPC `security definer`
- SQLite primero, Supabase como respaldo

*[Visual recomendado]: diagrama entidad-relación de `supabase/schema.sql`*
*[Layout Canva]: diagrama de tablas con flechas*

---

# Audio y avatares

- 3 pistas y 6 efectos 8-bit
- Sonidos generados por script, licencia CC0
- Avatares de pixel art de 12 × 12
- Avatar estable a partir del alias

*[Visual recomendado]: forma de onda de `menu.mp3` y tres avatares de ejemplo*
*[Layout Canva]: dos mitades, audio y avatares*

---

# Flujo: entrada y perfil

- Carga del progreso y música del menú
- Crear agente y pre-test opcional
- Registro en línea opcional
- Meta diaria, vidas y racha (APK v4)

*[Visual recomendado]: diagrama de pasos de la entrada*
*[Layout Canva]: pasos numerados en vertical*

---

# Flujo: misión y resultado

- Elegir misión en Aprender
- Briefing, reto y pistas opcionales
- Cálculo de estrellas y XP
- Resultado y "Lo que aprendiste"

*[Visual recomendado]: `test.jpg.jpeg`*
*[Layout Canva]: flujo de cuatro pasos con la captura al final*

---

# Flujo: duelo

- Elegir modo en Practicar
- Buscar rival y resolver retos CTF
- Marcador en vivo
- Resultado, rango y ranking

*[Visual recomendado]: `docs/screenshots/duelo-online.png`, duelo contra byte_bot con marcador y temporizador*
*[Layout Canva]: captura de celular centrada con pasos alrededor*

---

# Hallazgos de la auditoría

- 3 estrellas con +0 XP en la captura
- Texto de la lección con poco contraste
- Ícono monocromo de Android vacío
- `mejor_tiempo` no se respalda en la nube

*[Visual recomendado]: `test.jpg.jpeg` con marcas y `assets/android-icon-monochrome.png`*
*[Layout Canva]: dos capturas con anotaciones en rojo*

---

# Mapa del proyecto

- 568 nodos y 40 comunidades
- Kit de UI en el centro
- Conexiones entre docs y código

*[Visual recomendado]: `graphify-out/graph.html` en vivo o captura completa*
*[Layout Canva]: imagen a pantalla completa con título superpuesto*

---

## Guion oral por diapositiva

**1. CyberQuest.** Es una app educativa de ciberseguridad con forma de juego. El jugador crea un agente, avanza por misiones, resuelve retos de terminal y CTF, y compite en duelos. Funciona sin conexión y tiene un modo en línea opcional.

**2. Qué hace la app.** El modo historia tiene 15 misiones, cada una con briefing, retos y resultado. Hay cinco tipos de reto: opción múltiple, ordenar, clasificar, código y terminal. La evaluación previa y posterior mide cuánto aprendió el jugador. Cada misión cierra con una lección. En "Código del agente" la lección cita el Código Penal Federal de México (art. 211 bis 1 a 211 bis 7): el hacking ético necesita autorización por escrito y un alcance definido.

**3. Stack tecnológico.** La app está hecha en TypeScript con Expo y React Native. El backend es Supabase, con la lógica en funciones SQL. Dos scripts de Python generan el audio y los íconos. Con `react-native-web` la app corre también en el navegador.

**4. Por qué este stack.** Expo permite probar en celulares con Expo Go o con un APK de EAS sin Android Studio. SQLite guarda todo en el dispositivo, así que no hace falta cuenta. Las funciones SQL evitan mantener otro runtime en el servidor. La app solo tiene la clave `anon` y la seguridad vive en la base de datos.

**5. Organización.** El contenido es data y el motor es lógica sin interfaz. Las pantallas leen el store y llaman al motor. `npm run test:motor` resuelve las 15 misiones y los 8 retos CTF para comprobar que todos tienen solución.

**6. Nodos más conectados.** Seis de los diez nodos más conectados están en `ui.tsx`, el kit de UI que usan todas las pantallas. `useJuego` es el store y `DueloOnline` es la función más compleja: búsqueda, Realtime, reloj, retos, sonido y vibración.

**7. useJuego une todo.** Ninguna pantalla habla directo con SQLite ni con Supabase. El store guarda, calcula insignias y nivel, y sincroniza en segundo plano. Por eso conecta acceso y perfil, pantallas y duelos. La cohesión de su comunidad es baja (0,07), señal de que conviene partirlo en progreso, sesión y duelos.

**8. Orden de construcción.** El orden sale de las dependencias del grafo, porque el repositorio tiene un solo commit. Primero las piezas sin dependencias (UI, contenido, motor), después la base y el store, y al final el modo en línea, que es opcional. El documento de audio y avatares se llama "v1.1", así que esas partes llegaron después.

**9. Estado y persistencia local.** `completarMision` calcula estrellas y XP, guarda la fila, recalcula insignias y avisa si hubo subida de nivel. Si hay sesión sincroniza sin esperar. `db.web.ts` tiene la misma API que `db.ts` y Expo elige el archivo según la plataforma.

**10. Motor de retos.** La terminal interpreta comandos sobre un árbol de carpetas en memoria. Los retos de código se revisan por patrones para no ejecutar código arbitrario en el teléfono. La XP es la base menos un costo por pista, con mínimo de la mitad. Subir del nivel n al n+1 cuesta 250 × (n + 1) XP.

**11. Pantallas y kit de UI.** Cada archivo en `src/app/` es una ruta. `(tabs)` agrupa las cuatro pestañas: Aprender, Practicar, Ranking y Perfil. El APK v4 incluye cambios posteriores al código local y al grafo: las pestañas `Historia` y `Arena` del código ahora se llaman Aprender y Practicar. Misión, reto y resultado son rutas dinámicas por id. Cada pista que se pide en `PistaSheet` resta XP.

**12. Agente, duelos y modo en línea.** `buscarDuelo` mete al jugador en la cola. Cuando hay rival, `suscribirDuelo` escucha los cambios por Realtime. Las respuestas van con `enviarFlag` y `finalizarDuelo` cierra la partida. `desfaseReloj` corrige la diferencia de hora con el servidor para que el contrarreloj sea justo.

**13. Esquema de Supabase.** El progreso vive primero en SQLite y Supabase guarda una copia. `sincronizar_progreso` sube las filas y recalcula `xp_total` como la suma de XP de misiones más 50 por victoria y 10 por derrota. Las tablas son `perfiles` (alias, rol, XP, rango, victorias, derrotas, avatar), `progreso_mision` (estrellas de 0 a 3, XP de 0 a 250), `evaluaciones` (pre y post de 0 a 100), `retos_ctf` (solo el hash de la flag), `cola` y `duelos`. En RLS, los perfiles se leen entre usuarios autenticados para el ranking. Cada jugador lee su progreso y sus evaluaciones, y un duelo solo lo leen sus dos participantes. Ninguna tabla acepta UPDATE desde la app, así que puntos y rango solo cambian en el servidor. Al ganador de un duelo se le suman 25 de rango y 50 XP, y al perdedor se le restan 20 de rango.

**14. Audio y avatares.** El script sintetiza el audio con ondas cuadradas, ruido y percusión, y por eso es CC0. Para reemplazarlo se aceptan CC0 o CC-BY y se evitan GPL y licencias no comerciales. El avatar son 9 índices que se convierten en una grilla de píxeles. El que se genera desde el alias sale siempre igual.

**15. Flujo de entrada.** `RootLayout` carga el store y arranca la música. El jugador crea su agente y puede hacer el pre-test u omitirlo. Si se registra, `sincronizar` mezcla el progreso local con el de la nube. El perfil muestra XP, nivel, insignias y ajustes de sonido. En el APK v4, Aprender muestra la racha, 5 vidas y una meta diaria de 30 XP, y el Repaso rápido recupera las vidas.

**16. Flujo de misión.** Las misiones se eligen en Aprender, que en el APK v4 es un camino por unidades. `misionDesbloqueada` decide qué se puede jugar. Durante el reto se cuentan el tiempo, las pistas y los fallos. Al final se calculan estrellas y XP, y `Resultado` las muestra junto con la lección. Terminar la historia habilita el post-test.

**17. Flujo de duelo.** Los modos están en Practicar. El modo en línea exige sesión. Los dos jugadores ven los mismos retos y el marcador se actualiza en vivo. El resultado se guarda en las estadísticas locales y en Supabase, y se refleja en el ranking.

**18. Hallazgos.** La captura muestra 3 estrellas, 0 pistas y +0 XP. Con el código actual esa misión da 100 XP, así que hay que reproducirlo antes de llamarlo bug: puede ser una build vieja o un parámetro que no llegó a la ruta. El texto de la lección tiene poco contraste. El ícono monocromo se ve vacío y hay que probarlo en Android 13 o superior. `mejor_tiempo` se guarda en SQLite pero no existe en `progreso_mision`, así que no se recupera en otro dispositivo.

**19. Mapa del proyecto.** Conviene abrir el grafo en vivo y hacer zoom sobre `useJuego` para mostrar las tres comunidades que une. Con el esquema SQL ya incluido, el mapa tiene 568 nodos y 40 comunidades.
