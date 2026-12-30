import { useEffect, useMemo, useState } from 'react';
import { buildDoubleRailCross, CODED_STARTERS } from '@/data/wordsBank';
import { mulberry32, seededShuffle } from '@/utils/prng';
import { AzertyKeyboard } from '@/shared/AzertyKeyboard';
import type { GameComponentProps } from '@/games/types';

export function MotsCodesGame({ level, onWin, sfx, toast, setHud }: GameComponentProps) {
  const puzzle = useMemo(() => {
    const layout =
      level <= CODED_STARTERS.length
        ? CODED_STARTERS[level - 1]
        : buildDoubleRailCross(level * 97 + 13, level >= 40 ? 3 : 2, 6, 4);

    const rng = mulberry32(level * 5519 + 41);
    const grid = layout.rows.map((r) => r.split(''));
    const letters = Array.from(
      new Set(grid.flat().filter((ch) => ch !== '#' && ch !== '.' && ch !== ' '))
    );
    const nums = seededShuffle(
      Array.from({ length: 26 }, (_, i) => i + 1),
      rng
    );
    const letterToNum: Record<string, number> = {};
    const numToLetter: Record<number, string> = {};
    letters.forEach((ch, idx) => {
      letterToNum[ch] = nums[idx];
      numToLetter[nums[idx]] = ch;
    });

    const givenCount = level <= 25 ? 3 : level <= 60 ? 2 : 1;
    const givenNums = new Set(seededShuffle(Object.keys(numToLetter).map(Number), rng).slice(0, givenCount));

    return { grid, letterToNum, numToLetter, givenNums };
  }, [level]);

  const [entries, setEntries] = useState<Record<number, string>>(() => {
    const init: Record<number, string> = {};
    puzzle.givenNums.forEach((n) => {
      init[n] = puzzle.numToLetter[n];
    });
    return init;
  });
  const [selectedNum, setSelectedNum] = useState<number | null>(() => {
    const first = Object.keys(puzzle.numToLetter)
      .map(Number)
      .find((n) => !puzzle.givenNums.has(n));
    return first ?? null;
  });
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null);
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [hintsUsed, setHintsUsed] = useState(0);
  const [won, setWon] = useState(false);

  const allNums = useMemo(
    () => Object.keys(puzzle.numToLetter).map(Number).sort((a, b) => a - b),
    [puzzle]
  );

  const filledCount = allNums.filter((n) => entries[n]).length;

  useEffect(() => {
    setHud([`Lettres ${filledCount}/${allNums.length}`, `Indices : ${hintsUsed}`]);
  }, [filledCount, allNums.length, hintsUsed, setHud]);

  const activeWordCells = useMemo(() => {
    const s = new Set<string>();
    if (!selectedCell) return s;
    const [sr, sc] = selectedCell;
    const rows = puzzle.grid.length;
    const cols = puzzle.grid[0].length;
    const isLetter = (r: number, c: number) =>
      r >= 0 && r < rows && c >= 0 && c < cols && puzzle.grid[r][c] !== '#' && puzzle.grid[r][c] !== '.';
    let c0 = sc;
    while (isLetter(sr, c0 - 1)) c0--;
    let c1 = sc;
    while (isLetter(sr, c1 + 1)) c1++;
    if (c1 > c0) {
      for (let c = c0; c <= c1; c++) s.add(`${sr},${c}`);
    }
    let r0 = sr;
    while (isLetter(r0 - 1, sc)) r0--;
    let r1 = sr;
    while (isLetter(r1 + 1, sc)) r1++;
    if (r1 > r0) {
      for (let r = r0; r <= r1; r++) s.add(`${r},${sc}`);
    }
    return s;
  }, [selectedCell, puzzle.grid]);

  const handleLetter = (letter: string) => {
    if (won || selectedNum === null || puzzle.givenNums.has(selectedNum)) return;
    sfx.click();
    setEntries((prev) => ({ ...prev, [selectedNum]: letter }));
    setChecked((prev) => {
      const next = { ...prev };
      delete next[selectedNum];
      return next;
    });
  };

  const handleClear = () => {
    if (won || selectedNum === null || puzzle.givenNums.has(selectedNum)) return;
    sfx.click();
    setEntries((prev) => {
      const next = { ...prev };
      delete next[selectedNum];
      return next;
    });
  };

  const handleHint = () => {
    if (won) return;
    const target =
      (selectedNum && !puzzle.givenNums.has(selectedNum) && entries[selectedNum] !== puzzle.numToLetter[selectedNum]
        ? selectedNum
        : null) ?? allNums.find((n) => entries[n] !== puzzle.numToLetter[n]);
    if (!target) return;
    sfx.ok();
    setHintsUsed((h) => h + 1);
    setEntries((prev) => ({ ...prev, [target]: puzzle.numToLetter[target] }));
    setChecked((prev) => ({ ...prev, [target]: true }));
    toast(`Indice : ${target} = ${puzzle.numToLetter[target]}`);
  };

  const handleVerify = () => {
    if (won) return;
    const result: Record<number, boolean> = {};
    let allCorrect = true;
    for (const n of allNums) {
      const ok = entries[n] === puzzle.numToLetter[n];
      result[n] = ok;
      if (!ok) allCorrect = false;
    }
    setChecked(result);
    if (allCorrect) {
      setWon(true);
      const stars = hintsUsed === 0 ? 3 : hintsUsed <= 2 ? 2 : 1;
      onWin(stars, 'Grille croisée 100 % décodée !');
    } else {
      sfx.err();
      toast('Certaines lettres sont incorrectes (en rouge).');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center' }}>
      {/* Grille croisée fluide */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${puzzle.grid[0].length}, minmax(0, 1fr))`,
          gap: 'clamp(3px, 1vw, 5px)',
          padding: 'clamp(8px, 2.4vw, 12px)',
          borderRadius: 20,
          background: 'var(--ds-surface-container)',
          border: '1px solid var(--ds-outline-variant)',
          width: '100%',
          maxWidth: puzzle.grid[0].length * 52,
        }}
      >
        {puzzle.grid.map((row, r) =>
          row.map((cell, c) => {
            if (cell === '#' || cell === '.') {
              return (
                <div
                  key={`${r}-${c}`}
                  style={{
                    width: '100%',
                    aspectRatio: '1',
                    borderRadius: 'clamp(7px, 1.8vw, 10px)',
                    background: 'var(--ds-surface-container-highest)',
                    opacity: 0.45,
                  }}
                />
              );
            }
            const num = puzzle.letterToNum[cell];
            const val = entries[num] ?? '';
            const isSelNum = selectedNum === num;
            const isWord = activeWordCells.has(`${r},${c}`);
            const checkState = checked[num];
            let bg = 'var(--ds-surface-container-low)';
            let border = 'var(--ds-outline)';
            if (isWord) bg = 'var(--ds-color-secondary-container)';
            if (isSelNum) {
              bg = 'var(--ds-color-primary-container)';
              border = 'var(--ds-color-primary)';
            }
            if (checkState === true) {
              bg = 'var(--ds-color-success-container)';
              border = 'var(--ds-color-success)';
            } else if (checkState === false) {
              bg = 'var(--ds-color-error-container)';
              border = 'var(--ds-color-error)';
            }

            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => {
                  sfx.click();
                  setSelectedNum(num);
                  setSelectedCell([r, c]);
                }}
                style={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '1',
                  padding: 0,
                  borderRadius: 'clamp(7px, 1.8vw, 11px)',
                  border: `2px solid ${border}`,
                  background: bg,
                  color: 'var(--ds-color-on-surface)',
                  cursor: 'pointer',
                  display: 'grid',
                  placeItems: 'center',
                  fontFamily: 'var(--ds-font-display)',
                  fontWeight: 700,
                  fontSize: 'clamp(0.88rem, 3.3vw, 1.15rem)',
                  touchAction: 'manipulation',
                }}
              >
                <span
                  style={{
                    position: 'absolute',
                    top: 1,
                    left: 3,
                    fontSize: 'clamp(0.5rem, 1.7vw, 0.62rem)',
                    lineHeight: 1,
                    fontWeight: 700,
                    color: 'var(--ds-color-on-surface-variant)',
                  }}
                >
                  {num}
                </span>
                <span>{val}</span>
              </button>
            );
          })
        )}
      </div>

      {/* Table cliquable Numéro -> Lettre */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center', maxWidth: 640 }}>
        {allNums.map((n) => {
          const isLocked = puzzle.givenNums.has(n);
          const isSel = selectedNum === n;
          return (
            <button
              key={n}
              type="button"
              className={`lh-pill ${isSel ? 'lh-pill-primary' : ''}`}
              onClick={() => {
                sfx.click();
                setSelectedNum(n);
              }}
              style={{
                cursor: 'pointer',
                borderColor: isSel ? 'var(--ds-color-primary)' : undefined,
                fontWeight: 700,
              }}
            >
              {n} → {entries[n] || '?'} {isLocked ? '🔒' : ''}
            </button>
          );
        })}
      </div>

      {/* Boutons d'action */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button type="button" className="lh-btn lh-btn-sm lh-btn-warning" onClick={handleHint} disabled={won}>
          💡 Indice
        </button>
        <button type="button" className="lh-btn lh-btn-sm" onClick={handleClear} disabled={won}>
          ⌫ Effacer
        </button>
        <button type="button" className="lh-btn lh-btn-sm lh-btn-success" onClick={handleVerify} disabled={won}>
          ✓ Vérifier
        </button>
      </div>

      <AzertyKeyboard
        onLetter={handleLetter}
        onBackspace={handleClear}
        onEnter={handleVerify}
        disabled={won}
      />
    </div>
  );
}
