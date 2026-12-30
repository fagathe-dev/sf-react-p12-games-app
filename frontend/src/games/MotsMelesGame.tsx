import { useEffect, useMemo, useState } from 'react';
import { generateWordGrid, THEME_PACKS } from '@/data/wordsBank';
import { mulberry32, seededShuffle } from '@/utils/prng';
import { WordSearchBoard } from '@/shared/WordSearchBoard';
import type { GameComponentProps } from '@/games/types';

export function MotsMelesGame({ level, onWin, sfx, toast, setHud }: GameComponentProps) {
  const data = useMemo(() => {
    const pack = THEME_PACKS[(level - 1) % THEME_PACKS.length];
    const rng = mulberry32(level * 7331 + 5);
    const size = level <= 30 ? 8 : level <= 65 ? 10 : 12;
    const dirs: [number, number][] =
      level <= 30
        ? [
            [0, 1],
            [1, 0],
          ]
        : level <= 65
          ? [
              [0, 1],
              [1, 0],
              [1, 1],
              [1, -1],
            ]
          : [
              [0, 1],
              [1, 0],
              [0, -1],
              [-1, 0],
              [1, 1],
              [-1, -1],
              [1, -1],
              [-1, 1],
            ];
    const count = level <= 30 ? 6 : level <= 65 ? 8 : 10;
    const words = seededShuffle(pack.words, rng)
      .filter((w) => w.length <= size)
      .slice(0, count);
    const board = generateWordGrid(size, words, dirs, rng, null);
    return { theme: pack.name, ...board };
  }, [level]);

  const [found, setFound] = useState<Set<string>>(() => new Set());
  const [hintKey, setHintKey] = useState<string | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [won, setWon] = useState(false);

  useEffect(() => {
    if (won) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [won]);

  useEffect(() => {
    setHud([`Grille ${data.size}×${data.size}`, `Mots ${found.size}/${data.placements.length}`, `⏱️ ${elapsedSec}s`]);
  }, [data.size, found.size, data.placements.length, elapsedSec, setHud]);

  const handleFound = (word: string) => {
    const next = new Set(found).add(word);
    setFound(next);
    setHintKey(null);
    if (next.size >= data.placements.length) {
      setWon(true);
      const stars = hintsUsed === 0 ? 3 : hintsUsed <= 2 ? 2 : 1;
      onWin(stars, `Grille ${data.size}×${data.size} résolue en ${elapsedSec}s !`);
    }
  };

  const handleHint = () => {
    const remaining = data.placements.find((p) => !found.has(p.word));
    if (!remaining) return;
    sfx.click();
    setHintsUsed((h) => h + 1);
    setHintKey(remaining.cells[0]);
    toast(`1re lettre de « ${remaining.word} » mise en évidence !`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {data.placements.map((p) => {
          const isFound = found.has(p.word);
          return (
            <span
              key={p.word}
              className={`lh-pill ${isFound ? 'lh-pill-success' : ''}`}
              style={{ textDecoration: isFound ? 'line-through' : 'none' }}
            >
              {isFound ? '✓ ' : ''}
              {p.word}
            </span>
          );
        })}
      </div>

      <WordSearchBoard
        size={data.size}
        grid={data.grid}
        placements={data.placements}
        found={found}
        hintKey={hintKey}
        onFound={handleFound}
        sfx={sfx}
      />

      <button type="button" className="lh-btn lh-btn-sm lh-btn-warning" onClick={handleHint} disabled={won}>
        💡 Indice (1re lettre)
      </button>
    </div>
  );
}
