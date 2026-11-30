# Guía de instalación y pruebas — CyberQuest

Esta guía explica cómo correr el proyecto desde **Visual Studio Code con WSL** (recomendado) o desde
**PowerShell**, y cómo probarlo en tu **celular (Android o iPhone)** o en el **emulador de Android**.

> **Resumen corto:** instala Node.js 22 → `npm install` → `npx expo start --tunnel ngrok` → escanea el QR con Expo Go.
> Para probar sin compilar, instala `cyberquest_v4.apk` en el emulador o en un celular Android (sección 7.1).

### Qué incluye la versión v4

- Cuatro pestañas: **Aprender** (camino de unidades y misiones), **Practicar** (Repaso rápido, retos CTF
  por nivel, Contrarreloj, duelo contra `byte_bot` y duelo en línea 1 vs 1), **Ranking** y **Perfil**.
- **Meta diaria** de 30 XP, **5 vidas** y **racha** de días jugados, visibles arriba en Aprender.
- **Repaso rápido**: 8 ejercicios al azar de lo ya visto. No gasta vidas y las recupera todas.
- Persistencia híbrida: el progreso se guarda primero en el dispositivo con `expo-sqlite` y, si hay
  sesión iniciada, se sincroniza con **Supabase** (ranking, respaldo y duelos en línea).

---

## 1. ¿Qué lenguajes usa el proyecto?

| Lenguaje | Dónde | Para qué |
|---|---|---|
| **TypeScript (TSX)** | `src/` | Toda la app: pantallas, motor de retos, lógica del juego. Es JavaScript con tipos. |
| **React Native** (biblioteca, no lenguaje) | `src/app`, `src/components` | Construye la interfaz nativa para Android e iOS con el mismo código. |
| **SQL** (SQLite) | `src/db/db.ts` | Base de datos local dentro del teléfono. |
| **SQL / PL/pgSQL** (PostgreSQL) | `supabase/schema.sql` | Servidor opcional: tablas, seguridad y funciones del modo en línea. |
| **JSON** | `app.json`, `package.json`, `eas.json` | Configuración. |

---

## 2. ¿Qué necesitas descargar?

| Programa | ¿Obligatorio? | Dónde se instala | Enlace |
|---|---|---|---|
| **Node.js 22 LTS** (22.13 o mayor) | Sí | En WSL **o** en Windows (donde vayas a correr el proyecto) | WSL: con `nvm` (ver abajo) · Windows: https://nodejs.org |
| **Visual Studio Code** + extensión **WSL** | Recomendado | Windows | https://code.visualstudio.com |
| **Expo Go** | Sí, para probar en celular | Tu celular | Play Store / App Store (busca "Expo Go") |
| **Android Studio** | Solo si quieres el emulador | Windows | https://developer.android.com/studio |
| **Git** | Opcional | WSL | `sudo apt install git` |
| **Cuenta de Supabase** | Solo para el modo en línea | Web | https://supabase.com (plan gratuito) |

> **No necesitas Mac ni emulador de iOS.** En iPhone se prueba con **Expo Go** escaneando el QR con la cámara.

> ⚠ **Expo Go debe estar actualizado.** Este proyecto usa **Expo SDK 58**. Si Expo Go dice que el proyecto
> es incompatible, actualiza Expo Go desde la tienda.

---

## 3. Opción A (recomendada): WSL + celular con Expo Go

Todo se hace en la terminal de WSL dentro de VS Code.

### 3.1 Instalar Node.js en WSL (solo la primera vez)

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
# Cierra y vuelve a abrir la terminal de WSL, luego:
nvm install 22
node -v      # debe mostrar v22.13 o mayor
```

### 3.2 Colocar el proyecto

Guarda el proyecto **dentro de Linux** (no en `/mnt/c/...`, porque ahí es muy lento):

```bash
mkdir -p ~/proyectos
cd ~/proyectos
# Copia el zip desde tu carpeta de Descargas de Windows (cambia TU_USUARIO):
cp /mnt/c/Users/TU_USUARIO/Downloads/cyberquest.zip .
unzip cyberquest.zip        # si no tienes unzip: sudo apt install unzip
cd cyberquest
code .                      # abre VS Code conectado a WSL
```

### 3.3 Instalar dependencias y arrancar

En la terminal de VS Code (WSL):

```bash
npm install
npx expo start --tunnel ngrok        # o simplemente: npm run tunnel
```

- La primera vez te preguntará si quieres instalar `@expo/ngrok`: responde **Y**.
  (Si falla, instálalo tú: `npm i -g @expo/ngrok` y repite.)
- **Alternativa:** desde Expo SDK 58, `npx expo start --tunnel` (sin la palabra `ngrok`) usa el túnel
  de Expo, que pide iniciar sesión: primero `npx expo login` (cuenta gratuita de expo.dev).
  Si ves el error *"Couldn't create a signed tunnel URL… You're not logged in"*, usa cualquiera de las dos opciones.
- Se mostrará un **código QR**.
  - **Android:** abre Expo Go → "Scan QR code".
  - **iPhone:** abre la app **Cámara**, apunta al QR y toca el aviso de Expo Go.

**¿Por qué `--tunnel`?** WSL 2 tiene una red interna que tu celular no puede ver. El túnel publica
el servidor por internet y funciona con cualquier red (incluso datos móviles). Es un poco más lento.

### 3.4 (Opcional) Sin túnel: red en modo espejo

Si tu celular y tu PC están en el mismo Wi-Fi y quieres más velocidad:

1. En Windows, crea o edita el archivo `C:\Users\TU_USUARIO\.wslconfig` con:
   ```ini
   [wsl2]
   networkingMode=mirrored
   [experimental]
   hostAddressLoopback=true
   ```
2. En **PowerShell**: `wsl --shutdown` y vuelve a abrir WSL.
3. Si el celular se queda cargando, abre **Terminal como Administrador** (PowerShell) y ejecuta:
   ```powershell
   Set-NetFirewallHyperVVMSetting -Name '{40E0AC32-46A5-438A-A0B2-2B479E8F2E90}' -DefaultInboundAction Allow
   ```
4. En WSL: `npx expo start` (sin `--tunnel`). La IP del QR debe ser la de tu PC (como `192.168.x.x`),
   no una `172.x.x.x`.

---

## 4. Opción B: PowerShell + emulador de Android

El emulador de Android corre en Windows, así que lo más sencillo es **correr el proyecto también en Windows**.

### 4.1 Preparar Windows (solo la primera vez)

1. Instala **Node.js 22 LTS** desde https://nodejs.org (o en PowerShell: `winget install OpenJS.NodeJS.LTS`).
2. Instala **Android Studio**. Al abrirlo: *More Actions → Virtual Device Manager → Create device*
   (por ejemplo, Pixel 8 con la imagen de Android más reciente).
3. Configura la variable `ANDROID_HOME` (en PowerShell normal):
   ```powershell
   [Environment]::SetEnvironmentVariable("ANDROID_HOME", "$env:LOCALAPPDATA\Android\Sdk", "User")
   [Environment]::SetEnvironmentVariable("Path", $env:Path + ";$env:LOCALAPPDATA\Android\Sdk\platform-tools", "User")
   ```
   Cierra y vuelve a abrir PowerShell. Comprueba con `adb --version`.
4. Si PowerShell no deja ejecutar `npx`, permite scripts locales:
   ```powershell
   Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
   ```

### 4.2 Correr el proyecto

```powershell
mkdir C:\dev -Force
cd C:\dev
Expand-Archive $HOME\Downloads\cyberquest.zip -DestinationPath C:\dev
cd C:\dev\cyberquest
npm install
npx expo start
```

Con el emulador **abierto**, presiona la tecla **`a`** en la terminal: Expo instala Expo Go en el
emulador y abre la app.

> ⚠ No compartas la carpeta `node_modules` entre WSL y Windows. Si cambias de uno a otro, usa una copia
> del proyecto en cada lado y corre `npm install` en cada una.

### 4.3 Emulador de Android Studio desde WSL

WSL no tiene un `adb` propio, pero puede usar el de Windows con `adb.exe` (si `platform-tools` está en el
`Path` de Windows, sección 4.1).

1. Abre el emulador desde Android Studio (*Device Manager → ▶*).
2. En WSL, comprueba que aparezca:
   ```bash
   adb.exe devices        # debe mostrar: emulator-5554   device
   ```
3. Para probar con Expo Go: corre `npx expo start --tunnel ngrok`, abre **Expo Go** en el emulador →
   *Enter URL manually* y escribe la dirección `exp://...` que aparece en la terminal.
4. Para probar el APK, sigue la sección 7.1.

Si el emulador muestra pantallas negras, parpadeos, texto cortado o se cierra solo: en *Device Manager →
✏ Edit → Show Advanced Settings → Emulated Performance → Graphics* elige **Software**, guarda y arráncalo
con **Cold Boot Now**. Va más lento, pero evita fallos de la GPU. Dale al menos 2 GB de RAM y usa una
imagen x86_64.

---

## 5. Depurar (debug)

Con `npx expo start` corriendo, en la terminal puedes presionar:

| Tecla | Acción |
|---|---|
| `r` | Recargar la app |
| `j` | Abrir **React Native DevTools** (consola, breakpoints, inspección) en el navegador |
| `m` | Abrir el menú de desarrollador en el dispositivo |
| `a` | Abrir en el emulador / dispositivo Android conectado |
| `w` | Abrir la versión web (útil para revisar pantallas rápido) |

- En el **celular**, agita el teléfono para abrir el menú de desarrollador. En el **emulador**: `Ctrl + M`.
- Los `console.log` aparecen en la terminal y en DevTools.
- Si algo se queda raro: `npx expo start -c` (limpia la caché).
- Para revisar errores de TypeScript: `npm run typecheck`.

---

## 6. (Opcional) Activar el modo en línea con Supabase

Sin esto la app funciona completa en modo local; solo se desactivan el duelo en línea de Practicar, el ranking global
y el respaldo en la nube.

1. Crea una cuenta en https://supabase.com y un **proyecto nuevo** (plan gratuito).
2. Ve a **SQL Editor → New query**, pega todo el contenido de `supabase/schema.sql` y presiona **Run**.
3. Ve a **Authentication → Sign In / Providers → Email** y, para pruebas, desactiva
   **"Confirm email"** (si lo dejas activo, cada cuenta debe confirmar su correo).
4. Ve a **Project Settings → API** (o *API Keys*) y copia la **URL del proyecto** y la llave **anon / publishable**.
5. En la carpeta del proyecto:
   ```bash
   cp .env.example .env      # en PowerShell: Copy-Item .env.example .env
   ```
   Abre `.env` y pega los valores:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://xxxxxxxx.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=tu_llave_anon
   ```
6. Reinicia limpiando caché: `npx expo start -c --tunnel ngrok`.
7. En la app: **Perfil → Iniciar sesión / crear cuenta**.

**Para probar un duelo en línea** necesitas dos cuentas en dos dispositivos (por ejemplo, tu celular y
el emulador, o el celular de un compañero). Ambos entran a **Practicar → Duelo en línea 1 vs 1** al mismo tiempo.

> Nunca pongas la llave **service_role** en la app: solo la **anon / publishable**.
> El archivo `.env` ya está en `.gitignore` para que no lo subas a GitHub por accidente.

---

## 7. (Opcional) Generar un instalador

```bash
npm i -g eas-cli
eas login                                  # cuenta gratuita de expo.dev
eas build -p android --profile preview     # genera un APK que puedes instalar en cualquier Android
```

Cuando termina, `eas build:list` muestra el enlace de descarga del APK.

### 7.1 Instalar `cyberquest_v4.apk`

Con el emulador abierto (o un celular con *Depuración USB* activada), desde WSL:

```bash
cd "/mnt/c/ruta/a/la/carpeta/del/apk"
adb.exe install -r "$(wslpath -w cyberquest_v4.apk)"   # -r reemplaza una versión anterior
adb.exe shell monkey -p com.cyberquest.app 1             # abre la app
```

`adb.exe` es un programa de Windows y necesita la ruta en formato Windows; por eso se usa `wslpath -w`.
Desde PowerShell basta con `adb install -r .\cyberquest_v4.apk`. En un celular también puedes copiar el
APK y abrirlo desde el gestor de archivos (permite *instalar apps de origen desconocido*).

Para iOS (`eas build -p ios`) se necesita una cuenta de Apple Developer (99 USD al año). Para el proyecto
escolar basta con probar en iPhone mediante **Expo Go**.

---

## 8. Problemas comunes

| Problema | Solución |
|---|---|
| `Project is incompatible with this version of Expo Go` | Actualiza Expo Go desde la tienda (el proyecto usa SDK 58). |
| El celular se queda cargando con el QR | Usa `npx expo start --tunnel ngrok`, o revisa la sección 3.4. |
| `Couldn't create a signed tunnel URL… not logged in` | Usa `npx expo start --tunnel ngrok`, o inicia sesión con `npx expo login`. |
| `ngrok tunnel took too long to connect` | Vuelve a intentar; o `npm i -g @expo/ngrok`. |
| `adb: command not found` (PowerShell) | Revisa `ANDROID_HOME` y el `Path` (sección 4.1). |
| PowerShell: "la ejecución de scripts está deshabilitada" | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `node: version not supported` | Usa Node 22.13+ (`nvm install 22`). Las versiones impares (23, 25) no están soportadas. |
| Cambié el `.env` y no pasa nada | Reinicia con `npx expo start -c`. |
| "El modo en línea no está configurado" | Falta el `.env` o tiene datos incorrectos (sección 6). |
| `adb: command not found` (WSL) | Usa `adb.exe` (sección 4.3). |
| `adb.exe devices` no muestra nada | Abre el emulador y espera a que termine de arrancar; si sigue vacío, `adb.exe kill-server` y vuelve a intentar. |
| `adb.exe install` no encuentra el archivo | Pasa la ruta con `$(wslpath -w archivo.apk)` (sección 7.1). |
| El emulador se ve mal, parpadea o se cierra | *Graphics: Software* y *Cold Boot Now* (sección 4.3). |
| El emulador responde lento a los toques | Espera unos segundos entre acciones; con *Graphics: Software* es normal que vaya más lento. |
| "Duelo en línea" aparece bloqueado | Inicia sesión en **Perfil** (necesita Supabase configurado, sección 6). |
