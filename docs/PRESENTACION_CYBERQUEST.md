# CyberQuest: presentación técnica

Guion por diapositivas. Fuente: `graphify-out/GRAPH_REPORT.md` y `graphify-out/graph.json` (568 nodos, 1551 aristas, 40 comunidades tras sumar `supabase/schema.sql`). Solo se abrió código para confirmar el cálculo de XP y las columnas y políticas del esquema.

---

## Diapositiva 1. CyberQuest

En pantalla:
- Juego móvil para aprender ciberseguridad
- Expo + React Native + TypeScript
- Recurso: `assets/splash-icon.png` (logo `>_` neón cian)

Notas del presentador:
CyberQuest es una app educativa de ciberseguridad con formato de juego. El jugador crea un agente, avanza por una historia de misiones, resuelve retos tipo terminal y CTF, y puede competir en duelos. Funciona sin conexión y tiene un modo en línea opcional. El logo es un prompt de terminal `>_` en un cuadrado redondeado, la misma idea en todos los íconos del proyecto.

---

## Diapositiva 2. Qué hace la app

En pantalla:
- Modo historia: 15 misiones agrupadas en capítulos
- 8 retos CTF y duelos (local, bot, contrarreloj, en línea)
- Pre-test y post-test para medir aprendizaje
- Insignias, XP, niveles y ranking global
- Manual del agente con la teoría

Notas del presentador:
El núcleo es el modo historia: cada misión tiene un briefing, uno o más retos y una pantalla de resultado con estrellas y XP. Los retos son de cinco tipos (opción múltiple, ordenar, clasificar, código y terminal simulada). La Arena agrupa los duelos CTF. La evaluación previa y posterior (`evaluacion.tsx`) sirve para comparar cuánto sabía el jugador antes y después. Cada misión cierra con una tarjeta "Lo que aprendiste", que en la misión "Código del agente" cita el Código Penal Federal de México (art. 211 bis 1 a 211 bis 7) para dejar claro que el hacking ético necesita autorización por escrito y un alcance definido.

---

## Diapositiva 3. Stack tecnológico

En pantalla:
- Expo SDK 58, React Native 0.88.1, React 19.3
- TypeScript 6.0 (strict), SQL y PL/pgSQL, Python para scripts
- Expo Router (navegación por archivos en `src/app/`)
- Zustand 5 (estado global)
- expo-sqlite (datos locales), AsyncStorage (sesión)
- expo-audio, expo-haptics, expo-linking, expo-constants
- Supabase (PostgreSQL + Realtime) con supabase-js 2.119
- EAS Build para generar el APK

Notas del presentador:
Todo el código de la app es TypeScript. El backend en línea es Supabase, y la lógica del servidor está escrita como funciones SQL (RPC) en `supabase/`. Hay dos scripts en Python: `generar_audio.py` sintetiza la música y los efectos con numpy, y `generar_iconos.py` dibuja el ícono y el splash. `react-native-web` y `react-dom` permiten correr la app en el navegador, y para eso existe una versión web de la base de datos (`db.web.ts`).

---

## Diapositiva 4. Por qué este stack

En pantalla:
- Una sola base de código para Android, iOS y web
- Funciona sin conexión: todo el progreso vive en SQLite
- Lo en línea es opcional y no bloquea el juego
- Sin servidor propio: funciones SQL en Supabase
- Build en la nube con EAS, sin Android Studio

Notas del presentador:
Para una app educativa que se va a probar en celulares de estudiantes, Expo reduce mucho el costo: se prueba con Expo Go o con un APK generado por EAS con el perfil `preview`. SQLite guarda misiones, evaluaciones y ajustes en el dispositivo, así que no hace falta cuenta para jugar. Supabase agrega ranking, respaldo en la nube y duelos en tiempo real. La documentación justifica dos decisiones: usar funciones SQL en vez de Edge Functions para no mantener otro runtime, y guardar en la app solo la clave `anon` (nunca `service_role`), con la seguridad resuelta en la base de datos. Zustand es un store chico y sin boilerplate, suficiente para un solo estado de juego.

---

## Diapositiva 5. Organización del proyecto

En pantalla:
- `src/app/`: pantallas y rutas (Expo Router)
- `src/components/`: kit de UI, retos, terminal, avatar, efectos
- `src/engine/`: lógica pura (terminal, código, puntuación, avatar)
- `src/content/`: misiones, capítulos, retos CTF, insignias, manual
- `src/store/useJuego.ts`: estado global
- `src/db/`: SQLite nativo y versión web
- `src/services/`: audio, auth, sync, arena en línea, Supabase
- `scripts/` y `supabase/`

Notas del presentador:
La separación sigue capas. El contenido (`content`) es data: qué misiones hay, qué retos tienen, qué insignias existen. El motor (`engine`) es lógica sin interfaz: simula una terminal con sistema de archivos, revisa el código del jugador por reglas en vez de ejecutarlo, calcula estrellas, XP y nivel, y genera avatares de pixel art. Las pantallas solo leen el store y llaman al motor. `scripts/probar-motor.ts` (`npm run test:motor`) resuelve las 15 misiones y los 8 retos CTF de forma automática para comprobar que todos tienen solución.

---

## Diapositiva 6. God nodes: los nodos más conectados

En pantalla:
| Nodo | Conexiones | Qué es |
|---|---|---|
| `useJuego` | 47 | Store global (Zustand) |
| `T()` | 40 | Texto con tipografía del tema |
| `Button()` | 33 | Botón estándar |
| `Card()` | 33 | Tarjeta contenedora |
| `Screen()` | 28 | Marco de pantalla con safe area |
| `DueloOnline()` | 25 | Duelo en tiempo real |
| `Header()` | 24 | Encabezado con volver |
| `Mono()` | 22 | Texto monoespaciado (estética terminal) |

Recurso: captura de `graphify-out/graph.html` con estos nodos resaltados.

Notas del presentador:
Seis de los nodos más conectados están en `src/components/ui.tsx`. Es un kit de UI propio que usan todas las pantallas, y por eso la app tiene un aspecto uniforme. `useJuego` tiene más conexiones que cualquier otro nodo porque toda pantalla que muestra o cambia progreso pasa por él. `DueloOnline()` es la función más compleja del proyecto: llama a 23 piezas distintas, entre ellas búsqueda de rival, suscripción en tiempo real, corrección del desfase de reloj, retos CTF, sonido, vibración y el kit de UI.

---

## Diapositiva 7. Por qué `useJuego` une las comunidades

En pantalla:
- Conecta con 3 comunidades: 26 + 16 + 5 aristas
- Acceso y perfil: sesión, insignias, XP, sincronización
- Pantallas: historia, misión, reto, resultado, arena, ranking
- Agente y duelos: crear agente, duelo local y en línea
- Es el único camino entre la UI y SQLite/Supabase

Notas del presentador:
En el grafo, `useJuego` tiene 47 aristas. 26 van a la comunidad "Acceso, perfil e insignias": `Acceso()`, `Perfil()` y `RootLayout()`, además de las funciones que el store llama hacia abajo. Esas son la base local (`initDB`, `guardarProgreso`, `getProgreso`, `kvSet`, `borrarTodo`), la sincronización (`subirProgreso`, `bajarProgreso`, `subirEvaluacion`), la autenticación (`sesionActual`, `actualizarAvatar`) y la puntuación (`calcularXP`, `calcularEstrellas`, `nivelDesdeXP`). 16 aristas van a "Pantallas y navegación": `Bienvenida`, `Historia`, `Briefing`, `RetoPantalla`, `Resultado`, `Arena`, `Ranking` y `Evaluacion` leen el store. 5 van a "Agente y duelos CTF": `CrearAgente`, `DueloLocal` y `DueloOnline`.
Las pantallas no llaman directo a la base de datos ni a Supabase, y por eso `useJuego` queda como puente. El store guarda en SQLite, calcula insignias y nivel, y sincroniza en segundo plano si hay sesión. Si mañana cambia la base, solo hay que tocar `useJuego` y `db`. El reporte sugiere partir esta comunidad porque su cohesión es baja (0,07). Una opción razonable es separar el store en partes (progreso, sesión, duelos) sin cambiar su interfaz.

---

## Diapositiva 8. Orden de construcción (reconstruido)

En pantalla:
1. Proyecto Expo, TypeScript strict, `app.json`, íconos
2. Kit de UI (`ui.tsx`) y navegación con Expo Router
3. Contenido: capítulos, misiones, retos, manual
4. Motor: terminal, revisión de código, puntuación
5. Persistencia local: SQLite y versión web
6. Store `useJuego` y pantallas de historia, reto y resultado
7. Evaluación pre y post, insignias, perfil
8. Agente con avatar, audio 8-bit, efectos
9. Modo en línea: Supabase, ranking, arena, duelos
10. Pruebas del motor y build con EAS

Notas del presentador:
El orden sale de las dependencias del grafo, no del historial de git (hay un solo commit). Las piezas de abajo, como el kit de UI, el contenido y el motor, no dependen de nada del proyecto. El store depende de la base y del motor, y las pantallas dependen del store. El modo en línea se apoya en todo lo anterior y además es opcional, así que tiene sentido que haya llegado al final. El documento `AUDIO_Y_AVATARES.md` habla de una "v1.1", lo que confirma que audio y avatares se agregaron después de la primera versión jugable.

---

## Diapositiva 9. Módulo: estado y persistencia

En pantalla:
- `useJuego`: `cargar`, `completarMision`, `guardarEvaluacion`, `guardarAgente`, `registrarDuelo`, `sincronizar`, `reiniciar`
- Derivados: `xpTotal`, `insigniasObtenidas`, `misionDesbloqueada`, `misionActual`, `historiaTerminada`
- `db.ts` / `db.web.ts`: `initDB`, `getProgreso`, `guardarProgreso`, `getEvaluaciones`, `kvGet`, `kvSet`, `borrarTodo`
- `sync.ts`: `subirProgreso`, `bajarProgreso`, `subirEvaluacion`

Notas del presentador:
`cargar` abre la base y llena el store al iniciar. `completarMision` calcula estrellas y XP, guarda la fila de progreso, recalcula insignias y avisa si el jugador subió de nivel. Si hay sesión, dispara la sincronización en segundo plano y no espera la respuesta. `registrarDuelo` suma victorias, derrotas y empates, y da 50 XP por victoria. `kvGet` y `kvSet` son un almacén clave-valor para ajustes, por ejemplo el volumen. `db.web.ts` tiene las mismas funciones pero escribe en el almacenamiento del navegador. Expo elige el archivo según la plataforma, así que el resto del código no cambia.

---

## Diapositiva 10. Módulo: motor de retos

En pantalla:
- `terminal.ts`: terminal simulada con sistema de archivos (`ejecutar`, `ruta`, `hijos`)
- `codigo.ts`: `revisarCodigo` por reglas
- `puntuacion.ts`: `calcularEstrellas`, `calcularXP`, `nivelDesdeXP`, `puntosRonda`, `nombreRango`
- `base64.ts`: codificar y decodificar para retos CTF
- `Retos.tsx`: vistas de opción, ordenar, clasificar, código, terminal
- `TerminalView.tsx`: consola interactiva con chips de comandos
- Recurso: `docs/screenshots/reto-terminal.png` (Contrarreloj, ronda 3, terminal conectada a `pc-oficina`)

Notas del presentador:
La terminal es una clase que interpreta comandos sobre un árbol de carpetas en memoria. El jugador escribe o toca chips con comandos y el motor responde como una shell. Los retos de código no se ejecutan: `revisarCodigo` busca patrones y así se evita correr código arbitrario en el teléfono. `calcularXP` da la XP base menos un costo por pista, con un mínimo de la mitad de la base. Para pasar del nivel n al n+1 se necesitan 250 × (n + 1) XP. Cada vista de reto recibe `onExito` y `onFallo`, y la pantalla del reto decide qué hacer en cada caso.

---

## Diapositiva 11. Módulo: pantallas y kit de UI

En pantalla:
- Entrada: `Bienvenida` (index), `Acceso`, `CrearAgente`
- Pestañas (APK v4): Aprender, Practicar, Ranking, Perfil
- Inicio con meta diaria de XP, vidas y racha
- Misión: `Briefing` → `RetoPantalla` → `Resultado`
- Otras: `Evaluacion`, `Manual`, `Duelo`
- UI: `Screen`, `Header`, `Card`, `Button`, `T`, `Mono`, `Chip`, `ProgressBar`, `AvisoLegal`
- Efectos: `Cursor`, `TextoTecleado`, `PistaSheet`

Notas del presentador:
Cada archivo dentro de `src/app/` es una ruta. `(tabs)` agrupa las cuatro pestañas principales. `mision/[id]`, `reto/[id]` y `resultado/[id]` son rutas dinámicas que reciben el id de la misión. `PistaSheet` es la hoja que se abre para pedir pistas, y cada pista resta XP. `Cursor` y `TextoTecleado` dan el efecto de terminal con cursor parpadeante y texto que se escribe solo. `AvisoLegal` aparece en contenidos sensibles. El APK v4 incluye cambios posteriores al código local y al grafo: las pestañas `Historia` y `Arena` del código ahora se llaman Aprender y Practicar. La pestaña Aprender suma arriba la racha, las vidas y una meta diaria de XP.

---

## Diapositiva 12. Módulo: agente, duelos y modo en línea

En pantalla:
- `agente.tsx`: alias y avatar, funciona sin conexión
- `duelo.tsx`: `Duelo`, `DueloLocal`, `DueloOnline`, `Tablero`, `Final`
- `arenaOnline.ts`: `buscarDuelo`, `cancelarBusqueda`, `suscribirDuelo`, `enviarFlag`, `finalizarDuelo`, `obtenerRanking`, `desfaseReloj`
- `auth.ts`: `registrar`, `entrar`, `salir`, `aliasDisponible`, `borrarCuenta`

Notas del presentador:
El duelo en línea sigue este ciclo: `buscarDuelo` pone al jugador en una cola. Cuando hay rival, `suscribirDuelo` escucha los cambios del duelo por Supabase Realtime. Cada respuesta se manda con `enviarFlag`, y `finalizarDuelo` cierra la partida. `desfaseReloj` calcula la diferencia entre el reloj del teléfono y el del servidor para que el contrarreloj sea justo. `retosAleatorios` elige los retos CTF de la partida. El duelo local y el bot usan el mismo tablero sin red. La sesión de Supabase se guarda en AsyncStorage para no pedir login cada vez.

---

## Diapositiva 12 bis. Esquema de Supabase y persistencia híbrida

En pantalla:
- SQLite es la fuente principal y Supabase es copia y modo en línea
- 6 tablas: `perfiles`, `progreso_mision`, `evaluaciones`, `retos_ctf`, `cola`, `duelos`
- RLS activo en todas; ninguna tabla acepta UPDATE desde la app
- 11 funciones RPC `security definer`; `duelos` publicada en Realtime

Notas del presentador:
El progreso se guarda primero en SQLite (`expo-sqlite`) y la app funciona sin red. Con sesión, `sync.ts` llama a `sincronizar_progreso(jsonb)`, que sube las filas locales a `progreso_mision` y recalcula `xp_total` del perfil como la suma de XP de misiones más 50 por victoria y 10 por derrota.
Las tablas son estas. `perfiles` es una fila por usuario de `auth.users`, con alias único (3 a 20 caracteres), rol (`jugador` o `docente`), `xp_total`, `rango` (empieza en 1000), victorias, derrotas y `avatar` en jsonb. La crea el trigger `al_crear_usuario` con `crear_perfil()`. `progreso_mision` tiene clave (jugador, misión), con estrellas de 0 a 3, intentos, pistas usadas y XP entre 0 y 250. `evaluaciones` guarda los puntajes pre y post de 0 a 100. `retos_ctf` guarda solo el hash de cada flag, nunca la flag en texto. `cola` es la sala de espera para emparejar. `duelos` tiene los dos jugadores, los retos, el estado, los puntos, los retos resueltos, los intentos en jsonb y el ganador.
Las políticas RLS son pocas y solo de lectura. Cualquier usuario autenticado puede leer los perfiles (eso alimenta el ranking). Cada jugador ve su propio progreso y sus evaluaciones, y puede insertar evaluaciones propias. En un duelo solo lo ven sus dos participantes. `retos_ctf` y `cola` no tienen políticas, así que solo se tocan desde las funciones.
Las funciones RPC son `alias_disponible` (también para `anon`), `hora_servidor`, `sincronizar_progreso`, `buscar_duelo`, `cancelar_busqueda`, `obtener_duelo`, `enviar_flag`, `finalizar_duelo`, `actualizar_mi_avatar` y `borrar_mi_cuenta`. `enviar_flag` compara el hash y suma puntos en el servidor. `finalizar_duelo` da +25 de rango y +50 XP al ganador y resta 20 de rango al perdedor, con piso en 0. Como la app solo tiene la clave `anon` y no puede hacer UPDATE, un cliente modificado no puede inflar sus puntos.
Una diferencia para mencionar: la fila local guarda `mejor_tiempo`, pero `progreso_mision` en Supabase no tiene esa columna.

---

## Diapositiva 13. Módulo: audio y avatares

En pantalla:
- `audio.ts`: `reproducirMusica`, `efecto`, `prepararModo`
- 3 pistas (menú, misión, duelo) y 6 efectos (click, correcto, error, cuenta, flag, logro)
- Sonidos 8-bit tipo NES generados por `generar_audio.py`, licencia CC0
- `avatar.ts`: `generarPixeles`, `avatarDesdeTexto`, `avatarAleatorio`
- `Avatar.tsx`: grilla de 12×12 píxeles

Notas del presentador:
Todo el audio es original: el script lo sintetiza con ondas cuadradas, ruido y percusión, así que no hay problemas de licencia. Los créditos aclaran la política para reemplazarlo: se aceptan CC0 o CC-BY de OpenGameArt y se evitan GPL y licencias no comerciales. Los ajustes de sonido quedan guardados en SQLite. El avatar es un objeto con 9 índices de opciones que se convierte en una grilla de píxeles. `avatarDesdeTexto` genera un avatar estable a partir del alias, y por eso un rival en línea siempre se ve igual aunque no haya elegido avatar.

---

## Diapositiva 14. Flujo 1: entrada y perfil

En pantalla:
1. `RootLayout` carga el store y arranca la música del menú
2. `Bienvenida` muestra el avatar y el nombre si ya hay agente
3. Sin agente: `CrearAgente` (alias + avatar)
4. Pre-test opcional (`Evaluacion`, se puede omitir)
5. Opcional: `Acceso` para registrarse en línea
6. Aprender: meta diaria de XP, vidas y racha (APK v4)
7. `Perfil`: XP, nivel, insignias, ajustes de sonido

Notas del presentador:
Al abrir la app, `RootLayout` llama a `cargar` del store, que inicializa SQLite y trae el progreso guardado. Si es la primera vez, el jugador crea su agente. El agente vive solo en el dispositivo hasta que el jugador se registra. `Acceso` valida el formulario y mide la fuerza de la contraseña con `fuerza()`. Al iniciar sesión, `sincronizar` sube el progreso local y baja el de la nube. En `Perfil` se ven la XP total, el nivel, las insignias ganadas y los ajustes. En el APK v4 la pestaña Aprender muestra la racha, 5 vidas y una meta diaria de 30 XP. El Repaso rápido de Practicar no gasta vidas y las recupera todas.

---

## Diapositiva 15. Flujo 2: misión y resultado

En pantalla:
1. Aprender (`Historia` en el código): unidades y misiones en un camino, bloqueadas y desbloqueadas
2. `Briefing`: contexto de la misión
3. `RetoPantalla`: uno o más retos, con pistas opcionales
4. `completarMision`: estrellas, XP, insignias, nivel
5. `Resultado`: estrellas, +XP, tiempo, pistas, "Lo que aprendiste"
6. `Continuar` → siguiente misión
Recurso: `test.jpg.jpeg`

Notas del presentador:
`misionDesbloqueada` decide qué misiones se pueden jugar según el progreso. Durante el reto, la app cuenta el tiempo, las pistas y los fallos. Al terminar, `completarMision` calcula las estrellas con las pistas usadas y el tiempo comparado con el tiempo objetivo, y la XP con la fórmula de la diapositiva 10. La pantalla `Resultado` recibe esos valores por parámetros de la ruta y muestra la tarjeta de aprendizaje. Si fue la última misión, `historiaTerminada` habilita el post-test.

---

## Diapositiva 16. Flujo 3: duelo

En pantalla:
1. Practicar (`Arena` en el código): repaso rápido, retos CTF por nivel, contrarreloj, duelo vs byte_bot o en línea
2. En línea: `buscarDuelo` → rival encontrado
3. Retos CTF aleatorios, respuesta con `enviarFlag`
4. Marcador en vivo por Realtime
5. `Final`: resultado y `registrarDuelo` (+50 XP por victoria)
6. `Ranking` global
Recurso: `docs/screenshots/duelo-online.png` (duelo contra byte_bot con marcador 0 a 0; el modo en línea pide sesión)

Notas del presentador:
El modo en línea solo está disponible si hay sesión, y `requiereOnline` lo comprueba. Mientras busca rival, el jugador puede cancelar. En la partida, los dos ven los mismos retos y el marcador se actualiza en vivo. Al terminar, el resultado se guarda en las estadísticas locales y en Supabase, y aparece en el ranking global.

---

## Diapositiva 17. Hallazgos de la auditoría

En pantalla:
- Captura de resultado: 3 estrellas con +0 XP
- Texto de la tarjeta "Lo que aprendiste" con poco contraste
- `android-icon-monochrome.png` se ve vacío
- `mejor_tiempo` existe en SQLite pero no en `progreso_mision`
- Comunidades con cohesión baja: "Acceso, perfil e insignias" (0,07) y "Pantallas y navegación" (0,13)

Notas del presentador:
La captura `test.jpg.jpeg` muestra la misión "Código del agente" con 3 estrellas, 0 pistas, 25 segundos y +0 XP. En el código actual eso no debería pasar: la misión da 100 XP de base y `calcularXP(100, 0)` devuelve 100. Antes de tratarlo como bug hay que reproducirlo. Puede venir de una build vieja o de que el parámetro `xp` no llegó a la ruta `resultado/[id]`.
En la misma captura, el texto de la lección se lee mal sobre el fondo oscuro, y conviene subir el contraste.
El ícono monocromo de Android se renderizó como un cuadrado blanco sin el glifo `>_`. Si el glifo es blanco sobre transparente puede ser solo un problema de visualización, pero hay que verlo en un Android 13 o superior con íconos temáticos activados.
El esquema de Supabase ya está en el grafo. La tabla local de progreso tiene `mejor_tiempo` y la remota no, así que el mejor tiempo no se respalda en la nube ni se recupera en otro dispositivo.
La cohesión baja de la comunidad central coincide con lo de la diapositiva 7: `useJuego` concentra demasiadas responsabilidades.

---

## Diapositiva 18. Mapa del proyecto (grafo)

En pantalla:
- `graphify-out/graph.html`: 568 nodos, 40 comunidades
- Comunidades principales: pantallas, acceso/perfil, duelos, motor, audio
- Conexiones entre docs y código detectadas por el análisis

Notas del presentador:
Conviene mostrar el grafo en vivo, abierto en el navegador, y hacer zoom sobre `useJuego` para que se vean las tres comunidades que une. También sirve mostrar el grupo de `ui.tsx` en el centro, con todas las pantallas alrededor. El reporte detectó relaciones entre documentos: los ajustes de sonido del documento de audio usan la misma base SQLite que describe el README, y el APK de la guía de instalación sale del flujo de EAS que fija `AGENTS.md`.

---

## Dónde va cada recurso visual

| Recurso | Qué muestra | Diapositiva |
|---|---|---|
| `assets/splash-icon.png` | Logo `>_` grande, fondo transparente | 1 |
| `assets/icon.png` | Ícono de la app sobre azul oscuro | 1 o 3 |
| `assets/android-icon-foreground.png` + `android-icon-background.png` | Capas del ícono adaptativo de Android | 4 |
| `assets/favicon.png` | Versión web del logo | 4 (soporte web) |
| `assets/android-icon-monochrome.png` | Capa monocroma, se ve vacía | 17 |
| `test.jpg.jpeg` | Pantalla "Misión completada" | 15 (cómo luce) y 17 (bug de XP, contraste) |
| `graphify-out/graph.html` | Grafo interactivo | 6, 7 y 18 |
| `docs/screenshots/reto-terminal.png` | Contrarreloj con `TerminalView`, chips de comandos y pista del paso 1 | 10 |
| `docs/screenshots/duelo-online.png` | Duelo vs byte_bot: marcador, barras de progreso, temporizador y terminal | 16 |
| `supabase/schema.sql` (diagrama de tablas) | 6 tablas, RLS y funciones RPC | 12 bis |
