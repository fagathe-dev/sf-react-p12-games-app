import { useCallback, useEffect, useMemo, useState } from 'react';
import { PENDU_LEVELS } from '@/data/wordsBank';
import { norm } from '@/utils/text';
import { AzertyKeyboard, type KeyVisualState } from '@/shared/AzertyKeyboard';
import type { GameComponentProps } from '@/games/types';

function GallowsSvg({ errors }: { errors: number }) {
  return (
    <svg width="160" height="150" viewBox="0 0 160 150" aria-label={`Potence : ${errors} erreurs sur 8`}>
      {/* Base & potence */}
      <line x1="16" y1="138" x2="96" y2="138" stroke="var(--ds-color-on-surface)" strokeWidth="4" strokeLinecap="round" />
      <line x1="40" y1="138" x2="40" y2="18" stroke="var(--ds-color-on-surface)" strokeWidth="4" strokeLinecap="round" />
      <line x1="40" y1="18" x2="108" y2="18" stroke="var(--ds-color-on-surface)" strokeWidth="4" strokeLinecap="round" />
      {errors >= 1 && <line x1="40" y1="42" x2="64" y2="18" stroke="var(--ds-color-on-surface)" strokeWidth="3.5" />}
      {errors >= 2 && <line x1="108" y1="18" x2="108" y2="38" stroke="var(--ds-color-error)" strokeWidth="3" />}
      {errors >= 3 && <circle cx="108" cy="50" r="12" fill="none" stroke="var(--ds-color-error)" strokeWidth="3.5" />}
      {errors >= 4 && <line x1="108" y1="62" x2="108" y2="98" stroke="var(--ds-color-error)" strokeWidth="3.5" />}
      {errors >= 5 && <line x1="108" y1="72" x2="88" y2="88" stroke="var(--ds-color-error)" strokeWidth="3.5" />}
      {errors >= 6 && <line x1="108" y1="72" x2="128" y2="88" stroke="var(--ds-color-error)" strokeWidth="3.5" />}
      {errors >= 7 && <line x1="108" y1="98" x2="92" y2="122" stroke="var(--ds-color-error)" strokeWidth="3.5" />}
      {errors >= 8 && <line x1="108" y1="98" x2="124" y2="122" stroke="var(--ds-color-error)" strokeWidth="3.5" />}
    </svg>
  );
}

export function PenduGame({ level, onWin, sfx, toast, setHud }: GameComponentProps) {
  const entry = useMemo(() => {
    const raw = PENDU_LEVELS[(level - 1) % PENDU_LEVELS.length];
    return { word: norm(raw.w), category: raw.t };
  }, [level]);

  const maxErrors = 8;
  const [guessed, setGuessed] = useState<Set<string>>(() => new Set());
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const errors = useMemo(
    () => Array.from(guessed).filter((ch) => !entry.word.includes(ch)).length,
    [guessed, entry.word]
  );

  useEffect(() => {
    setHud([`Catégorie : ${entry.category}`, `Erreurs : ${errors}/${maxErrors}`]);
  }, [entry.category, errors, setHud]);

  const keyStates = useMemo(() => {
    const map: Record<string, KeyVisualState> = {};
    guessed.forEach((ch) => {
      map[ch] = entry.word.includes(ch) ? 'hit' : 'miss';
    });
    return map;
  }, [guessed, entry.word]);

  const handleLetter = useCallback(
    (ch: string) => {
      if (status !== 'playing' || guessed.has(ch)) return;
      const next = new Set(guessed).add(ch);
      setGuessed(next);
      if (entry.word.includes(ch)) {
        sfx.ok();
        const solved = entry.word.split('').every((l) => next.has(l));
        if (solved) {
          setStatus('won');
          const stars = errors <= 1 ? 3 : errors <= 4 ? 2 : 1;
          onWin(stars, `Bravo ! Tu as trouvé « ${entry.word} ».`);
        }
      } else {
        sfx.err();
        const nextErr = errors + 1;
        if (nextErr >= maxErrors) {
          setStatus('lost');
          toast(`Dommage ! Le mot était ${entry.word}.`);
        }
      }
    },
    [status, guessed, entry.word, errors, onWin, sfx, toast]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center' }}>
      <span className="lh-pill lh-pill-primary">Catégorie : {entry.category}</span>
      <GallowsSvg errors={errors} />

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        {entry.word.split('').map((ch, idx) => {
          const revealed = guessed.has(ch) || status === 'lost';
          return (
            <div
              key={idx}
              style={{
                width: 'clamp(28px, 8vw, 44px)',
                height: 'clamp(38px, 9.5vw, 50px)',
                borderBottom: '3px solid var(--ds-color-primary)',
                display: 'grid',
                placeItems: 'center',
                fontFamily: 'var(--ds-font-display)',
                fontWeight: 700,
                fontSize: 'clamp(1.1rem, 3.8vw, 1.45rem)',
                color: status === 'lost' && !guessed.has(ch) ? 'var(--ds-color-error)' : 'var(--ds-color-on-surface)',
              }}
            >
              {revealed ? ch : ''}
            </div>
          );
        })}
      </div>

      {status === 'lost' && (
        <div className="lh-pill lh-pill-error" style={{ padding: '8px 16px' }}>
          Le mot était <strong>{entry.word}</strong> — Clique sur ↻ Rejouer !
        </div>
      )}

      <AzertyKeyboard onLetter={handleLetter} states={keyStates} disabled={status !== 'playing'} />
    </div>
  );
}
