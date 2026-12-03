---
name: publicar
description: Publica una nueva versión de Areté — sube la versión (sw.js + app.js), comprueba la sintaxis, hace commit y push a GitHub y despliega en Firebase Hosting. Úsala cuando el usuario diga "publica", "sube los cambios", "despliega" o al terminar un cambio que deba llegar al móvil.
---

# Publicar Areté

Sigue los pasos en orden. Si uno falla, para y explica el problema; no sigas con los siguientes.

## 1. Revisar qué se publica
- `git status` y `git diff --stat`. Si no hay cambios en archivos de la app (html, css, js, manifest, iconos), no hace falta subir versión: salta al paso 4.
- Si hay archivos nuevos que use la app, comprobar que están en `ASSETS` de `sw.js`.

## 2. Subir la versión (los dos a la vez, mismo número N+1)
- `sw.js`: `const CACHE = 'arete-vN';`
- `js/app.js`: `const APP_VERSION = 'N';`
- Comprobar con `grep -n "arete-v" sw.js` y `grep -n "APP_VERSION =" js/app.js` que coinciden.

## 3. Comprobar
- `for f in js/*.js sw.js; do node --check "$f" || exit 1; done`
- Si se tocó contenido cultural (`js/culture*.js`), confirmar que los datos nuevos están contrastados (ver CLAUDE.md). Si no lo están, avisar antes de publicar.

## 4. Commit y push
- Mensaje en español, breve, describiendo el cambio para el usuario.
- Terminar el mensaje con la línea de coautoría que indique el sistema.
- `git push` (rama `main`; GitHub Pages se actualiza solo en 1–2 minutos).

## 5. Desplegar en Firebase
- Desde PowerShell: `npx.cmd firebase-tools@15.36.0 deploy --only hosting --project arete-app-69478`
- Si cambió `firestore.rules`, añadir `,firestore:rules` a `--only`.

## 6. Verificar
- `curl -s https://arete-app-69478.web.app/sw.js | head -3` debe mostrar la nueva `arete-vN`.
- `curl -s -o /dev/null -w "%{http_code}" https://arete-app-69478.web.app/CLAUDE.md` debe dar 404 (no se suben archivos internos).

## 7. Informar
Una línea: versión publicada, qué incluye y que en el iPhone se actualiza sola al abrir la app (si no, cerrarla y volver a abrirla).
