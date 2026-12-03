# Areté — guía para Claude

> **Idioma: habla siempre en español con el usuario** (mensajes, resúmenes, preguntas y botones). No cambies nunca a inglés.

App de crecimiento personal (estoicismo, mindfulness, psicología basada en evidencia) con estilo guiado tipo Duolingo: pocas decisiones, retos diarios, la app conoce a la persona y la lleva hacia la eudaimonía. Pensada **primero para iPhone** (PWA en pantalla de inicio). Todo el texto de la app está en **español**.

## Arquitectura
- PWA en JavaScript puro con módulos ES. **Sin build, sin package.json, sin tests.** Se sirve tal cual.
- `index.html`, `styles.css`, `sw.js`, `manifest.webmanifest`, `js/*.js`.
- Datos en `localStorage` (clave `arete-v2`), gestionados en `js/store.js`.
- IA: SDK de Anthropic en el navegador (`js/ai.js`), clave del propio usuario. Niveles: eco = `claude-haiku-5-5` (por defecto), std = `claude-sonnet-5-5`, max = `claude-opus-5-5`. Cuidar el coste: Haiku, esfuerzo bajo y prompts compactos.
- Nube: Firebase (proyecto `arete-app-69478`). Auth con Google, Firestore Lite, datos **cifrados de extremo a extremo** (`js/crypto.js`, `js/cloud.js`). Reglas en `firestore.rules`.
- Contenido: píldoras en `js/culture*.js`, herramientas en `js/tools.js`, meditaciones en `js/meditations.js`.

## Reglas al cambiar código
- **Cada cambio publicado sube la versión en dos sitios a la vez:** `CACHE = 'arete-vN'` en `sw.js` y `APP_VERSION = 'N'` en `js/app.js` (mismo número). Si no, el iPhone sigue mostrando la versión vieja.
- Todo archivo nuevo que use la app se añade a `ASSETS` en `sw.js`.
- Tras editar JS: `node --check archivo.js` (lo hace un hook automáticamente).
- Diseño mobile-first: probar a 390×844. Respetar `visualViewport`, áreas seguras y que el overlay oculte el fondo.
- En iOS, el reconocimiento de voz no es fiable en la PWA: mantener siempre el dictado del teclado como alternativa.

## Pruebas en el navegador
- Servidor: `.claude/launch.json` → `python -m http.server 5173`.
- **Probar en `http://127.0.0.1:5173`, no en `localhost`**: el usuario usa `localhost` con sus datos reales. **Nunca** `localStorage.clear()` ahí; si hace falta, hacer copia antes.

## Contenido
- Todo dato cultural (fechas, cifras, citas, atribuciones, etimologías, estudios) debe estar **contrastado con fuentes fiables** antes de publicarlo. Ante la duda, matizar o quitar. Los estudios se describen con su diseño real (p. ej. transversal vs. longitudinal).

## Publicar
- Usar la skill `/publicar` (versión → comprobación → commit → push → Firebase).
- Dos sitios: **https://arete-app-69478.web.app** (principal, con cuenta) y GitHub Pages `juacarchi.github.io/arete` (versión antigua, muestra aviso de mudanza).
- En Windows, PowerShell bloquea `npx.ps1`: usar **`npx.cmd`**.
- No subir a Hosting carpetas ocultas (`firebase.json` ya las ignora).

## Agent skills

### Issue tracker

Las tareas y specs viven como archivos markdown locales en `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Las cinco etiquetas por defecto (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`) como línea `Status:`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: un `CONTEXT.md` y `docs/adr/` en la raíz (se crean cuando hagan falta). See `docs/agents/domain.md`.
