import { mulberry32, seededShuffle } from '@/utils/prng';

export function applyOp(a: number, op: string, b: number): number | null {
  if (op === '+') return a + b;
  if (op === '-') return a - b;
  if (op === '×') return a * b;
  if (op === '÷') {
    if (b === 0 || a % b !== 0) return null;
    return a / b;
  }
  return null;
}

/**
 * Générateur de Puzzle Mathématique (90 niveaux à difficulté strictement croissante) :
 * - Niv. 1..15  : Grille 2×2, nombres 1..6, opérateurs + - ×, 2 cases masquées
 * - Niv. 16..28 : Grille 2×2, nombres 1..9, opérateurs + - × ÷, 3 cases masquées
 * - Niv. 29..40 : Grille 2×2, nombres 1..10, opérateurs + - × ÷, 4 cases masquées
 * - Niv. 41..58 : Grille 3×3, nombres 1..10, 3 cases masquées
 * - Niv. 59..75 : Grille 3×3, nombres 1..11, 4 cases masquées
 * - Niv. 76..90 : Grille 3×3, nombres 1..13, 5 à 6 cases masquées
 */
export function generateMathPuzzle(level: number) {
  const rng = mulberry32(level * 919 + 42);
  const is3x3 = level >= 41;
  const maxN = level <= 15 ? 6 : level <= 28 ? 9 : level <= 58 ? 10 : level <= 75 ? 11 : 13;
  const opsPool = level <= 15 ? ['+', '-', '×'] : ['+', '-', '×', '÷'];

  const pickOp = () => opsPool[Math.floor(rng() * opsPool.length)];
  const pickNum = () => 1 + Math.floor(rng() * maxN);

  for (let attempt = 0; attempt < 320; attempt++) {
    if (!is3x3) {
      const a = pickNum(),
        b = pickNum(),
        c = pickNum(),
        d = pickNum();
      const oh1 = pickOp(),
        oh2 = pickOp(),
        ov1 = pickOp(),
        ov2 = pickOp();
      const r1 = applyOp(a, oh1, b);
      const r2 = applyOp(c, oh2, d);
      const col1 = applyOp(a, ov1, c);
      const col2 = applyOp(b, ov2, d);
      if ([r1, r2, col1, col2].some((v) => v === null || v < 0 || v > 150)) continue;
      const cells = [
        [String(a), oh1, String(b), '=', String(r1)],
        [ov1, '', ov2, '', ''],
        [String(c), oh2, String(d), '=', String(r2)],
        ['=', '', '=', '', ''],
        [String(col1), '', String(col2), '', ''],
      ];
      const allVars = ['0,0', '0,2', '2,0', '2,2'];
      const hideCount = level <= 15 ? 2 : level <= 28 ? 3 : 4;
      const blanks = seededShuffle(allVars, rng).slice(0, hideCount);
      return { title: 'Grille 2×2', cells, blanks };
    } else {
      const n = Array.from({ length: 9 }, () => pickNum());
      const oh = Array.from({ length: 6 }, () => pickOp());
      const ov = Array.from({ length: 6 }, () => pickOp());
      const rowRes: number[] = [];
      let ok = true;
      for (let r = 0; r < 3; r++) {
        const s1 = applyOp(n[r * 3], oh[r * 2], n[r * 3 + 1]);
        const s2 = s1 === null ? null : applyOp(s1, oh[r * 2 + 1], n[r * 3 + 2]);
        if (s2 === null || s2 < 0 || s2 > 220) {
          ok = false;
          break;
        }
        rowRes.push(s2);
      }
      if (!ok) continue;
      const colRes: number[] = [];
      for (let c = 0; c < 3; c++) {
        const s1 = applyOp(n[c], ov[c * 2], n[c + 3]);
        const s2 = s1 === null ? null : applyOp(s1, ov[c * 2 + 1], n[c + 6]);
        if (s2 === null || s2 < 0 || s2 > 220) {
          ok = false;
          break;
        }
        colRes.push(s2);
      }
      if (!ok) continue;
      const cells = [
        [String(n[0]), oh[0], String(n[1]), oh[1], String(n[2]), '=', String(rowRes[0])],
        [ov[0], '', ov[2], '', ov[4], '', ''],
        [String(n[3]), oh[2], String(n[4]), oh[3], String(n[5]), '=', String(rowRes[1])],
        [ov[1], '', ov[3], '', ov[5], '', ''],
        [String(n[6]), oh[4], String(n[7]), oh[5], String(n[8]), '=', String(rowRes[2])],
        ['=', '', '=', '', '=', '', ''],
        [String(colRes[0]), '', String(colRes[1]), '', String(colRes[2]), '', ''],
      ];
      const allVars = ['0,0', '0,2', '0,4', '2,0', '2,2', '2,4', '4,0', '4,2', '4,4'];
      const hideCount = level <= 58 ? 3 : level <= 75 ? 4 : level <= 84 ? 5 : 6;
      const blanks = seededShuffle(allVars, rng).slice(0, hideCount);
      return { title: 'Grille 3×3', cells, blanks };
    }
  }
  return {
    title: 'Grille 2×2',
    cells: [
      ['6', '+', '3', '=', '9'],
      ['-', '', '+', '', ''],
      ['2', '+', '5', '=', '7'],
      ['=', '', '=', '', ''],
      ['4', '', '8', '', ''],
    ],
    blanks: ['0,0', '2,2'],
  };
}

/**
 * 115 suites numériques à difficulté strictement croissante par palier mathématique :
 * - Niv. 1..28   : Suites arithmétiques simples (+pas ou -pas modéré)
 * - Niv. 29..58  : Grandes suites arithmétiques & suites géométriques (×2, ×3)
 * - Niv. 59..88  : Suites à écarts croissants (+a, +2a, +3a…) & suites alternées (+a, -b)
 * - Niv. 89..115 : Récurrences affines (×2 + c), carrés décalés (n² + c) & suites de Fibonacci
 */
export function getMissingSequence(level: number) {
  const rng = mulberry32(level * 313 + 7);
  let arr: number[] = [];
  let ansIdx = 4;
  let expl = '';

  if (level <= 28) {
    if (level <= 16 || level % 2 === 1) {
      const start = 2 + Math.floor(rng() * (6 + level));
      const step = 2 + Math.floor(rng() * (4 + Math.floor(level / 4)));
      arr = Array.from({ length: 6 }, (_, i) => start + i * step);
      ansIdx = level <= 10 ? 5 : 2 + Math.floor(rng() * 4);
      expl = `Suite arithmétique : on ajoute +${step} à chaque pas.`;
    } else {
      const dec = 2 + Math.floor(rng() * 6);
      const start = 40 + Math.floor(rng() * 35);
      arr = Array.from({ length: 6 }, (_, i) => start - i * dec);
      ansIdx = 2 + Math.floor(rng() * 4);
      expl = `Suite décroissante : on soustrait ${dec} à chaque terme.`;
    }
  } else if (level <= 58) {
    if (level % 2 === 0) {
      const start = 1 + Math.floor(rng() * 5);
      const mult = level > 44 && rng() > 0.45 ? 3 : 2;
      arr = Array.from({ length: 5 }, (_, i) => start * Math.pow(mult, i));
      ansIdx = 2 + Math.floor(rng() * 3);
      expl = `Suite géométrique : on multiplie par ${mult} à chaque pas.`;
    } else {
      const step = 9 + Math.floor(rng() * 14);
      const start = 12 + Math.floor(rng() * 30);
      arr = Array.from({ length: 6 }, (_, i) => start + i * step);
      ansIdx = 2 + Math.floor(rng() * 4);
      expl = `Suite arithmétique à grand pas : +${step} à chaque terme.`;
    }
  } else if (level <= 88) {
    if (level % 2 === 0) {
      const a = 2 + Math.floor(rng() * 12);
      const add = 2 + Math.floor(rng() * 5);
      let cur = a;
      for (let i = 0; i < 6; i++) {
        arr.push(cur);
        cur += add * (i + 1);
      }
      ansIdx = 2 + Math.floor(rng() * 4);
      expl = `L'écart augmente de +${add} à chaque étape (+${add}, +${add * 2}, +${add * 3}…).`;
    } else {
      const start = 18 + Math.floor(rng() * 25);
      const up = 5 + Math.floor(rng() * 8);
      const down = 2 + Math.floor(rng() * (up - 2));
      let cur = start;
      for (let i = 0; i < 6; i++) {
        arr.push(cur);
        cur += i % 2 === 0 ? up : -down;
      }
      ansIdx = 3 + Math.floor(rng() * 3);
      expl = `Suite alternée : on alterne +${up} puis -${down}.`;
    }
  } else {
    const mode = level % 3;
    if (mode === 0) {
      const start = 1 + Math.floor(rng() * 5);
      const c = 1 + Math.floor(rng() * 6);
      let cur = start;
      for (let i = 0; i < 5; i++) {
        arr.push(cur);
        cur = cur * 2 + c;
      }
      ansIdx = 2 + Math.floor(rng() * 3);
      expl = `Récurrence affine : à chaque étape, on multiplie par 2 puis on ajoute ${c}.`;
    } else if (mode === 1) {
      const base = 2 + Math.floor(rng() * 5);
      const off = 1 + Math.floor(rng() * 7);
      arr = Array.from({ length: 6 }, (_, i) => Math.pow(base + i, 2) + off);
      ansIdx = 2 + Math.floor(rng() * 4);
      expl = `Suite des carrés décalés : n² + ${off} à partir de n = ${base}.`;
    } else {
      const u0 = 1 + Math.floor(rng() * 5);
      const u1 = u0 + 1 + Math.floor(rng() * 5);
      arr = [u0, u1];
      for (let i = 2; i < 6; i++) {
        arr.push(arr[i - 1] + arr[i - 2]);
      }
      ansIdx = 3 + Math.floor(rng() * 3);
      expl = `Suite de type Fibonacci : chaque terme est la somme des deux précédents.`;
    }
  }

  const ans = arr[ansIdx];
  const seq = arr.map((v, i) => (i === ansIdx ? '?' : String(v)));
  return { seq, ans, expl };
}

/**
 * Le compte est bon : 105 niveaux 100 % solubles à difficulté strictement croissante
 */
export function generateCompteLevel(level: number) {
  const rng = mulberry32(level * 1741 + 91);
  const tileCount = level <= 25 ? 4 : level <= 60 ? 5 : 6;
  const targetSteps = level <= 25 ? 2 : level <= 72 ? 3 : 4;
  const minTarget = level <= 25 ? 16 : level <= 60 ? 60 : level <= 85 ? 150 : 300;
  const maxTarget = level <= 25 ? 85 : level <= 60 ? 250 : level <= 85 ? 550 : 980;
  const bigPool = [25, 50, 75, 100];

  for (let attempt = 0; attempt < 300; attempt++) {
    const startTiles: number[] = [];
    if (level <= 25) {
      for (let i = 0; i < tileCount; i++) startTiles.push(2 + Math.floor(rng() * 9));
    } else if (level <= 60) {
      startTiles.push(rng() < 0.5 ? 25 : 50);
      for (let i = 1; i < tileCount; i++) startTiles.push(1 + Math.floor(rng() * 10));
    } else {
      const bigs = level <= 85 ? 1 : 2;
      seededShuffle(bigPool, rng)
        .slice(0, bigs)
        .forEach((v) => startTiles.push(v));
      while (startTiles.length < tileCount) startTiles.push(1 + Math.floor(rng() * 10));
    }

    let pool = [...startTiles];
    const solution: string[] = [];
    let ok = true;
    for (let s = 0; s < targetSteps && pool.length >= 2; s++) {
      const i = Math.floor(rng() * pool.length);
      let j = Math.floor(rng() * (pool.length - 1));
      if (j >= i) j++;
      const a = pool[i],
        b = pool[j];
      const cands: { op: string; x: number; y: number; r: number }[] = [];
      if (a + b <= 1200) cands.push({ op: '+', x: a, y: b, r: a + b });
      if (a > b) cands.push({ op: '-', x: a, y: b, r: a - b });
      if (b > a) cands.push({ op: '-', x: b, y: a, r: b - a });
      if (a > 1 && b > 1 && a * b <= 1500) cands.push({ op: '×', x: a, y: b, r: a * b });
      if (b > 1 && a % b === 0) cands.push({ op: '÷', x: a, y: b, r: a / b });
      if (a > 1 && b % a === 0 && a !== b) cands.push({ op: '÷', x: b, y: a, r: b / a });
      if (!cands.length) {
        ok = false;
        break;
      }
      const pick = cands[Math.floor(rng() * cands.length)];
      solution.push(`${pick.x} ${pick.op} ${pick.y} = ${pick.r}`);
      pool = pool.filter((_, idx) => idx !== i && idx !== j);
      pool.push(pick.r);
    }

    if (ok && solution.length === targetSteps) {
      const target = pool[pool.length - 1];
      if (target >= minTarget && target <= maxTarget && !startTiles.includes(target)) {
        return { tiles: seededShuffle(startTiles, rng), target, solution };
      }
    }
  }
  return {
    tiles: [25, 4, 7, 3, 2, 10].slice(0, tileCount),
    target: tileCount >= 5 ? 107 : 78,
    solution: tileCount >= 5 ? ['25 × 4 = 100', '100 + 7 = 107'] : ['25 × 3 = 75', '75 + 3 = 78'],
  };
}
