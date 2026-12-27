# Six Seven — Checklist de Play Console para la prueba cerrada

Objetivo: AAB en pista cerrada **antes del 9 de enero de 2027** (límite para
poder pedir producción dentro de enero: 14 días de prueba + aprobación).
App: `com.sixseven.game` · Nombre: Six Seven · Cuenta: la misma de Scroll
Challenge (ya con acceso a producción; la prueba cerrada es por app nueva).

## Antes de la consola (código)

- [ ] PR #1 revisada y mergeada (rama `mejora/enero-mvp`).
- [ ] `npm install` — regenera los lockfiles tras la poda de dependencias
      y añade Capacitor (ya declarado en `package.json`).
- [ ] `npm test` en verde (reglas del motor + script de `index.html`).
- [ ] `npm run build` OK → genera `dist/`.
- [ ] `npx cap add android && npx cap sync` — crea `android/` con
      `capacitor.config.ts` (appId `com.sixseven.game`, targetSdk 36).
- [ ] Probar en el Galaxy S23: partida completa en los 3 modos, voz y
      sonido dentro del WebView, botón atrás (debe ir a Menú, no cerrar
      la app a mitad de partida), rotación y modo avión (el juego es
      local; fuentes y confetti vienen de CDN y deben degradar sin
      romper nada — ver aviso en `privacidad.md`).
- [ ] Generar la clave de subida UNA vez y guardarla en la bóveda
      (perderla complica todas las actualizaciones futuras).
- [ ] Build de release firmado: `./gradlew bundleRelease` → AAB.

## En Play Console (crear app)

- [ ] Crear app: nombre «Six Seven», idioma predeterminado español
      (España), tipo Juego, gratuita, sin anuncios ni compras.
- [ ] Panel → «Probar y publicar»: crear **prueba cerrada** (Alfa).
- [ ] Subir el AAB a la pista cerrada.
- [ ] Ficha principal: textos de `ficha.md`, icono 512×512, gráfico
      destacado 1024×500 y capturas de `capturas.md`.
- [ ] Clasificación de contenido (IARC): sin violencia, sin apuestas,
      sin compras → PEGI 3 esperable.
- [ ] Seguridad de los datos: respuestas de `privacidad.md`
      (no se recogen ni se comparten datos).
- [ ] URL de política de privacidad: publicar `privacidad.md` como
      página (GitHub Pages del repo o página estable) y pegar la URL.
- [ ] Público objetivo: 13 años o más (recomendación: evita el programa
      Diseñado para Familias y simplifica las declaraciones; el trend
      es de adolescentes/adultos).
- [ ] Declaraciones: sin anuncios, sin noticias, sin app de gobierno,
      sin funciones de salud. Acceso a la app: sin credenciales
      (no hay cuentas ni zonas restringidas).
- [ ] Correo de contacto de la ficha: el de soporte de la cuenta de
      desarrollador **[PENDIENTE: confirmar cuál se muestra]**.

## Prueba cerrada (el reloj manda)

- [ ] Lista de testers: **decisión de Diego** (12+ correos). Sin lista
      no arranca el contador de 14 días.
- [ ] Enviar la versión a revisión de la pista cerrada (la revisión
      inicial puede tardar días: subir el AAB en cuanto esté, aunque
      la lista de testers llegue después).
- [ ] Testers dados de alta de forma continua ≥14 días, sin salirse.
- [ ] Día 14+: solicitar acceso a producción y responder el
      cuestionario de testing.
- [ ] Producción: despliegue por fases 20 % → 50 % → 100 % vigilando
      Android vitals.

## Coste

0 €. Cuenta de desarrollador ya pagada con Scroll Challenge.
