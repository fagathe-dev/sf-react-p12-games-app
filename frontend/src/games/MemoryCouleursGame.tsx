import { useCallback, useEffect, useMemo, useState } from 'react';
import { mulberry32 } from '@/utils/prng';
import type { GameComponentProps } from '@/games/types';

const PADS = [
  { label: 'Rouge', bg: '#E03131', active: '#FF8787' },
  { label: 'Bleu', bg: '#1971C2', active: '#74C0FC' },
  { label: 'Vert', bg: '#2B8A3E', active: '#69DB7C' },
  { label: 'Jaune', bg: '#E6A700', active: '#FFE066' },
  { label: 'Violet', bg: '#7048E8', active: '#B197FC' },
  { label: 'Orange', bg: '#E8590C', active: '#FFA94D' },
];

export function MemoryCouleursGame({ level, onWin, sfx, toast, setHud }: GameComponentProps) {
  const padCount = level <= 32 ? 4 : 6;
  const seqLength = Math.min(12, 3 + Math.floor((level - 1) / 6));
  const stepDelay = Math.max(290, 560 - level * 3);

  const sequence = useMemo(() => {
    const rng = mulberry32(level * 8831 + 19);
    return Array.from({ length: seqLength }, () => Math.floor(rng() * padCount));
  }, [level, seqLength, padCount]);

  const [phase, setPhase] = useState<'ready' | 'showing' | 'input' | 'won'>('ready');
  const [litPad, setLitPad] = useState<number | null>(null);
  const [userIdx, setUserIdx] = useState(0);
  const [mistakes, setMistakes] = useState(0);

  useEffect(() => {
    setHud([`${padCount} pads`, `Séquence : ${seqLength} notes`, `Progression : ${userIdx}/${seqLength}`]);
  }, [padCount, seqLength, userIdx, setHud]);

  const playSequence = useCallback(() => {
    setPhase('showing');
    setUserIdx(0);
    sequence.forEach((padIdx, i) => {
      window.setTimeout(() => {
        setLitPad(padIdx);
        sfx.simon(padIdx);
        window.setTimeout(() => setLitPad(null), Math.round(stepDelay * 0.6));
      }, i * stepDelay + 180);
    });
    window.setTimeout(() => {
      setPhase('input');
    }, sequence.length * stepDelay + 260);
  }, [sequence, sfx, stepDelay]);

  const handlePad = (idx: number) => {
    if (phase !== 'input') return;
    setLitPad(idx);
    sfx.simon(idx);
    window.setTimeout(() => setLitPad(null), 180);

    if (idx === sequence[userIdx]) {
      const next = userIdx + 1;
      setUserIdx(next);
      if (next === sequence.length) {
        setPhase('won');
        const stars = mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1;
        onWin(stars, `Séquence de ${seqLength} couleurs reproduite !`);
      }
    } else {
      sfx.err();
      setMistakes((m) => m + 1);
      toast('Mauvaise couleur ! Regarde à nouveau la séquence.');
      setPhase('ready');
      setUserIdx(0);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
      <div className="lh-display" style={{ fontWeight: 700, fontSize: '1.08rem' }}>
        {phase === 'ready' && 'Appuie sur Démarrer pour observer la séquence musicale.'}
        {phase === 'showing' && '👀 Observe et écoute bien la séquence...'}
        {phase === 'input' && `🎹 À ton tour ! (${userIdx}/${seqLength})`}
        {phase === 'won' && '🎉 Séquence parfaite !'}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${padCount === 4 ? 2 : 3}, minmax(0, 140px))`,
          gap: 'clamp(10px, 2.6vw, 14px)',
          width: '100%',
          justifyContent: 'center',
        }}
      >
        {PADS.slice(0, padCount).map((p, idx) => {
          const isLit = litPad === idx;
          return (
            <button
              key={p.label}
              type="button"
              disabled={phase !== 'input'}
              onClick={() => handlePad(idx)}
              style={{
                height: 'clamp(82px, 22vw, 108px)',
                borderRadius: 20,
                border: `3px solid ${isLit ? '#FFFFFF' : 'rgba(0,0,0,0.18)'}`,
                background: isLit ? p.active : p.bg,
                color: '#FFFFFF',
                fontFamily: 'var(--ds-font-display)',
                fontWeight: 700,
                fontSize: '1.05rem',
                cursor: phase === 'input' ? 'pointer' : 'default',
                transform: isLit ? 'scale(1.06)' : 'scale(1)',
                boxShadow: isLit ? `0 0 24px ${p.active}` : 'var(--ds-shadow-btn)',
                transition: 'transform 120ms ease, background-color 120ms ease',
              }}
            >
              {p.label}
            </button>
          );
        })}
      </div>

      {phase === 'ready' && (
        <button type="button" className="lh-btn lh-btn-primary" onClick={playSequence}>
          ▶️ {mistakes > 0 ? 'Revoir la séquence' : 'Démarrer la séquence'}
        </button>
      )}
    </div>
  );
}
