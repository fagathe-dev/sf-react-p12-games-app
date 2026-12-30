import { useMemo, useState } from 'react';
import type { SfxEngine } from '@/utils/sfx';

export interface WordPlacement {
  word: string;
  cells: string[];
}

interface WordSearchBoardProps {
  size: number;
  grid: string[][];
  placements: WordPlacement[];
  found: Set<string>;
  hintKey?: string | null;
  highlightedCells?: Set<string>;
  onFound: (word: string) => void;
  sfx: SfxEngine;
}

export function WordSearchBoard({
  size,
  grid,
  placements,
  found,
  hintKey,
  highlightedCells,
  onFound,
  sfx,
}: WordSearchBoardProps) {
  const [startCell, setStartCell] = useState<[number, number] | null>(null);
  const [hoverCell, setHoverCell] = useState<[number, number] | null>(null);

  const foundCells = useMemo(() => {
    const s = new Set<string>();
    for (const p of placements) {
      if (found.has(p.word)) {
        for (const k of p.cells) s.add(k);
      }
    }
    return s;
  }, [placements, found]);

  const computeLine = (a: [number, number] | null, b: [number, number] | null): string[] => {
    if (!a || !b) return [];
    const dr = b[0] - a[0];
    const dc = b[1] - a[1];
    if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) return [];
    const steps = Math.max(Math.abs(dr), Math.abs(dc));
    const sr = dr === 0 ? 0 : dr / steps;
    const sc = dc === 0 ? 0 : dc / steps;
    const keys: string[] = [];
    for (let i = 0; i <= steps; i++) {
      keys.push(`${a[0] + sr * i},${a[1] + sc * i}`);
    }
    return keys;
  };

  const previewSet = useMemo(() => {
    if (!startCell) return new Set<string>();
    const target = hoverCell ?? startCell;
    return new Set(computeLine(startCell, target));
  }, [startCell, hoverCell]);

  const checkSelection = (a: [number, number], b: [number, number]) => {
    const line = computeLine(a, b);
    if (line.length < 2) return;
    const fwd = line.join('|');
    const rev = [...line].reverse().join('|');
    const match = placements.find((p) => {
      if (found.has(p.word)) return false;
      const pk = p.cells.join('|');
      return pk === fwd || pk === rev;
    });
    if (match) {
      sfx.ok();
      onFound(match.word);
    } else {
      sfx.err();
    }
  };

  const handleCellClick = (r: number, c: number) => {
    if (!startCell) {
      sfx.click();
      setStartCell([r, c]);
      setHoverCell([r, c]);
    } else if (startCell[0] === r && startCell[1] === c) {
      setStartCell(null);
      setHoverCell(null);
    } else {
      checkSelection(startCell, [r, c]);
      setStartCell(null);
      setHoverCell(null);
    }
  };

  const maxBoardPx = size * 44;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, width: '100%' }}>
      <div
        role="grid"
        aria-label="Grille de lettres"
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
          gap: size >= 11 ? 3 : 4,
          padding: 'clamp(6px, 2vw, 10px)',
          borderRadius: 18,
          background: 'var(--ds-surface-container)',
          border: '1px solid var(--ds-outline-variant)',
          userSelect: 'none',
          width: '100%',
          maxWidth: maxBoardPx,
        }}
      >
        {grid.map((row, r) =>
          row.map((letter, c) => {
            const key = `${r},${c}`;
            const isStart = startCell?.[0] === r && startCell?.[1] === c;
            const isPreview = previewSet.has(key);
            const isFound = foundCells.has(key);
            const isHint = hintKey === key;
            const isMystery = highlightedCells?.has(key) ?? false;

            let bg = 'var(--ds-surface-container-low)';
            let fg = 'var(--ds-color-on-surface)';
            let border = 'var(--ds-outline-variant)';

            if (isFound) {
              bg = 'var(--ds-color-success-container)';
              fg = 'var(--ds-color-on-success-container)';
              border = 'var(--ds-color-success)';
            }
            if (isMystery) {
              bg = 'var(--ds-color-warning-container)';
              fg = 'var(--ds-color-on-warning-container)';
              border = 'var(--ds-color-warning)';
            }
            if (isHint) {
              bg = 'var(--ds-color-warning-container)';
              fg = 'var(--ds-color-on-warning-container)';
              border = 'var(--ds-color-warning)';
            }
            if (isPreview || isStart) {
              bg = 'var(--ds-color-primary)';
              fg = 'var(--ds-color-on-primary)';
              border = 'transparent';
            }

            return (
              <button
                key={key}
                type="button"
                onClick={() => handleCellClick(r, c)}
                onMouseEnter={() => startCell && setHoverCell([r, c])}
                style={{
                  width: '100%',
                  aspectRatio: '1',
                  padding: 0,
                  borderRadius: size >= 11 ? 7 : 9,
                  border: `1.5px solid ${border}`,
                  background: bg,
                  color: fg,
                  fontFamily: 'var(--ds-font-display)',
                  fontWeight: 700,
                  fontSize: size >= 11 ? 'clamp(0.72rem, 2.7vw, 0.9rem)' : 'clamp(0.82rem, 3.2vw, 1rem)',
                  cursor: 'pointer',
                  display: 'grid',
                  placeItems: 'center',
                  touchAction: 'manipulation',
                }}
              >
                {letter}
              </button>
            );
          })
        )}
      </div>
      <div style={{ fontSize: '0.82rem', color: 'var(--ds-color-on-surface-variant)', textAlign: 'center' }}>
        Astuce : touche la <strong>première</strong> puis la <strong>dernière</strong> lettre d’un mot.
      </div>
    </div>
  );
}
