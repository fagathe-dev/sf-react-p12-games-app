import { useCallback, useEffect, useMemo, useState } from 'react';
import { MOTUS_LEVELS } from '@/data/wordsBank';
import { norm } from '@/utils/text';
import { AzertyKeyboard, type KeyVisualState } from '@/shared/AzertyKeyboard';
import type { GameComponentProps } from '@/games/types';

type CellEval = 'exact' | 'present' | 'absent';

/**
 * Évaluation exacte en deux passes (gestion stricte des doubles lettres).
 */
function evaluateMotus(guess: string, target: string): CellEval[] {
  const res: CellEval[] = Array(target.length).fill('absent');
  const counts: Record<string, number> = {};
  for (let i = 0; i < target.length; i++) {
    if (guess[i] === target[i]) {
      res[i] = 'exact';
    } else {
      counts[target[i]] = (counts[target[i]] ?? 0) + 1;
    }
  }
  for (let i = 0; i < target.length; i++) {
    if (res[i] === 'exact') continue;
    const ch = guess[i];
    if ((counts[ch] ?? 0) > 0) {
      res[i] = 'present';
      counts[ch] -= 1;
    }
  }
  return res;
}

export function MotusGame({ level, onWin, sfx, toast, setHud }: GameComponentProps) {
  const entry = useMemo(() => {
    const raw = MOTUS_LEVELS[(level - 1) % MOTUS_LEVELS.length];
    return { word: norm(raw.w), hint: raw.hint };
  }, [level]);

  const maxRows = 6;
  const [rows, setRows] = useState<{ guess: string; evals: CellEval[] }[]>([]);
  const [current, setCurrent] = useState<string>(entry.word[0]);
  const [hintShown, setHintShown] = useState(false);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  useEffect(() => {
    setHud([`Essai ${Math.min(rows.length + 1, maxRows)}/${maxRows}`, `${entry.word.length} lettres`]);
  }, [rows.length, entry.word.length, setHud]);

  const keyStates = useMemo(() => {
    const map: Record<string, KeyVisualState> = {};
    for (const r of rows) {
      r.guess.split('').forEach((ch, idx) => {
        const ev = r.evals[idx];
        if (ev === 'exact') map[ch] = 'hit';
        else if (ev === 'present' && map[ch] !== 'hit') map[ch] = 'present';
        else if (ev === 'absent' && !map[ch]) map[ch] = 'miss';
      });
    }
    return map;
  }, [rows]);

  const onLetter = useCallback(
    (ch: string) => {
      if (status !== 'playing') return;
      if (current.length >= entry.word.length) return;
      sfx.click();
      setCurrent((prev) => prev + ch);
    },
    [status, current.length, entry.word.length, sfx]
  );

  const onBackspace = useCallback(() => {
    if (status !== 'playing') return;
    if (current.length <= 1) return; // 1re lettre donnée conservée
    sfx.click();
    setCurrent((prev) => prev.slice(0, -1));
  }, [status, current.length, sfx]);

  const onEnter = useCallback(() => {
    if (status !== 'playing') return;
    if (current.length < entry.word.length) {
      sfx.err();
      toast(`Il faut ${entry.word.length} lettres.`);
      return;
    }
    const evals = evaluateMotus(current, entry.word);
    const nextRows = [...rows, { guess: current, evals }];
    setRows(nextRows);

    if (current === entry.word) {
      setStatus('won');
      const stars = nextRows.length <= 3 && !hintShown ? 3 : nextRows.length <= 5 ? 2 : 1;
      onWin(stars, `Mot « ${entry.word} » trouvé en ${nextRows.length} essai(s) !`);
    } else if (nextRows.length >= maxRows) {
      setStatus('lost');
      sfx.err();
      toast(`Perdu ! Le mot était ${entry.word}.`);
    } else {
      sfx.ok();
      setCurrent(entry.word[0]);
    }
  }, [status, current, entry.word, rows, hintShown, onWin, sfx, toast]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
      {/* Grille Motus fluide (5 à 8 lettres sans débordement mobile) */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'clamp(4px, 1.2vw, 6px)',
          width: '100%',
          maxWidth: entry.word.length * 54,
        }}
      >
        {Array.from({ length: maxRows }, (_, rIdx) => {
          const submitted = rows[rIdx];
          const isCurrent = rIdx === rows.length && status === 'playing';
          return (
            <div
              key={rIdx}
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${entry.word.length}, minmax(0, 1fr))`,
                gap: 'clamp(4px, 1.2vw, 6px)',
              }}
            >
              {Array.from({ length: entry.word.length }, (_, cIdx) => {
                const ch = submitted
                  ? submitted.guess[cIdx]
                  : isCurrent
                    ? current[cIdx] ?? (cIdx === 0 ? entry.word[0] : '.')
                    : '';
                const ev = submitted?.evals[cIdx];
                return (
                  <div
                    key={cIdx}
                    style={{
                      width: '100%',
                      aspectRatio: '1',
                      borderRadius: 'clamp(8px, 2vw, 10px)',
                      background:
                        ev === 'exact'
                          ? '#D92D20'
                          : ev === 'absent'
                            ? 'var(--ds-surface-container-highest)'
                            : 'var(--ds-color-primary-container)',
                      border: `2px solid ${ev === 'exact' ? '#B42318' : 'var(--ds-outline)'}`,
                      color: ev === 'exact' ? '#FFFFFF' : 'var(--ds-color-on-surface)',
                      display: 'grid',
                      placeItems: 'center',
                      fontFamily: 'var(--ds-font-display)',
                      fontWeight: 700,
                      fontSize: 'clamp(0.96rem, 3.6vw, 1.25rem)',
                      position: 'relative',
                    }}
                  >
                    {ev === 'present' ? (
                      <span
                        style={{
                          width: '76%',
                          height: '76%',
                          borderRadius: '50%',
                          background: '#FCC419',
                          color: '#2B1B00',
                          display: 'grid',
                          placeItems: 'center',
                        }}
                      >
                        {ch}
                      </span>
                    ) : (
                      ch
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Légende + Indice masqué par défaut */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center' }}>
        <span className="lh-pill" style={{ background: '#D92D20', color: '#fff', borderColor: 'transparent' }}>
          🟥 Bien placée
        </span>
        <span className="lh-pill" style={{ background: '#FCC419', color: '#2B1B00', borderColor: 'transparent' }}>
          🟡 Mal placée
        </span>
        <button
          type="button"
          className="lh-btn lh-btn-sm lh-btn-warning"
          disabled={hintShown || status !== 'playing'}
          onClick={() => {
            sfx.click();
            setHintShown(true);
          }}
        >
          💡 Indice
        </button>
      </div>

      {hintShown && (
        <div className="lh-card-tonal" style={{ padding: '10px 16px', fontWeight: 600 }}>
          💡 Indice : {entry.hint}
        </div>
      )}

      {status === 'lost' && (
        <div className="lh-pill lh-pill-error" style={{ fontSize: '0.95rem', padding: '8px 16px' }}>
          Le mot était : <strong>{entry.word}</strong> — Clique sur ↻ Rejouer pour retenter !
        </div>
      )}

      <AzertyKeyboard
        onLetter={onLetter}
        onBackspace={onBackspace}
        onEnter={onEnter}
        showActions
        states={keyStates}
        disabled={status !== 'playing'}
      />
    </div>
  );
}
