import { useEffect, useMemo, useState } from 'react';
import { generateMathPuzzle } from '@/data/mathGenerators';
import type { GameComponentProps } from '@/games/types';

export function PuzzleMathGame({ level, onWin, sfx, toast, setHud }: GameComponentProps) {
  const puzzle = useMemo(() => generateMathPuzzle(level), [level]);
  const blankSet = useMemo(() => new Set(puzzle.blanks), [puzzle.blanks]);

  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [hintsUsed, setHintsUsed] = useState(0);
  const [won, setWon] = useState(false);

  useEffect(() => {
    setHud([puzzle.title, `Cases à trouver : ${puzzle.blanks.length}`, `Indices : ${hintsUsed}`]);
  }, [puzzle.title, puzzle.blanks.length, hintsUsed, setHud]);

  const handleHint = () => {
    if (won) return;
    const targetKey = puzzle.blanks.find((k) => {
      const [r, c] = k.split(',').map(Number);
      return inputs[k] !== puzzle.cells[r][c];
    });
    if (!targetKey) return;
    const [r, c] = targetKey.split(',').map(Number);
    sfx.ok();
    setHintsUsed((h) => h + 1);
    setInputs((prev) => ({ ...prev, [targetKey]: puzzle.cells[r][c] }));
    setChecked((prev) => ({ ...prev, [targetKey]: true }));
  };

  const handleVerify = () => {
    if (won) return;
    const nextCheck: Record<string, boolean> = {};
    let allOk = true;
    for (const k of puzzle.blanks) {
      const [r, c] = k.split(',').map(Number);
      const ok = String(inputs[k] ?? '').trim() === puzzle.cells[r][c];
      nextCheck[k] = ok;
      if (!ok) allOk = false;
    }
    setChecked(nextCheck);
    if (allOk) {
      setWon(true);
      const stars = hintsUsed === 0 ? 3 : hintsUsed === 1 ? 2 : 1;
      onWin(stars, `${puzzle.title} résolue !`);
    } else {
      sfx.err();
      toast('Vérifie les cases surlignées en rouge.');
    }
  };

  const cols = puzzle.cells[0]?.length ?? 5;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gap: 'clamp(4px, 1.2vw, 6px)',
          alignItems: 'center',
          justifyItems: 'center',
          padding: 'clamp(8px, 2.4vw, 14px)',
          borderRadius: 20,
          background: 'var(--ds-surface-container)',
          border: '1px solid var(--ds-outline-variant)',
          width: '100%',
          maxWidth: cols * 56,
        }}
      >
        {puzzle.cells.map((row, r) =>
          row.map((val, c) => {
            const cellKey = `${r},${c}`;
            if (!val) return <div key={cellKey} style={{ width: '100%', aspectRatio: '1' }} />;

            if (blankSet.has(cellKey)) {
              const st = checked[cellKey];
              return (
                <input
                  key={cellKey}
                  type="number"
                  inputMode="numeric"
                  disabled={won}
                  value={inputs[cellKey] ?? ''}
                  onChange={(e) => {
                    setInputs((prev) => ({ ...prev, [cellKey]: e.target.value }));
                    setChecked((prev) => {
                      const next = { ...prev };
                      delete next[cellKey];
                      return next;
                    });
                  }}
                  style={{
                    width: '100%',
                    aspectRatio: '1',
                    padding: 0,
                    borderRadius: 'clamp(8px, 2vw, 12px)',
                    textAlign: 'center',
                    fontFamily: 'var(--ds-font-display)',
                    fontWeight: 700,
                    fontSize: 'clamp(0.9rem, 3.2vw, 1.1rem)',
                    border: `2px solid ${
                      st === true
                        ? 'var(--ds-color-success)'
                        : st === false
                          ? 'var(--ds-color-error)'
                          : 'var(--ds-color-primary)'
                    }`,
                    background:
                      st === true
                        ? 'var(--ds-color-success-container)'
                        : st === false
                          ? 'var(--ds-color-error-container)'
                          : 'var(--ds-surface-container-low)',
                    color: 'var(--ds-color-on-surface)',
                  }}
                />
              );
            }

            const isOp = ['+', '-', '×', '÷', '='].includes(val);
            if (isOp) {
              return (
                <div key={cellKey} className="lh-display" style={{ fontWeight: 700, fontSize: 'clamp(0.95rem, 3.2vw, 1.2rem)' }}>
                  {val}
                </div>
              );
            }

            const isResult = r === puzzle.cells.length - 1 || c === cols - 1;
            return (
              <div
                key={cellKey}
                className={isResult ? 'lh-pill lh-pill-primary' : undefined}
                style={{
                  width: '100%',
                  aspectRatio: '1',
                  borderRadius: 'clamp(8px, 2vw, 12px)',
                  background: isResult ? undefined : 'var(--ds-surface-container-highest)',
                  display: 'grid',
                  placeItems: 'center',
                  fontFamily: 'var(--ds-font-display)',
                  fontWeight: 700,
                  fontSize: 'clamp(0.86rem, 3vw, 1.08rem)',
                  padding: 0,
                }}
              >
                {val}
              </div>
            );
          })
        )}
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <button type="button" className="lh-btn lh-btn-sm lh-btn-warning" onClick={handleHint} disabled={won}>
          💡 Indice
        </button>
        <button type="button" className="lh-btn lh-btn-sm lh-btn-success" onClick={handleVerify} disabled={won}>
          ✓ Vérifier
        </button>
      </div>
    </div>
  );
}
