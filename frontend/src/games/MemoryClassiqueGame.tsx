import { useEffect, useMemo, useState } from 'react';
import { MEM_THEMES } from '@/data/cultureLogicBank';
import { mulberry32, seededShuffle } from '@/utils/prng';
import type { GameComponentProps } from '@/games/types';

export function MemoryClassiqueGame({ level, onWin, sfx, setHud }: GameComponentProps) {
  const setup = useMemo(() => {
    const theme = MEM_THEMES[(level - 1) % MEM_THEMES.length];
    const pairs = Math.min(12, Math.max(4, 4 + Math.floor((level - 1) / 8)));
    const rng = mulberry32(level * 6217 + 11);
    const chosen = seededShuffle(theme.icons, rng).slice(0, pairs);
    const deck = seededShuffle(
      [...chosen, ...chosen].map((icon, idx) => ({ id: idx, icon })),
      rng
    );
    const goalMoves = Math.max(pairs + 1, Math.round(pairs * (1.92 - (level / 70) * 0.32)));
    return { themeName: theme.name, pairs, deck, goalMoves };
  }, [level]);

  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<number>>(() => new Set());
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    setHud([`Thème : ${setup.themeName}`, `Paires ${matched.size / 2}/${setup.pairs}`, `Coups : ${moves} (3★ ≤ ${setup.goalMoves})`]);
  }, [setup.themeName, setup.pairs, setup.goalMoves, matched.size, moves, setHud]);

  const handleFlip = (index: number) => {
    if (locked || flipped.includes(index) || matched.has(index)) return;
    sfx.click();
    const nextFlipped = [...flipped, index];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      const [a, b] = nextFlipped;
      if (setup.deck[a].icon === setup.deck[b].icon) {
        sfx.ok();
        const nextMatched = new Set(matched);
        nextMatched.add(a);
        nextMatched.add(b);
        setMatched(nextMatched);
        setFlipped([]);
        if (nextMatched.size === setup.deck.length) {
          const stars = nextMoves <= setup.goalMoves ? 3 : nextMoves <= setup.goalMoves + 5 ? 2 : 1;
          onWin(stars, `Toutes les ${setup.pairs} paires retrouvées en ${nextMoves} coups !`);
        }
      } else {
        setLocked(true);
        window.setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 680);
      }
    }
  };

  const cols = setup.pairs <= 6 ? 4 : setup.pairs <= 9 ? 4 : 6;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${cols}, minmax(0, 86px))`,
          gap: 'clamp(6px, 1.8vw, 10px)',
          width: '100%',
          maxWidth: cols * 96,
          justifyContent: 'center',
        }}
      >
        {setup.deck.map((card, idx) => {
          const isOpen = flipped.includes(idx) || matched.has(idx);
          const isMatched = matched.has(idx);
          return (
            <button
              key={card.id}
              type="button"
              className={`lh-mem-card${isOpen ? ' is-open' : ''}${isMatched ? ' is-valid' : ''}`}
              onClick={() => handleFlip(idx)}
              aria-label={isOpen ? card.icon : 'Carte retournée'}
            >
              <div className="lh-mem-inner">
                <div className="lh-mem-face lh-mem-back">?</div>
                <div className="lh-mem-face lh-mem-front">{card.icon}</div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
