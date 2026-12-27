# Six Seven — Tests

Suite con Vitest (`npm test`), ejecutable en cada cambio. Verificada el
2026-12-27 sobre la rama `mejora/enero-mvp`: **36 tests, 36 en verde**,
más `npm run build` y `tsc --noEmit` en verde.

## Qué cubre

| Archivo | Qué protege |
|---|---|
| `src/game.test.ts` (existente, 11) | Reglas puras del motor TS y del script de `index.html` en paralelo: 6-7 válido (+1 siempre), trampa 7-6 siempre rechazada, mismo número y distinto color rechazados, Monte Carlo de 5.000 turnos sin bucles ni puntos dobles, victoria a 5 con ventaja de 2 y muerte súbita 4-4. |
| `src/engine-extra.test.ts` (nuevo, 15) | Lo que faltaba del motor: banner de estado (punto de partido de ambos lados, ventaja derecha, estado neutro), comodín arcoíris válido y que NO salva la trampa 7-6, rachas que se acumulan y se resetean al fallar (el punto va al rival), regla anti-sequía tras 4+ cartas (izquierda recibe 6 y derecha 7 del color contrario), determinismo con rng fijo, sin arcoíris con comodín OFF, bordes de victoria (5-5, 6-6, 7-6 no cierran; 8-6 sí), no repartir mientras se resuelve un tap, alternancia de lado y que la partida terminada no se reactiva. |
| `src/viral.test.ts` (nuevo, 10) | El bucle de retos: `buildChallengeUrl` (marcador, muerte súbita, nombres con espacios y acentos codificados), `parseChallenge` (ida y vuelta exacta, parámetros que faltan, marcadores malformados rechazados sin inventar reto) y el banner «RETO RECIBIDO» de portada (se muestra con reto válido y muerte súbita; queda oculto sin parámetros o con marcador inválido). Para testearlo, la lógica de la URL se extrajo a funciones puras en `index.html` (`buildChallengeUrl`/`parseChallenge`). |

## Lógica crítica aún desnuda (hallazgos, sin parchear en silencio)

1. **Modo Rey de la Pista dentro de `index.html`** (`finishRound` en modo
   king: rachas del rey, cola de retadores, ranking): está acoplada al DOM
   y no tiene tests. La misma lógica en el motor TS sí está cubierta por
   la parte de rachas; la del HTML solo se protege hoy por la revisión
   manual. Cubrirla exige extraerla a funciones puras, como se hizo con
   los retos.
2. **Tiempos de la IA** (novato/competitivo/maestro) y los temporizadores
   de reparto: dependen de `setTimeout` y no están testeados; un cambio
   ahí puede romper el ritmo de juego sin que la suite lo note.
3. **`bun.lock` desactualizado**: el repo conserva un `bun.lock` de la
   época de AI Studio que ya no refleja `package.json`. La fuente de
   verdad es `package-lock.json` (regenerado en esta rama). Pendiente
   decidir si se elimina `bun.lock` o se regenera con bun.
