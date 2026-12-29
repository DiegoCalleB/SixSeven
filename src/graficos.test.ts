import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as vm from 'node:vm';

// Sandbox del script de index.html exponiendo COLORS y renderCardToDOM
// para verificar la capa visual que afecta a la jugabilidad: cada color
// debe reconocerse también por su forma (daltonismo y lectura rápida),
// no solo por el color.
function createSandbox() {
  const htmlPath = path.resolve(process.cwd(), 'index.html');
  const html = fs.readFileSync(htmlPath, 'utf-8');
  const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/);
  if (!scriptMatch) throw new Error('No se encontró el bloque <script> principal en index.html');

  const elements: Record<string, any> = {};
  const getEl = (id: string) => {
    if (!elements[id]) {
      const classes = new Set<string>();
      elements[id] = {
        id,
        textContent: '',
        innerHTML: '',
        value: '',
        style: {},
        offsetWidth: 100,
        className: '',
        classList: {
          add: (...cls: string[]) => cls.forEach((c) => classes.add(c)),
          remove: (...cls: string[]) => cls.forEach((c) => classes.delete(c)),
          toggle: (c: string, force?: boolean) => {
            if (force === undefined) {
              if (classes.has(c)) classes.delete(c);
              else classes.add(c);
            } else if (force) classes.add(c);
            else classes.delete(c);
          },
          contains: (c: string) => classes.has(c),
        },
        addEventListener: () => {},
        appendChild: () => {},
      };
    }
    return elements[id];
  };

  const sandbox: any = {
    window: {
      addEventListener: () => {},
      location: { search: '', href: 'https://juego.example/' },
      speechSynthesis: { getVoices: () => [], cancel: () => {}, speak: () => {} },
    },
    document: {
      getElementById: (id: string) => getEl(id),
      querySelectorAll: () => [],
      createElement: () => getEl('dynamic'),
    },
    performance: { now: () => Date.now() },
    SpeechSynthesisUtterance: function (this: any, txt: string) {
      this.text = txt;
    },
    setTimeout: () => 1,
    clearTimeout: () => {},
    setInterval: () => 2,
    clearInterval: () => {},
    URLSearchParams,
    Math,
    console,
  };
  sandbox.window.document = sandbox.document;

  vm.createContext(sandbox);
  const instrumented =
    scriptMatch[1] + `\n;globalThis.__gfx = { COLORS, renderCardToDOM };`;
  vm.runInContext(instrumented, sandbox);
  return { gfx: sandbox.__gfx, elements, html };
}

describe('SixSeven gráficos — Código de forma por color', () => {
  it('cada color tiene un glifo y los cuatro son distintos entre sí', () => {
    const { gfx } = createSandbox();
    const glyphs = gfx.COLORS.map((c: any) => c.symbol);
    expect(glyphs.every((g: string) => typeof g === 'string' && g.length > 0)).toBe(true);
    expect(new Set(glyphs).size).toBe(gfx.COLORS.length);
  });

  it('la carta pintada muestra el glifo de su color y su nombre', () => {
    const { gfx, elements } = createSandbox();
    const cyan = gfx.COLORS.find((c: any) => c.id === 'cyan');
    gfx.renderCardToDOM('left', { num: 6, color: cyan, kind: 'normal' }, false);
    const html = elements['cardLeft'].innerHTML;
    expect(html).toContain(cyan.symbol);
    expect(html).toContain('CIAN');
    expect(html).toContain('6');
  });

  it('la carta arcoíris se sigue pintando con su marca propia', () => {
    const { gfx, elements } = createSandbox();
    const lime = gfx.COLORS[0];
    gfx.renderCardToDOM('right', { num: 7, color: lime, kind: 'rainbow' }, false);
    expect(elements['cardRight'].innerHTML).toContain('🌈');
    expect(elements['cardRight'].innerHTML).toContain('4 COLORES');
  });
});

describe('SixSeven gráficos/jugabilidad — Guardas en el propio HTML', () => {
  it('respeta prefers-reduced-motion y compacta la portada en pantallas bajas', () => {
    const { html } = createSandbox();
    expect(html).toContain('prefers-reduced-motion: reduce');
    expect(html).toContain('@media (max-height: 700px)');
  });

  it('el aviso entrenador de la primera pareja válida está cableado', () => {
    const { html } = createSandbox();
    expect(html).toContain('id="coachHint"');
    expect(html).toContain('coachHintDone');
    expect(html).toContain('¡6 IZQ + 7 DER MISMO COLOR! ¡TOCA AHORA!');
  });
});

describe('SixSeven — Sin revelado de la pareja válida (orden de Diego, 29 dic)', () => {
  it('ninguna línea, aura ni chispa indica que hay un 6-7 válido en mesa', () => {
    const { html } = createSandbox();
    expect(html).not.toContain('pair-trail-beam');
    expect(html).not.toContain('pairTrailBeam');
    expect(html).not.toContain('valid-pair');
    expect(html).not.toContain('spawnValidPairSparks');
    expect(html).not.toContain('spawnBrushSparks');
  });

  it('el aviso entrenador existe como tutorial, sin depender de la pareja en mesa', () => {
    const { html } = createSandbox();
    expect(html).toContain('id="coachHint"');
    expect(html).toContain('coachHintDone');
  });
});
