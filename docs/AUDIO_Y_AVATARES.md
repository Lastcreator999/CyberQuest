# Audio 8-bit y avatares — CyberQuest v1.1

## 1. ¿Qué se agregó?

| Función | Dónde está | Qué hace |
|---|---|---|
| **Crear agente** | `src/app/agente.tsx` | Alias + avatar pixel-art. Funciona **sin internet**: ya no eres "Invitado". |
| **Generador de avatares** | `src/engine/avatar.ts` | 6 cabezas × 5 ojos × 4 accesorios × 3 ropas × 5 pieles × 9 colores de pelo × 8 de ropa × 5 neones × 7 fondos (más de **4.5 millones** de combinaciones) y botón 🎲 Aleatorio. |
| **Dibujo del avatar** | `src/components/Avatar.tsx` | Dibuja la cuadrícula de 12 × 12 píxeles. Se usa en bienvenida, mapa, perfil, duelo y ranking. |
| **Música y efectos** | `src/services/audio.ts` | Música por pantalla (menú, misión, duelo) y efectos (clic, correcto, error, logro, cuenta regresiva, flag). |
| **Ajustes de sonido** | `src/app/(tabs)/perfil.tsx` → *Sonido* | Encender/apagar música y efectos, y volumen de la música. Se guarda en SQLite. |
| **Efectos visuales** | `src/components/Efectos.tsx` | Cursor `_` parpadeante en la bienvenida y diálogos con efecto de máquina de escribir en el briefing (toca el texto para completarlo). |
| **Ícono y splash** | `assets/icon.png`, `assets/splash-icon.png`… | Logo neón `>_` (generado con `scripts/generar_iconos.py`). |
| **Avatar en línea** | `supabase/schema.sql` | Columna `avatar` y función `actualizar_mi_avatar`: tu rival ve tu avatar en el duelo y en el ranking. |

> Si ya tenías Supabase configurado, **vuelve a pegar y ejecutar** `supabase/schema.sql` en el SQL Editor.
> Es seguro: el archivo se puede ejecutar varias veces sin borrar datos.

## 2. Estructura de carpetas del audio

```
assets/audio/
├── musica/
│   ├── menu.mp3      → bienvenida, mapa, perfil, ranking, arena (lobby)
│   ├── mision.mp3    → pantalla de reto (/reto/...)
│   └── duelo.mp3     → duelos y contrarreloj (/duelo)
└── sfx/
    ├── click.mp3     → al tocar cualquier botón
    ├── correcto.mp3  → respuesta correcta
    ├── error.mp3     → respuesta incorrecta / derrota
    ├── logro.mp3     → insignia, subir de nivel, victoria, guardar agente
    ├── cuenta.mp3    → cuenta regresiva 3-2-1 y botón Aleatorio
    └── flag.mp3      → flag correcta en la Arena
```

Los archivos que vienen incluidos son **música y efectos 8-bit originales** creados para este proyecto con
`scripts/generar_audio.py` (sintetizador tipo NES: 2 ondas cuadradas, 1 triangular y ruido). Son de uso libre (CC0).

## 3. Cómo reemplazarlos con sonidos de OpenGameArt

1. Descarga el archivo desde OpenGameArt (botón de descarga en la página del recurso).
2. **iPhone no reproduce `.ogg`**: si el archivo es `.ogg` o `.wav` muy pesado, conviértelo a `.mp3`:
   ```bash
   sudo apt install ffmpeg                      # solo la primera vez (WSL)
   ffmpeg -i the_arplands.ogg -b:a 128k menu.mp3
   ```
3. Copia el `.mp3` a `assets/audio/musica/` o `assets/audio/sfx/` con **el mismo nombre** que el archivo
   que quieres reemplazar (por ejemplo `menu.mp3`).
4. Reinicia limpiando caché: `npx expo start -c --tunnel ngrok`.
5. Anota el crédito en `assets/audio/CREDITOS.md`.

Si prefieres otro nombre de archivo, cambia la ruta del `require()` en `src/services/audio.ts`
(constantes `MUSICA` y `EFECTOS`).

### Recomendaciones (todas con licencia **CC0**, verificadas en su página)

| Uso en el juego | Recurso | Autor | Por qué |
|---|---|---|---|
| `musica/menu.mp3` | [The Arplands](https://opengameart.org/content/the-arplands) | LordZintick | Chiptune alegre y aventurero, hecho para repetirse en loop. Viene en `.ogg`: conviértelo a `.mp3`. |
| `musica/mision.mp3` | [8-bit Concentration Loop](https://opengameart.org/content/8-bit-concentration-loop) | cosmac | Energía tranquila "de concentración": ideal para la terminal. Ya viene en `.mp3`. |
| `musica/duelo.mp3` | [Chip Bit Danger](https://opengameart.org/content/chip-bit-danger) | Sudocolon | Loop de acción con tensión, perfecto para los duelos. Viene en `.mp3`. |
| Efectos de interfaz | [7 Assorted Sound Effects (Menu, Level Up)](https://opengameart.org/content/7-assorted-sound-effects-menu-level-up) | Joth | Trae *Level Up* → `logro`, *Menu Navigate* → `click`, *Menu Confirm* o *Item Pickup* → `correcto`, *Menu Error/Denied* → `error`. |
| `sfx/flag.mp3` | [8bit Menu Select](https://opengameart.org/content/8bit-menu-select) | Fupi | Sonido corto de "acción exitosa". |
| Más opciones | [CC0 Retro Music](https://opengameart.org/content/cc0-retro-music) | josepharaoh99 (colección) | Lista con más de 100 temas chiptune CC0 (batallas, victoria, cuevas, futurista…). |

**Sobre las licencias:** CC0 significa dominio público: no es obligatorio dar crédito, pero es buena práctica.
Si usas algo con licencia **CC-BY** (por ejemplo, el pack *8-bit Music Pack (Loopable)* de CodeManu), **sí**
debes dar crédito al autor (en `CREDITOS.md` y en la sección de referencias de tu documento).
Evita recursos con licencia GPL o "solo uso no comercial" si piensas publicar la app.

## 4. Generar de nuevo los sonidos o el ícono

```bash
pip install numpy pillow     # solo la primera vez (también necesitas ffmpeg para el audio)
npm run audio                # regenera assets/audio con el sintetizador 8-bit
npm run iconos               # regenera icon.png, splash-icon.png y los íconos de Android
```

Puedes cambiar las melodías editando las listas de notas en `scripts/generar_audio.py`
(por ejemplo `'E5', None, 'G5'…`, donde `None` es un silencio).

## 5. Cómo funciona el avatar (para la documentación)

- Un avatar es un objeto pequeño con 9 números (índices de opciones), por ejemplo:
  `{ "peinado": 0, "ojos": 1, "accesorio": 1, "ropa": 0, "piel": 1, "colorPelo": 0, "colorRopa": 2, "acento": 2, "fondo": 1 }`.
- `generarPixeles()` pinta capas sobre una cuadrícula de 12 × 12: cuerpo → ropa → cabello/capucha → ojos → accesorio.
- `Avatar.tsx` une los píxeles iguales de cada fila para dibujar pocas vistas (rápido incluso en listas).
- Se guarda en SQLite (`kv` → `agente`) y, si tienes cuenta, en Supabase (`perfiles.avatar`).
- Los jugadores sin avatar reciben uno fijo calculado a partir de su alias (`avatarDesdeTexto`).
