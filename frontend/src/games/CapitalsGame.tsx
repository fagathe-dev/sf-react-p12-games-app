import { useEffect, useMemo, useState } from 'react';
import { COUNTRIES_DB } from '@/data/countriesBank';
import { mulberry32, seededShuffle } from '@/utils/prng';
import { FlagSvg } from '@/shared/FlagSvg';
import type { GameComponentProps } from '@/games/types';

/**
 * Capitales (JEU INDÉPENDANT) — 150 niveaux, 150 pays ordonnés en 4 paliers de difficulté croissante.
 */
export function CapitalsGame({ level, onWin, sfx, setHud }: GameComponentProps) {
  const totalRounds = 5;
  const minRequired = level <= 60 ? 3 : level <= 130 ? 4 : 5;

  const rounds = useMemo(() => {
    const rng = mulberry32(level * 9413 + 29);
    const maxTier = level <= 35 ? 1 : level <= 82 ? 2 : level <= 114 ? 3 : 4;
    const pool = COUNTRIES_DB.filter((c) => c[4] <= maxTier);
    const effectivePool = pool.length >= 8 ? pool : COUNTRIES_DB;

    const featured = COUNTRIES_DB[(level - 1) % COUNTRIES_DB.length];
    const others = seededShuffle(
      effectivePool.filter((c) => c[0] !== featured[0]),
      rng
    ).slice(0, totalRounds - 1);
    const picked = [featured, ...others];

    return picked.map((target, rIdx) => {
      const candidates = effectivePool.filter((c) => c[0] !== target[0]);
      const sameContinent = candidates.filter((c) => c[3] === target[3]);
      const distractorPool = level > 50 && sameContinent.length >= 3 ? sameContinent : candidates;
      const distractors = seededShuffle(distractorPool, rng).slice(0, 3);
      const options = seededShuffle([target, ...distractors], rng);
      const mode: 'country-to-capital' | 'capital-to-country' =
        (level + rIdx) % 2 === 0 ? 'country-to-capital' : 'capital-to-country';
      return { target, options, mode };
    });
  }, [level]);

  const [roundIdx, setRoundIdx] = useState(0);
  const [pickedIso, setPickedIso] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = rounds[roundIdx];

  useEffect(() => {
    setHud([`Manche ${roundIdx + 1}/${totalRounds}`, `Score : ${score}/${totalRounds} (Obj. ${minRequired})`]);
  }, [roundIdx, score, minRequired, setHud]);

  const handleChoose = (iso: string) => {
    if (pickedIso !== null || finished) return;
    setPickedIso(iso);
    if (iso === current.target[0]) {
      sfx.ok();
      setScore((s) => s + 1);
    } else {
      sfx.err();
    }
  };

  const handleNext = () => {
    sfx.click();
    if (roundIdx + 1 < totalRounds) {
      setRoundIdx((i) => i + 1);
      setPickedIso(null);
    } else {
      setFinished(true);
      if (score >= minRequired) {
        const stars = score === 5 ? 3 : score === 4 ? 2 : 1;
        onWin(stars, `${score}/${totalRounds} capitales maîtrisées !`);
      }
    }
  };

  if (finished && score < minRequired) {
    return (
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center' }}>
        <div className="lh-display" style={{ fontSize: '1.3rem', fontWeight: 700 }}>
          Score : {score}/{totalRounds}
        </div>
        <p style={{ margin: 0, color: 'var(--ds-color-on-surface-variant)' }}>
          Il faut au moins {minRequired} bonnes réponses à ce palier. Clique sur <strong>↻ Rejouer</strong> !
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>
      {current.mode === 'country-to-capital' ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: 12, textAlign: 'center' }}>
            <FlagSvg spec={current.target[5]} width={68} height={46} title={current.target[1]} />
            <div className="lh-display" style={{ fontWeight: 700, fontSize: '1.22rem' }}>
              Quelle est la capitale de : <span style={{ color: 'var(--ds-color-primary)' }}>{current.target[1]}</span> ?
            </div>
          </div>
        </div>
      ) : (
        <div className="lh-display" style={{ fontWeight: 700, fontSize: '1.22rem', textAlign: 'center' }}>
          De quel pays <span style={{ color: 'var(--ds-color-secondary)' }}>{current.target[2]}</span> est-elle la
          capitale ?
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 195px), 1fr))',
          gap: 10,
          width: '100%',
          maxWidth: 520,
        }}
      >
        {current.options.map((c) => {
          const isCorrect = c[0] === current.target[0];
          const isChosen = pickedIso === c[0];
          const cls =
            pickedIso !== null
              ? isCorrect
                ? 'lh-btn lh-btn-success'
                : isChosen
                  ? 'lh-btn lh-btn-danger'
                  : 'lh-btn'
              : 'lh-btn';
          return (
            <button key={c[0]} type="button" className={cls} disabled={pickedIso !== null} onClick={() => handleChoose(c[0])}>
              {current.mode === 'country-to-capital' ? c[2] : c[1]}
            </button>
          );
        })}
      </div>

      {pickedIso !== null && (
        <div
          className="lh-card-tonal"
          style={{
            padding: '12px 18px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            width: '100%',
            maxWidth: 520,
          }}
        >
          <div>
            🌍 <strong>{current.target[2]}</strong> est la capitale de <strong>{current.target[1]}</strong> (
            {current.target[3]}).
          </div>
          {!finished && (
            <button type="button" className="lh-btn lh-btn-sm lh-btn-primary" onClick={handleNext}>
              {roundIdx + 1 < totalRounds ? 'Suivant →' : 'Terminer'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
