# Auditoría y mejoras — Six Seven (2026-12-26)

## Hallazgo principal: hay DOS juegos en el repo y solo uno se juega

1. **`index.html` (62 KB) es el juego real.** Contiene todo el juego en vanilla JS
   dentro del propio HTML: no tiene `<div id="root">` ni carga `/src/main.tsx`.
   Al hacer `vite build`, lo que se sirve/publica es ESTA versión.
   Reglas: partidas a **5 puntos**, muerte súbita con ventaja de 2, comodín OFF
   por defecto. Coherente con los tests.
2. **`src/App.tsx` (React) es una segunda implementación que nunca se ejecuta**
   en el build actual. Además DIVERGE del juego real:
   - Juega a **3 puntos** (`createInitialRoundState(3)`), no a 5.
   - Su modal de reglas promete cartas especiales (JACKPOT +2, DOBLE x2,
     BOMBA, ESPEJO) que el motor `sixSevenEngine.ts` rechaza expresamente
     ("sin dobles puntos ni cartas raras"). Un jugador que leyera esas reglas
     esperaría cosas que nunca pasan.
   - Sí aporta ideas buenas ya hechas: compartir resultado con
     `navigator.share` y modos Duelo / contra IA / Rey de la Pista en local.
3. **Firebase es código muerto.** `src/lib/firebase.ts`, `src/lib/gameLogic.ts`
   y `src/hooks/useGameState.ts` se importan solo entre ellos; `App.tsx` no los
   usa (0 referencias). El multijugador online con Firestore fue andamiaje de
   AI Studio que nunca llegó al juego. Consecuencia: la app real es 100% local,
   sin cuentas ni datos — la declaración de privacidad en Play puede ser la
   simple ("no se recogen datos") y NO hace falta resolver login de Google
   para móvil.
4. **Riesgo Gemini eliminado en esta rama:** `@google/genai` estaba en
   dependencias y `vite.config.ts` inyectaba `process.env.GEMINI_API_KEY` en
   el bundle. No hay ningún uso de Gemini en el código del juego. Se quita la
   dependencia y la inyección: una clave dentro de un APK/web pública sería
   una fuga.

## Cambios de esta rama

- `vite.config.ts`: fuera la inyección de `GEMINI_API_KEY`.
- `package.json`: fuera `@google/genai` (regenerar lockfiles al instalar).
- `capacitor.config.ts`: nuevo, `appId: com.sixseven.game`, `webDir: dist`,
  listo para `npx cap add android` cuando se apruebe la publicación.

## Decisiones pendientes (no tocar sin decidir)

- **¿Qué implementación es la oficial?** Recomendación: la de `index.html`
  (es la que se juega y la que pasan los tests de reglas). La React debería
  o bien convertirse en la única (moviendo su UI al motor y cargándola de
  verdad desde `index.html`) o bien archivarse para no mantener dos juegos.
  Mantener las dos es la fuente de las divergencias de arriba.
- **Borrar el andamiaje Firebase** si se confirma que no habrá online en la
  v1: menos peso, menos superficie y privacidad simple en Play.
- Al envolver con Capacitor: probar voz (`speechSynthesis`) y sonido en el
  WebView del Galaxy S23, y botón atrás de Android.

## Limpieza ejecutada (2026-12-26, decisión de Diego: «como consideres mejor»)

Implementación oficial: **la de `index.html`**. Borrado de la rama:

- App React divergente: `src/App.tsx`, `src/main.tsx`, `src/index.css`, `src/types.ts`, `src/lib/soundEngine.ts`
- Andamiaje Firebase muerto: `src/lib/firebase.ts`, `src/lib/gameLogic.ts`, `src/hooks/useGameState.ts`, `firebase-applet-config.json`, `firebase-blueprint.json`, `firestore.rules`, `security_spec.md`
- Dependencias podadas en `package.json`: fuera firebase, react, react-dom, canvas-confetti, motion, lucide-react, express y el resto de la pila React/Tailwind. Quedan solo vite + vitest + typescript para servir el HTML y testear el motor.
- `vite.config.ts` simplificado: sin plugin de React ni de Tailwind.

Se conserva `src/lib/sixSevenEngine.ts` con `src/game.test.ts` como
especificación testeable de las reglas: los tests verifican a la vez el motor
TS y el script embebido en `index.html`, que es la red que impide que las
reglas vuelvan a divergir.

Pendiente de verificar en máquina con permiso de ejecución: `npm install`
(regenera los lockfiles, que aún listan las dependencias antiguas),
`npm test` y `npm run build` tras la poda.
