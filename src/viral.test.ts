import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as vm from 'node:vm';

// Sandbox del script embebido en index.html, como en game.test.ts pero
// exponiendo las funciones puras del bucle viral (retos con enlace) y
// permitiendo fijar la URL con la que "llega" el jugador.
function createSandbox(search = '') {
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
      location: { search, href: 'https://juego.example/' + search },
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
  sandbox.window.location = sandbox.window.location;

  vm.createContext(sandbox);
  const instrumented =
    scriptMatch[1] +
    `\n;globalThis.__viral = { buildChallengeUrl, parseChallenge };`;
  vm.runInContext(instrumented, sandbox);
  return { api: sandbox.__viral, elements, el: getEl };
}

describe('SixSeven viral — buildChallengeUrl', () => {
  it('construye la URL del reto con ganador y marcador', () => {
    const { api } = createSandbox();
    const url = api.buildChallengeUrl('https://juego.example/', {
      winner: 'Alex',
      scoreLeft: 5,
      scoreRight: 3,
      sudden: false,
    });
    expect(url).toBe('https://juego.example/?r=Alex&s=5-3');
  });

  it('marca la muerte súbita con ms=1 y la omite si no la hubo', () => {
    const { api } = createSandbox();
    expect(
      api.buildChallengeUrl('https://juego.example/', { winner: 'A', scoreLeft: 6, scoreRight: 4, sudden: true })
    ).toContain('&ms=1');
    expect(
      api.buildChallengeUrl('https://juego.example/', { winner: 'A', scoreLeft: 5, scoreRight: 0, sudden: false })
    ).not.toContain('ms=');
  });

  it('codifica nombres con espacios y acentos', () => {
    const { api } = createSandbox();
    const url = api.buildChallengeUrl('https://juego.example/', {
      winner: 'José María',
      scoreLeft: 5,
      scoreRight: 4,
      sudden: false,
    });
    expect(url).not.toContain('José María');
    expect(url).toContain('Jos%C3%A9%20Mar%C3%ADa');
  });
});

describe('SixSeven viral — parseChallenge', () => {
  it('ida y vuelta: lo que buildChallengeUrl genera, parseChallenge lo lee', () => {
    const { api } = createSandbox();
    const url = api.buildChallengeUrl('https://juego.example/', {
      winner: 'José María',
      scoreLeft: 7,
      scoreRight: 5,
      sudden: true,
    });
    const parsed = api.parseChallenge(new URL(url).search);
    expect(parsed).toEqual({ winner: 'José María', scoreLeft: 7, scoreRight: 5, sudden: true });
  });

  it('sin muerte súbita, sudden es false', () => {
    const { api } = createSandbox();
    expect(api.parseChallenge('?r=Alex&s=5-3')).toEqual({
      winner: 'Alex',
      scoreLeft: 5,
      scoreRight: 3,
      sudden: false,
    });
  });

  it('parámetros que faltan o sobran: sin r o sin s no hay reto; los extra se ignoran', () => {
    const { api } = createSandbox();
    expect(api.parseChallenge('')).toBeNull();
    expect(api.parseChallenge('?s=5-3')).toBeNull();
    expect(api.parseChallenge('?r=Alex')).toBeNull();
    expect(api.parseChallenge('?r=Alex&s=5-3&utm=x')?.winner).toBe('Alex');
  });

  it('marcadores malformados se rechazan (no se inventa un reto)', () => {
    const { api } = createSandbox();
    for (const s of ['abc', '5-', '-3', '5-3-1', '5–3', '5,3', '']) {
      expect(api.parseChallenge(`?r=Alex&s=${encodeURIComponent(s)}`)).toBeNull();
    }
  });
});

describe('SixSeven viral — Banner de reto recibido en portada', () => {
  it('con un reto válido, el banner se muestra con ganador, marcador y muerte súbita', () => {
    const { elements, el } = createSandbox('?r=Alex&s=6-4&ms=1');
    expect(el('challengeBanner').classList.contains('show')).toBe(true);
    expect(elements['challengeBannerTitle'].textContent).toContain('ALEX');
    expect(elements['challengeBannerSub'].textContent).toContain('6-4');
    expect(elements['challengeBannerSub'].textContent).toContain('MUERTE SÚBITA');
  });

  it('sin parámetros, el banner queda oculto y vacío', () => {
    const { el } = createSandbox('');
    expect(el('challengeBanner').classList.contains('show')).toBe(false);
    expect(el('challengeBannerTitle').textContent).toBe('');
  });

  it('con un marcador malformado, el banner no se muestra', () => {
    const { el } = createSandbox('?r=Alex&s=campeon');
    expect(el('challengeBanner').classList.contains('show')).toBe(false);
  });
});
