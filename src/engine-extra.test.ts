import { describe, it, expect } from 'vitest';
import {
  CardItem,
  createInitialRoundState,
  evaluateBoard,
  checkSetVictory,
  getMatchStatusBanner,
  generateNextCard,
  advanceTurnCard,
  resolvePlayerTap,
  finishTapResolution,
} from './lib/sixSevenEngine';

const makeCard = (
  num: number,
  color: CardItem['color'] = 'lime',
  kind: CardItem['kind'] = 'normal',
  turnDealt = 1
): CardItem => ({
  id: `test-${num}-${color}-${kind}-${turnDealt}`,
  num,
  color,
  kind,
  turnDealt,
});

describe('SixSeven — Banner de estado (casos no cubiertos por game.test.ts)', () => {
  it('sin punto de partido ni muerte súbita devuelve type none', () => {
    expect(getMatchStatusBanner(0, 0, 'J1', 'J2', 5).type).toBe('none');
    expect(getMatchStatusBanner(2, 1, 'J1', 'J2', 5).type).toBe('none');
    expect(getMatchStatusBanner(3, 2, 'J1', 'J2', 5).type).toBe('none');
  });

  it('con 4 puntos y rival por debajo de 4 es punto de partido del líder', () => {
    const left = getMatchStatusBanner(4, 2, 'J1', 'J2', 5);
    expect(left.type).toBe('match_point');
    expect(left.leader).toBe('left');
    expect(left.isSuddenDeath).toBe(false);

    const right = getMatchStatusBanner(1, 4, 'J1', 'J2', 5);
    expect(right.type).toBe('match_point');
    expect(right.leader).toBe('right');
  });

  it('la ventaja en muerte súbita también puede ser del jugador derecho', () => {
    const b = getMatchStatusBanner(4, 5, 'J1', 'J2', 5);
    expect(b.type).toBe('advantage');
    expect(b.leader).toBe('right');
    expect(b.isSuddenDeath).toBe(true);
  });
});

describe('SixSeven — Comodín arcoíris válido', () => {
  it('un 6 arcoíris a la izquierda vale con un 7 de cualquier color a la derecha', () => {
    const res = evaluateBoard(makeCard(6, 'lime', 'rainbow'), makeCard(7, 'red', 'normal'));
    expect(res.valid).toBe(true);
    expect(res.reason).toBe('rainbow_six_seven');
    expect(res.points).toBe(1);
  });

  it('un 7 arcoíris a la derecha vale con un 6 de cualquier color a la izquierda', () => {
    const res = evaluateBoard(makeCard(6, 'cyan', 'normal'), makeCard(7, 'magenta', 'rainbow'));
    expect(res.valid).toBe(true);
    expect(res.reason).toBe('rainbow_six_seven');
  });

  it('el arcoíris NO salva la trampa 7-6', () => {
    const res = evaluateBoard(makeCard(7, 'lime', 'rainbow'), makeCard(6, 'lime', 'rainbow'));
    expect(res.valid).toBe(false);
    expect(res.reason).toBe('trap_7_6');
  });
});

describe('SixSeven — Rachas en resolvePlayerTap', () => {
  const boardWithValidPair = () => {
    let s = createInitialRoundState(5, false);
    s = advanceTurnCard(s, makeCard(6, 'lime', 'normal', 1));
    s = advanceTurnCard(s, makeCard(7, 'lime', 'normal', 2));
    return s;
  };

  it('dos aciertos seguidos del mismo lado acumulan racha y el fallo la resetea dando el punto al rival', () => {
    let r = resolvePlayerTap(boardWithValidPair(), 'left');
    expect(r.state.streakLeft).toBe(1);
    expect(r.state.scoreLeft).toBe(1);

    let s2 = finishTapResolution(r.state);
    s2 = advanceTurnCard(s2, makeCard(6, 'cyan', 'normal', 3));
    s2 = advanceTurnCard(s2, makeCard(7, 'cyan', 'normal', 4));
    // finishTapResolution resetea la mesa pero conserva marcador y rachas previas en el estado base
    s2 = { ...s2, streakLeft: r.state.streakLeft, scoreLeft: r.state.scoreLeft };
    r = resolvePlayerTap(s2, 'left');
    expect(r.state.streakLeft).toBe(2);
    expect(r.state.scoreLeft).toBe(2);

    let s3 = finishTapResolution(r.state);
    s3 = advanceTurnCard(s3, makeCard(7, 'red', 'normal', 5));
    s3 = advanceTurnCard(s3, makeCard(6, 'red', 'normal', 6));
    s3 = { ...s3, streakLeft: r.state.streakLeft, streakRight: r.state.streakRight, scoreLeft: r.state.scoreLeft, scoreRight: r.state.scoreRight };
    const bad = resolvePlayerTap(s3, 'left'); // pulsa sobre la trampa 7-6
    expect(bad.evaluation?.reason).toBe('trap_7_6');
    expect(bad.state.streakLeft).toBe(0);
    expect(bad.state.streakRight).toBe(0);
    expect(bad.state.scoreRight).toBe(1); // el punto es del rival
  });
});

describe('SixSeven — Regla anti-sequía de generateNextCard', () => {
  const rng = () => 0.99;

  it('tras >=4 cartas sin ganadora, la izquierda recibe un 6 del color de la derecha', () => {
    const opposite = makeCard(7, 'magenta', 'normal', 1);
    const card = generateNextCard('left', opposite, 9, 4, rng, false);
    expect(card.num).toBe(6);
    expect(card.color).toBe('magenta');
  });

  it('tras >=4 cartas sin ganadora, la derecha recibe un 7 del color de la izquierda', () => {
    const opposite = makeCard(6, 'cyan', 'normal', 1);
    const card = generateNextCard('right', opposite, 9, 5, rng, false);
    expect(card.num).toBe(7);
    expect(card.color).toBe('cyan');
  });

  it('con el mismo rng, la carta generada es determinista', () => {
    const a = generateNextCard('left', null, 3, 0, () => 0.25, false);
    const b = generateNextCard('left', null, 3, 0, () => 0.25, false);
    expect(a.num).toBe(b.num);
    expect(a.color).toBe(b.color);
    expect(a.kind).toBe(b.kind);
  });

  it('sin comodín activo nunca genera cartas arcoíris', () => {
    for (let i = 0; i < 200; i++) {
      const card = generateNextCard('left', null, i, 0, Math.random, false);
      expect(card.kind).toBe('normal');
    }
  });
});

describe('SixSeven — Bordes extra de victoria y de turno', () => {
  it('checkSetVictory: empates altos sin ventaja de 2 no cierran la partida', () => {
    expect(checkSetVictory(5, 5, 5)).toBeNull();
    expect(checkSetVictory(6, 6, 5)).toBeNull();
    expect(checkSetVictory(7, 6, 5)).toBeNull();
    expect(checkSetVictory(8, 6, 5)).toBe('left');
    expect(checkSetVictory(6, 8, 5)).toBe('right');
  });

  it('advanceTurnCard no reparte mientras se está resolviendo un tap', () => {
    let s = createInitialRoundState(5, false);
    s = { ...s, isResolvingTap: true };
    const after = advanceTurnCard(s, makeCard(6, 'lime', 'normal', 1));
    expect(after.leftCard).toBeNull();
    expect(after.turnId).toBe(s.turnId);
  });

  it('advanceTurnCard alterna el lado que recibe carta', () => {
    let s = createInitialRoundState(5, false);
    s = advanceTurnCard(s, makeCard(6, 'lime', 'normal', 1));
    expect(s.nextSide).toBe('right');
    s = advanceTurnCard(s, makeCard(7, 'lime', 'normal', 2));
    expect(s.nextSide).toBe('left');
  });

  it('finishTapResolution tras el punto final no reactiva la partida', () => {
    let s = createInitialRoundState(5, false);
    s = advanceTurnCard(s, makeCard(6, 'lime', 'normal', 1));
    s = advanceTurnCard(s, makeCard(7, 'lime', 'normal', 2));
    s = { ...s, scoreLeft: 4, scoreRight: 0 };
    const r = resolvePlayerTap(s, 'left'); // 5-0: gana
    expect(r.state.winner).toBe('left');
    expect(r.state.gameActive).toBe(false);
    const fin = finishTapResolution(r.state);
    expect(fin.gameActive).toBe(false);
    expect(fin.isResolvingTap).toBe(false);
  });
});
