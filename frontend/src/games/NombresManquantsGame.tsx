import { useEffect, useMemo, useState } from 'react';
import { getMissingSequence } from '@/data/mathGenerators';
import { mulberry32, seededShuffle } from '@/utils/prng';
import type { GameComponentProps } from '@/games/types';

export function NombresManquantsGame({ level, onWin, sfx, setHud }: GameComponentProps) {
  const puzzle = useMemo(() => {
    const base = getMissingSequence(level);
    const rng = mulberry32(level * 919 + 43);
    const opts = new Set<number>([base.ans]);
    while (opts.size < 4) {
      const delta = (Math.floor(rng() * 9) + 1) * (rng() > 0.5 ? 1 : -1);
      const cand = base.ans + delta;
      if (cand >= 0) opts.add(cand);
    }
    return {
      ...base,
      options: seededShuffle(Array.from(opts), rng),
    };
  }, [level]);

  const [picked, setPicked] = useState<number | null>(null);
  const [errors, setErrors] = useState(0);
  const [won, setWon] = useState(false);

  useEffect(() => {
    setHud([`Suite #${level}`, `Erreurs : ${errors}`]);
  }, [level, errors, setHud]);

  const handleChoose = (val: number) => {
    if (won) return;
    setPicked(val);
    if (val === puzzle.ans) {
      setWon(true);
      const stars = errors === 0 ? 3 : errors === 1 ? 2 : 1;
      onWin(stars, `Règle : ${puzzle.expl}`);
    } else {
      sfx.err();
      setErrors((e) => e + 1);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
      <div className="lh-seq-card" style={{ width: '100%', maxWidth: 560, textAlign: 'center' }}>
        <div style={{ fontSize: '0.88rem', opacity: 0.88, marginBottom: 12 }}>
          Trouve le nombre manquant dans cette suite logique :
        </div>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          {puzzle.seq.map((val, i) => {
            const isMissing = val === '?';
            return (
              <div
                key={i}
                className="lh-display"
                style={{
                  minWidth: 'clamp(44px, 12vw, 58px)',
                  height: 'clamp(46px, 12vw, 58px)',
                  paddingInline: 8,
                  borderRadius: 13,
                  background: isMissing ? (won ? '#0B7A4B' : '#E03131') : 'rgba(255,255,255,0.16)',
                  border: '2px solid rgba(255,255,255,0.35)',
                  color: '#FFFFFF',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 'clamp(1.08rem, 3.6vw, 1.35rem)',
                  fontWeight: 700,
                }}
              >
                {isMissing ? (won ? puzzle.ans : '?') : val}
              </div>
            );
          })}
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 180px))',
          gap: 10,
          width: '100%',
          justifyContent: 'center',
        }}
      >
        {puzzle.options.map((opt) => {
          const isWinner = won && opt === puzzle.ans;
          const isWrong = picked === opt && opt !== puzzle.ans;
          const cls = isWinner ? 'lh-btn lh-btn-success' : isWrong ? 'lh-btn lh-btn-danger' : 'lh-btn';
          return (
            <button
              key={opt}
              type="button"
              className={cls}
              disabled={won}
              style={{ fontSize: '1.2rem', minHeight: 54 }}
              onClick={() => handleChoose(opt)}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {won && (
        <div className="lh-card-tonal" style={{ padding: '10px 16px', fontWeight: 600 }}>
          💡 Règle : {puzzle.expl}
        </div>
      )}
    </div>
  );
}
