# Flexiones · Hasta 50 seguidas

© 2026 **Carlos Moreno Otto**. Todos los derechos reservados (ver [LICENSE](LICENSE)).

App para llegar a 50 flexiones seguidas con un plan de 35 días en el móvil: series del día, cuenta de repeticiones tocando la pantalla, descanso con avisos, progreso y plan editable. Todo se guarda en el móvil.

Se publica con GitHub Pages: https://indalo-apps.github.io/flexiones/

**Versión 1.1**: meta de 50 seguidas, días 21 a 35 y prueba de máximo.

**Versión 1.0**: primera versión.

## Archivos
`index.html` (la página), `app.css` (estilos), `app.js` (lógica; el plan está en `PLAN0`), `sw.js` (sin conexión), `fuentes/`, `herramientas/` (sellado e iconos) y `tests/`.

## Sacar una versión nueva
Subir `<meta name="app-version">` en `index.html`, añadir la entrada en `NOVEDADES` (`app.js`) y ejecutar `node herramientas/sellar.js`, que pone las huellas `?r=`, la caché de `sw.js` y `version.json`.

## Pruebas
```
npm i --no-save playwright axe-core
node tests/prueba.js
```
GitHub las pasa en cada cambio y solo publica la web si van bien (`.github/workflows/publicar.yml`).

## Fuentes
Los días 1 a 20 del plan los facilitó Carlos Moreno Otto; los días 21 a 35 son una ampliación propuesta por Claude con la misma progresión, sin fuente deportiva. Letra de los números: Barlow Condensed, licencia SIL Open Font License 1.1 (`fuentes/OFL-BarlowCondensed.txt`).

## Aviso
Es una ayuda para llevar la cuenta y puede contener errores. No es consejo médico ni sustituye a un profesional.
