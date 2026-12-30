# Six Seven — Tests

Suite con Vitest (`npm test`), ejecutable en cada cambio. Verificada el
2026-12-30 sobre `main` (tras el aterrizaje de AI Studio y el fix de
revelado): **51 tests, 51 en verde**, más `npm run build` y
`tsc --noEmit` en verde, y primera sesión jugada entera en simulación.

## Qué cubre

| Archivo | Qué protege |
|---|---|
| `src/game.test.ts` (existente, 11) | Reglas puras del motor TS y del script de `index.html` en paralelo: 6-7 válido (+1 siempre), trampa 7-6 siempre rechazada, mismo número y distinto color rechazados, Monte Carlo de 5.000 turnos sin bucles ni puntos dobles, victoria a 5 con ventaja de 2 y muerte súbita 4-4. |
| `src/engine-extra.test.ts` (nuevo, 15) | Lo que faltaba del motor: banner de estado (punto de partido de ambos lados, ventaja derecha, estado neutro), comodín arcoíris válido y que NO salva la trampa 7-6, rachas que se acumulan y se resetean al fallar (el punto va al rival), regla anti-sequía tras 4+ cartas (izquierda recibe 6 y derecha 7 del color contrario), determinismo con rng fijo, sin arcoíris con comodín OFF, bordes de victoria (5-5, 6-6, 7-6 no cierran; 8-6 sí), no repartir mientras se resuelve un tap, alternancia de lado y que la partida terminada no se reactiva. |
| `src/viral.test.ts` (10) | El bucle de retos: `buildChallengeUrl(base, {winner, scoreLeft, scoreRight, sudden})` (marcador, muerte súbita con `ms=1`, nombres con espacios y acentos codificados), `parseChallenge` (ida y vuelta exacta, parámetros que faltan, marcadores malformados rechazados sin inventar reto) y el banner «RETO RECIBIDO» de portada (se muestra con reto válido y muerte súbita; queda oculto sin parámetros o con marcador inválido). |
| `src/king-ai.test.ts` (8) | Integración en jsdom de las dos zonas que quedaban desnudas: **Rey de la Pista** (arranque rey/retador/cola, coronación del retador con el perdedor al final de la cola, racha del rey al defender, ranking del modal ordenado por victorias) y **reacciones de la IA** (`scheduleAITurn`: programa el toque si cabe antes del siguiente reparto, la guarda `delay < currentDelay - 40` lo impide si no cabe, el farol ante la trampa en maestro, y la tabla de dificultades ordenada: maestro más rápido y certero que pro y que fácil). |
| `src/graficos.test.ts` (7) | La capa visual que afecta a la jugabilidad: cada color tiene glifo propio (`COLORS[].symbol`: ● ▲ ■ ◆) y la carta pintada lo muestra con el nombre del color; el comodín arcoíris se pinta con su marca; guardas de `prefers-reduced-motion` y de portada compacta en pantallas bajas (`max-height: 700px`); el aviso entrenador como tutorial de arranque (`coachHint`); y la **norma de no revelado** (orden de Diego del 2026-12-29): ninguna línea, aura ni chispa puede indicar que hay un 6-7 válido en mesa — la suite falla si reaparecen `pair-trail-beam`, `valid-pair` o las chispas de pareja válida. |

## Lógica crítica aún desnuda (hallazgos, sin parchear en silencio)

1. ~~Modo Rey de la Pista sin tests~~: **cubierto el 2026-12-30** por
   `src/king-ai.test.ts` (integración jsdom sobre `finishRound` real:
   rotación, rachas, cola y ranking). Sigue acoplada al DOM, pero ya con
   red: un cambio que rompa la rotación hace fallar la suite.
2. ~~Tiempos de la IA sin tests~~: **cubierto el 2026-12-30** en el mismo
   archivo (programación, guarda de ventana y orden de la tabla de
   dificultades). Los temporizadores de reparto siguen sin vigilancia
   directa; su rampa sí está fijada por spec en el código.
3. ~~`bun.lock` desactualizado~~: **resuelto el 2026-12-30** — eliminado
   del repo; la fuente de verdad es `package-lock.json`.
