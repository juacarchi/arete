# Areté

Tu entrenamiento diario de virtud: estoicismo, mindfulness y psicología.

## Cómo abrirla

```powershell
python -m http.server 5173
```

Luego abre http://localhost:5173. Funciona sin conexión (PWA) y se puede instalar desde el navegador.

## En el iPhone

**App publicada:** https://juacarchi.github.io/arete/ → ábrela en Safari, toca Compartir → «Añadir a pantalla de inicio». Cada `git push` a `main` la actualiza (tarda uno o dos minutos).

**Para probar ahora (misma wifi):** con el servidor arrancado, abre en Safari `http://IP-DE-TU-PC:5173`. Si Windows pregunta por el firewall, permite Python en redes privadas. Así no funciona sin conexión, y los datos se guardan para esa dirección concreta.

**Uso definitivo:** publicar la app con HTTPS (por ejemplo en GitHub Pages) y en Safari tocar Compartir → «Añadir a pantalla de inicio». Así se abre a pantalla completa, funciona sin conexión y los datos se quedan en el iPhone. El código no contiene datos personales: tu diario vive solo en el teléfono.

Iconos: `python tools/make_icons.py` regenera los PNG de `icons/`.

## Estructura

- `index.html`: estructura de la página y la navegación
- `styles.css`: diseño (claro/oscuro automático)
- `js/data.js`: todo el contenido (citas, retos, preguntas, prácticas, libros). **Añade aquí contenido nuevo.**
- `js/app.js`: pantallas (Hoy, Pensar, Prácticas, Perfil) y flujos paso a paso
- `js/store.js`: datos, misiones, XP, niveles, rachas e insignias
- `js/fx.js`: sonidos, vibración y confeti
- `js/icons.js`: iconos SVG
- `js/eudaimonia.js`: las 8 áreas, el test, las preguntas para conocerte, los matices y qué entrena cada contenido
- `js/journal.js`: preguntas del diario interior (12 temas), «Profundiza» y emociones
- `sw.js`: caché para usarla sin conexión

Los datos se guardan en `localStorage` del navegador. Usa «Exportar copia» en Progreso para hacer copias de seguridad.
