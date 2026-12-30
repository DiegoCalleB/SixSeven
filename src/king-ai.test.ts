import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { JSDOM } from "jsdom";
import * as fs from "node:fs";
import * as path from "node:path";

// Integración en jsdom de dos zonas que la suite no cubría (hallazgos de
// TESTS.md): el modo Rey de la Pista de index.html (rotación del rey,
// rachas, cola y ranking) y la programación de reacciones de la IA
// (tabla de dificultades y guarda de que nunca reacciona tras el reparto).

const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf-8");

function buildGame() {
  const dom = new JSDOM(html, {
    url: "https://localhost/",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    beforeParse(window: any) {
      window.matchMedia =
        window.matchMedia ||
        ((q: string) => ({
          matches: false,
          media: q,
          addEventListener() {},
          removeEventListener() {},
          addListener() {},
          removeListener() {},
        }));
      window.HTMLCanvasElement.prototype.getContext = function () {
        return new Proxy(
          {},
          {
            get: (t, p) => {
              if (p === "canvas") return null;
              if (typeof t[p] !== "undefined") return t[p];
              return () => {};
            },
            set: () => true,
          }
        );
      };
      class FakeAudioContext {
        currentTime = 0;
        state = "running";
        destination = {};
        createOscillator() {
          return {
            type: "",
            frequency: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} },
            connect() {},
            start() {},
            stop() {},
          };
        }
        createGain() {
          return {
            gain: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} },
            connect() {},
          };
        }
        resume() {
          return Promise.resolve();
        }
      }
      window.AudioContext = FakeAudioContext;
      window.webkitAudioContext = FakeAudioContext;
      window.speechSynthesis = { getVoices: () => [], speak() {}, cancel() {} };
      window.SpeechSynthesisUtterance = class {
        constructor(public text: string) {}
      };
    },
  });
  const ev = (expr: string) => dom.window.eval(expr);
  return { dom, ev };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("Rey de la Pista (index.html)", () => {
  let g: ReturnType<typeof buildGame>;
  beforeAll(() => {
    g = buildGame();
    g.ev(`players = ['ANA','LUIS','MARTA','IVAN']; startKingGame();`);
  });
  afterAll(() => g.dom.window.close());

  it("arranca con el primer jugador de rey, el segundo de retador y el resto en cola", () => {
    expect(g.ev(`mode`)).toBe("king");
    expect(g.ev(`kingIdx`)).toBe(0);
    expect(g.ev(`challengerIdx`)).toBe(1);
    expect(g.ev(`JSON.stringify(queue)`)).toBe("[2,3]");
    expect(g.ev(`currentStreak`)).toBe(0);
  });

  it("si gana el retador, se corona, entra el siguiente de la cola y el perdedor va al final", () => {
    g.ev(`finishRound('right')`);
    expect(g.ev(`kingIdx`)).toBe(1); // LUIS, el retador
    expect(g.ev(`challengerIdx`)).toBe(2); // MARTA, primera de la cola
    expect(g.ev(`JSON.stringify(queue)`)).toBe("[3,0]"); // queda IVAN y ANA (la perdedora) al final
    expect(g.ev(`currentStreak`)).toBe(1);
    expect(g.ev(`stats['LUIS'].wins`)).toBe(1);
    expect(g.ev(`stats['LUIS'].streak`)).toBe(1);
  });

  it("si el rey defiende, la racha sube y el retador derrotado va al final de la cola", () => {
    g.ev(`finishRound('left')`);
    expect(g.ev(`kingIdx`)).toBe(1); // LUIS sigue
    expect(g.ev(`challengerIdx`)).toBe(3); // IVAN
    expect(g.ev(`JSON.stringify(queue)`)).toBe("[0,2]");
    expect(g.ev(`currentStreak`)).toBe(2);
    expect(g.ev(`stats['LUIS'].wins`)).toBe(2);
    expect(g.ev(`stats['LUIS'].streak`)).toBe(2);
  });

  it("el ranking del modal ordena por victorias y muestra al rey en cabeza", () => {
    g.ev(`finishRound('left')`);
    const rows = g.ev(
      `[...document.querySelectorAll('#rankingList .ranking-row')].map(r => r.textContent)`
    ) as string[];
    expect(rows.length).toBe(4);
    expect(rows[0]).toContain("LUIS");
    expect(rows[0]).toContain("3 victorias");
    expect(rows[0]).toContain("Racha máx: 3");
    expect(g.ev(`document.getElementById('roundEnd').classList.contains('active')`)).toBe(true);
    expect(g.ev(`document.getElementById('roundWinner').textContent`)).toBe("LUIS");
  });
});

describe("Reacciones de la IA (scheduleAITurn)", () => {
  let g: ReturnType<typeof buildGame>;
  beforeAll(() => {
    g = buildGame();
    g.ev(`mode = 'ai'; aiDifficulty = 'easy'; gameActive = false;`);
  });
  afterAll(() => g.dom.window.close());

  it("con pareja válida y azar favorable, programa el toque dentro de la ventana de reparto", async () => {
    g.ev(`aiTimer = null; Math.random = () => 0;`);
    g.ev(`scheduleAITurn({ valid: true, reason: 'valid_pair' }, 2000)`);
    expect(g.ev(`aiTimer !== null`)).toBe(true);
    await sleep(850); // base fácil: 760 ms; el toque llega y no rompe nada con la partida parada
  });

  it("si su reacción no cabe antes del siguiente reparto, no programa nada", () => {
    g.ev(`aiTimer = null; Math.random = () => 0;`);
    // base fácil 760 ms no cabe en 500 - 40: la guarda lo impide
    g.ev(`scheduleAITurn({ valid: true, reason: 'valid_pair' }, 500)`);
    expect(g.ev(`aiTimer === null`)).toBe(true);
  });

  it("en maestro, el farol ante la trampa 7-6 también se programa si cabe", () => {
    g.ev(`aiDifficulty = 'master'; aiTimer = null; Math.random = () => 0;`);
    g.ev(`scheduleAITurn({ valid: false, reason: 'trap_7_6' }, 2000)`);
    expect(g.ev(`aiTimer !== null`)).toBe(true);
    g.ev(`if (aiTimer) { clearTimeout(aiTimer); aiTimer = null; }`);
  });

  it("la tabla de dificultades está ordenada: maestro más rápido y certero que pro, y pro que fácil", () => {
    const m = html.match(
      /easy: \{ base: (\d+), jitter: (\d+), hit: ([\d.]+), blunder: ([\d.]+) \},\s*pro: \{ base: (\d+), jitter: (\d+), hit: ([\d.]+), blunder: ([\d.]+) \},\s*master: \{ base: (\d+), jitter: (\d+), hit: ([\d.]+), blunder: ([\d.]+) \}/
    );
    expect(m).not.toBeNull();
    const n = m!.slice(1).map(Number);
    const [eB, , eH, eBl, pB, , pH, pBl, mB, , mH, mBl] = n;
    expect(eB).toBeGreaterThan(pB);
    expect(pB).toBeGreaterThan(mB);
    expect(eH).toBeLessThan(pH);
    expect(pH).toBeLessThan(mH);
    expect(eBl).toBeGreaterThan(pBl);
    expect(pBl).toBeGreaterThan(mBl);
  });
});
