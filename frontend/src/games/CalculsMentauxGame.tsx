import { useEffect, useMemo, useState } from 'react';
import { mulberry32, seededShuffle } from '@/utils/prng';
import type { GameComponentProps } from '@/games/types';

interface CalcQuestion {
  expr: string;
  answer: number;
  options: number[];
}

export function CalculsMentauxGame({ level, onWin, sfx, setHud }: GameComponentProps) {
  const isChrono = level % 10 === 0;
  const totalQ = 6;

  const questions = useMemo<CalcQuestion[]>(() => {
    const rng = mulberry32(level * 5107 + 13);
    const list: CalcQuestion[] = [];
    for (let i = 0; i < totalQ; i++) {
      let a = 0;
      let b = 0;
      let expr = '';
      let answer = 0;

      if (level <= 30) {
        const add = rng() > 0.45;
        a = 4 + Math.floor(rng() * (12 + level));
        b = 2 + Math.floor(rng() * (10 + Math.floor(level / 2)));
        if (add) {
          expr = `${a} + ${b}`;
          answer = a + b;
        } else {
          if (b > a) [a, b] = [b, a];
          expr = `${a} − ${b}`;
          answer = a - b;
        }
      } else if (level <= 70) {
        const scale = Math.floor((level - 30) / 8);
        const r = rng();
        if (r < 0.55) {
          a = 3 + Math.floor(rng() * (9 + scale));
          b = 2 + Math.floor(rng() * (9 + scale));
          expr = `${a} × ${b}`;
          answer = a * b;
        } else {
          a = 18 + Math.floor(rng() * (45 + level));
          b = 9 + Math.floor(rng() * (35 + scale * 6));
          expr = r < 0.78 ? `${a} + ${b}` : `${Math.max(a, b)} − ${Math.min(a, b)}`;
          answer = r < 0.78 ? a + b : Math.abs(a - b);
        }
      } else {
        const scale = Math.floor((level - 70) / 8);
        const r = rng();
        if (r < 0.5) {
          b = 3 + Math.floor(rng() * (10 + scale));
          answer = 4 + Math.floor(rng() * (12 + scale * 2));
          a = b * answer;
          expr = `${a} ÷ ${b}`;
        } else {
          a = 7 + Math.floor(rng() * (12 + scale * 2));
          b = 5 + Math.floor(rng() * (11 + scale));
          expr = `${a} × ${b}`;
          answer = a * b;
        }
      }

      const distractors = new Set<number>([answer]);
      while (distractors.size < 4) {
        const delta = (Math.floor(rng() * 9) + 1) * (rng() > 0.5 ? 1 : -1);
        const cand = Math.max(0, answer + delta);
        distractors.add(cand);
      }
      list.push({ expr, answer, options: seededShuffle(Array.from(distractors), rng) });
    }
    return list;
  }, [level]);

  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(() => (isChrono ? Math.max(24, 42 - Math.floor(level / 7)) : 0));
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!isChrono || finished) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setFinished(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isChrono, finished]);

  useEffect(() => {
    const items = [`Calcul ${Math.min(idx + 1, totalQ)}/${totalQ}`, `Score : ${score}/${totalQ}`];
    if (combo >= 2) items.push(`🔥 Combo ×${combo}`);
    if (isChrono) items.push(`⏱️ ${timeLeft}s`);
    setHud(items);
  }, [idx, score, combo, isChrono, timeLeft, setHud]);

  const current = questions[idx];

  const handlePick = (val: number) => {
    if (finished) return;
    const ok = val === current.answer;
    const nextScore = ok ? score + 1 : score;
    if (ok) {
      sfx.ok();
      setScore(nextScore);
      setCombo((c) => c + 1);
    } else {
      sfx.err();
      setCombo(0);
    }

    if (idx + 1 < totalQ) {
      setIdx((i) => i + 1);
    } else {
      setFinished(true);
      if (nextScore >= 4) {
        const stars = nextScore === totalQ ? 3 : nextScore === 5 ? 2 : 1;
        onWin(stars, `Score : ${nextScore}/${totalQ}${isChrono ? ` (Défi Chrono réussi !)` : ''}`);
      }
    }
  };

  if (finished && score < 4) {
    return (
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
        <div className="lh-display" style={{ fontSize: '1.3rem', fontWeight: 700 }}>
          {isChrono && timeLeft === 0 ? '⏱️ Temps écoulé !' : `Score : ${score}/${totalQ}`}
        </div>
        <p style={{ margin: 0, color: 'var(--ds-color-on-surface-variant)' }}>
          Obtiens au moins 4/6 pour valider ce niveau. Clique sur <strong>↻ Rejouer</strong> !
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
      {isChrono && (
        <span className="lh-pill lh-pill-error" style={{ fontSize: '0.92rem' }}>
          ⚡ Défi Chrono — {timeLeft}s restantes
        </span>
      )}
      <div
        className="lh-card-tonal lh-display"
        style={{
          padding: 'clamp(18px, 4.5vw, 26px) clamp(20px, 5vw, 34px)',
          fontSize: 'clamp(1.65rem, 6vw, 2.2rem)',
          fontWeight: 700,
          textAlign: 'center',
          width: '100%',
          maxWidth: 340,
        }}
      >
        {current.expr} = ?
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
        {current.options.map((opt) => (
          <button
            key={opt}
            type="button"
            className="lh-btn lh-btn-tonal"
            style={{ fontSize: '1.3rem', minHeight: 56 }}
            disabled={finished}
            onClick={() => handlePick(opt)}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
