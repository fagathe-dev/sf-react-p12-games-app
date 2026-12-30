import { useEffect, useMemo, useState } from 'react';
import { INTRUS_LEVELS } from '@/data/cultureLogicBank';
import { mulberry32, seededShuffle } from '@/utils/prng';
import type { GameComponentProps } from '@/games/types';

export function TrouveIntrusGame({ level, onWin, sfx, setHud }: GameComponentProps) {
  const puzzle = useMemo(() => {
    const [theme, intruder, others, exp] = INTRUS_LEVELS[(level - 1) % INTRUS_LEVELS.length];
    const rng = mulberry32(level * 3313 + 7);
    const items = seededShuffle([intruder, ...others], rng);
    return { theme, intruder, items, exp };
  }, [level]);

  const [eliminated, setEliminated] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);

  useEffect(() => {
    setHud([`Thème : ${puzzle.theme}`, `Erreurs : ${eliminated.length}`]);
  }, [puzzle.theme, eliminated.length, setHud]);

  const handlePick = (item: string) => {
    if (solved || eliminated.includes(item)) return;
    if (item === puzzle.intruder) {
      setSolved(true);
      const stars = eliminated.length === 0 ? 3 : eliminated.length === 1 ? 2 : 1;
      onWin(stars, puzzle.exp);
    } else {
      sfx.err();
      setEliminated((prev) => [...prev, item]);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
      <span className="lh-pill lh-pill-primary">Thème : {puzzle.theme}</span>
      <div className="lh-display" style={{ fontWeight: 700, fontSize: '1.15rem', textAlign: 'center' }}>
        Lequel de ces 5 éléments est l’intrus ?
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 165px), 1fr))',
          gap: 10,
          width: '100%',
          maxWidth: 560,
        }}
      >
        {puzzle.items.map((item) => {
          const isElim = eliminated.includes(item);
          const isWinner = solved && item === puzzle.intruder;
          const cls = isWinner ? 'lh-btn lh-btn-success' : isElim ? 'lh-btn lh-btn-danger' : 'lh-btn';
          return (
            <button
              key={item}
              type="button"
              className={cls}
              disabled={isElim || solved}
              onClick={() => handlePick(item)}
              style={{ textDecoration: isElim ? 'line-through' : 'none' }}
            >
              {item}
            </button>
          );
        })}
      </div>

      {solved && (
        <div className="lh-card-tonal" style={{ padding: '12px 16px', maxWidth: 540, textAlign: 'center' }}>
          <strong>💡 Explication :</strong> {puzzle.exp}
        </div>
      )}
    </div>
  );
}
