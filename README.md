# Six Seven

Juego competitivo de reflejos en torno al fenómeno «6-7»: partidas rápidas de duelo, regla de muerte súbita (gana quien abre 2 puntos de ventaja) y modo multijugador arcade. Pensado para retar a amigos con un enlace y comparar quién tiene mejores reflejos.

**Jugar: [untitled-835493640922.europe-west1.run.app](https://untitled-835493640922.europe-west1.run.app)**

## Qué hace

- Duelos de reflejos con muerte súbita por 2 puntos de ventaja.
- Modo multijugador arcade en el mismo dispositivo.
- Retos compartibles con enlace: envías tu marca y quien lo abre juega contra ella.
- Preparado para Android con Capacitor, con su paquete de tienda en `playstore/`.

## Stack

TypeScript + Vite · Capacitor (Android) · Vitest: la lógica del motor de juego y de los retos está cubierta por tests que se ejecutan en cada cambio (ver `TESTS.md`).

## Desarrollo

```bash
npm install
npm run dev
```

## Estado

En preparación para su publicación en Google Play: la prueba cerrada (12 testers durante 14 días) es el paso previo al lanzamiento.
