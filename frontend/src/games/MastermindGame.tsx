import { useEffect, useMemo, useState } from 'react';
import { mulberry32, seededShuffle } from '@/utils/prng';
import type { GameComponentProps } from '@/games/types';

interface PegColor {
  id: string;
  letter: string;
  label: string;
  hex: string;
  fg: string;
}

const PALETTE: PegColor[] = [
  { id: 'R', letter: 'R', label: 'Rouge', hex: '#E03131', fg: '#FFFFFF' },
  { id: 'B', letter: 'B', label: 'Bleu', hex: '#1971C2', fg: '#FFFFFF' },
  { id: 'V', letter: 'V', label: 'Vert', hex: '#2B8A3E', fg: '#FFFFFF' },
  { id: 'J', letter: 'J', label: 'Jaune', hex: '#FCC419', fg: '#2B1B00' },
  { id: 'M', letter: 'M', label: 'Violet', hex: '#7048E8', fg: '#FFFFFF' },
  { id: 'O', letter: 'O', label: 'Orange', hex: '#E8590C', fg: '#FFFFFF' },
];

function evaluateMastermind(guess: string[], secret: string[]) {
  let exact = 0;
  const sRem: Record<string, number> = {};
  const gRem: string[] = [];
  for (let i = 0; i < secret.length; i++) {
    if (guess[i] === secret[i]) {
      exact++;
    } else {
      sRem[secret[i]] = (sRem[secret[i]] ?? 0) + 1;
      gRem.push(guess[i]);
    }
  }
  let misplaced = 0;
  for (const ch of gRem) {
    if ((sRem[ch] ?? 0) > 0) {
      misplaced++;
      sRem[ch]--;
    }
  }
  return { exact, misplaced };
}

/**
 * Code secret / Mastermind (JEU INDÉPENDANT) — 80 niveaux.
 * Refonte UX : ZÉRO pion noir/blanc, billes colorées + lettres distinctes (R/B/V/J/M/O),
 * badges textuels explicites 🎯 bien placé(s) / 🔄 mal placé(s) / ✕ Aucune bonne couleur.
 */
export function MastermindGame({ level, onWin, sfx, toast, setHud }: GameComponentProps) {
  const config = useMemo(() => {
    const colorCount = level <= 25 ? 4 : level <= 50 ? 5 : 6;
    const allowDupes = level > 45;
    const maxAttempts = level <= 40 ? 10 : level <= 65 ? 9 : 8;
    const activeColors = PALETTE.slice(0, colorCount);
    const rng = mulberry32(level * 7717 + 31);
    let secret: string[];
    if (allowDupes) {
      secret = Array.from({ length: 4 }, () => activeColors[Math.floor(rng() * activeColors.length)].id);
    } else {
      secret = seededShuffle(activeColors, rng)
        .slice(0, 4)
        .map((c) => c.id);
    }
    return { activeColors, allowDupes, maxAttempts, secret };
  }, [level]);

  const [history, setHistory] = useState<{ guess: string[]; exact: number; misplaced: number }[]>([]);
  const [draft, setDraft] = useState<string[]>([]);
  const [showExample, setShowExample] = useState(false);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const colorMap = useMemo(() => Object.fromEntries(PALETTE.map((p) => [p.id, p])), []);

  useEffect(() => {
    setHud([
      `Essais ${history.length}/${config.maxAttempts}`,
      `${config.activeColors.length} couleurs`,
      config.allowDupes ? 'Doublons autorisés' : 'Sans doublons',
    ]);
  }, [history.length, config.maxAttempts, config.activeColors.length, config.allowDupes, setHud]);

  const addColor = (id: string) => {
    if (status !== 'playing' || draft.length >= 4) return;
    if (!config.allowDupes && draft.includes(id)) {
      sfx.err();
      toast('Doublons désactivés à ce niveau.');
      return;
    }
    sfx.click();
    setDraft((prev) => [...prev, id]);
  };

  const submitGuess = () => {
    if (status !== 'playing' || draft.length < 4) return;
    const res = evaluateMastermind(draft, config.secret);
    const nextHistory = [...history, { guess: draft, ...res }];
    setHistory(nextHistory);
    setDraft([]);

    if (res.exact === 4) {
      setStatus('won');
      const stars = nextHistory.length <= 4 ? 3 : nextHistory.length <= 7 ? 2 : 1;
      onWin(stars, `Code secret craqué en ${nextHistory.length} essai(s) !`);
    } else if (nextHistory.length >= config.maxAttempts) {
      setStatus('lost');
      sfx.err();
      toast('Plus d’essais ! Le code secret est révélé ci-dessus.');
    } else {
      sfx.ok();
    }
  };

  const renderPeg = (id: string | null, key: number | string) => {
    const c = id ? colorMap[id] : null;
    return (
      <div
        key={key}
        style={{
          width: 40,
          height: 40,
          borderRadius: '50%',
          background: c ? c.hex : 'var(--ds-surface-container-highest)',
          color: c ? c.fg : 'var(--ds-color-on-surface-variant)',
          border: '2px solid rgba(0,0,0,0.16)',
          display: 'grid',
          placeItems: 'center',
          fontFamily: 'var(--ds-font-display)',
          fontWeight: 700,
          fontSize: '0.96rem',
        }}
      >
        {c ? c.letter : '?'}
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
      {/* Code secret masqué / révélé */}
      <div className="lh-card-tonal" style={{ padding: '10px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>Code secret :</span>
        <div style={{ display: 'flex', gap: 8 }}>
          {config.secret.map((id, i) => renderPeg(status === 'playing' ? null : id, i))}
        </div>
      </div>

      {/* Panneau repliable exemple concret */}
      <div style={{ width: '100%', maxWidth: 560 }}>
        <button
          type="button"
          className="lh-btn lh-btn-sm"
          onClick={() => setShowExample((s) => !s)}
        >
          📖 {showExample ? 'Masquer l’exemple' : 'Voir un exemple concret'}
        </button>
        {showExample && (
          <div className="lh-card-tonal" style={{ marginTop: 8, padding: 12, fontSize: '0.88rem' }}>
            Si le code secret est <strong>R · B · V · J</strong> et que tu proposes <strong>R · V · O · M</strong> :
            <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
              <li>
                <strong>🎯 1 bien placé</strong> : <strong>R</strong> est de la bonne couleur et à la 1re position.
              </li>
              <li>
                <strong>🔄 1 mal placé</strong> : <strong>V</strong> est dans le code, mais pas en 2e position.
              </li>
            </ul>
            Les indices portent sur l’ensemble de la ligne (pas colonne par colonne).
          </div>
        )}
      </div>

      {/* Historique des essais */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%', maxWidth: 560 }}>
        {history.map((row, rIdx) => (
          <div
            key={rIdx}
            className="lh-card-tonal"
            style={{
              padding: '10px 14px',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontWeight: 700, fontSize: '0.82rem', opacity: 0.7 }}>#{rIdx + 1}</span>
              {row.guess.map((id, i) => renderPeg(id, i))}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {row.exact === 0 && row.misplaced === 0 ? (
                <span className="lh-pill lh-pill-error">✕ Aucune bonne couleur</span>
              ) : (
                <>
                  {row.exact > 0 && (
                    <span className="lh-pill lh-pill-success">
                      🎯 {row.exact} bien placé{row.exact > 1 ? 's' : ''}
                    </span>
                  )}
                  {row.misplaced > 0 && (
                    <span className="lh-pill lh-pill-xp">
                      🔄 {row.misplaced} mal placé{row.misplaced > 1 ? 's' : ''}
                    </span>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Proposition en cours */}
      {status === 'playing' && (
        <div
          className="lh-card-tonal"
          style={{
            padding: 14,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            alignItems: 'center',
            width: '100%',
            maxWidth: 560,
          }}
        >
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {[0, 1, 2, 3].map((slot) => renderPeg(draft[slot] ?? null, slot))}
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            {config.activeColors.map((c) => (
              <button
                key={c.id}
                type="button"
                className="lh-btn lh-btn-sm"
                onClick={() => addColor(c.id)}
                style={{ background: c.hex, color: c.fg, borderColor: 'transparent' }}
              >
                {c.letter} · {c.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button
              type="button"
              className="lh-btn lh-btn-sm"
              disabled={draft.length === 0}
              onClick={() => {
                sfx.click();
                setDraft((prev) => prev.slice(0, -1));
              }}
            >
              ⌫ Effacer
            </button>
            <button
              type="button"
              className="lh-btn lh-btn-sm lh-btn-primary"
              disabled={draft.length < 4}
              onClick={submitGuess}
            >
              ✓ Tester ce code
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
