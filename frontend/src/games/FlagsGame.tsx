import { useEffect, useMemo, useState } from 'react';
import { COUNTRIES_DB } from '@/data/countriesBank';
import { mulberry32, seededShuffle } from '@/utils/prng';
import { FlagSvg } from '@/shared/FlagSvg';
import type { GameComponentProps } from '@/games/types';

/**
 * Drapeaux (JEU INDÉPENDANT) — 150 niveaux, 150 pays vectoriels SVG ordonnés en 4 paliers croissants.
 * Chaque niveau L met en vedette le pays COUNTRIES_DB[L - 1] (couverture 100 % des 150 pays par difficulté croissante)
 * accompagné de 4 manches tirées dans le palier courant et de distracteurs du même continent dès le niveau 50.
 */
export function FlagsGame({ level, onWin, sfx, setHud }: GameComponentProps) {
  const totalRounds = 5;
  const minRequired = level <= 60 ? 3 : level <= 130 ? 4 : 5;

  const rounds = useMemo(() => {
    const rng = mulberry32(level * 8191 + 11);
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
      // Dès le niveau 50, privilégie les distracteurs du même continent (drapeaux proches culturellement)
      const distractorPool = level > 50 && sameContinent.length >= 3 ? sameContinent : candidates;
      const distractors = seededShuffle(distractorPool, rng).slice(0, 3);
      const options = seededShuffle([target, ...distractors], rng);
      const mode: 'flag-to-country' | 'country-to-flag' =
        (level + rIdx) % 2 === 0 ? 'flag-to-country' : 'country-to-flag';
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
        onWin(stars, `${score}/${totalRounds} drapeaux reconnus !`);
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
      {current.mode === 'flag-to-country' ? (
        <>
          <div className="lh-display" style={{ fontWeight: 700, fontSize: '1.15rem', textAlign: 'center' }}>
            À quel pays appartient ce drapeau ?
          </div>
          <FlagSvg spec={current.target[5]} width={170} height={114} title="Drapeau mystère" />
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))',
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
                  {c[1]}
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <div className="lh-display" style={{ fontWeight: 700, fontSize: '1.2rem', textAlign: 'center' }}>
            Choisis le drapeau de : <span style={{ color: 'var(--ds-color-primary)' }}>{current.target[1]}</span>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 10,
              width: '100%',
              maxWidth: 420,
            }}
          >
            {current.options.map((c) => {
              const isCorrect = c[0] === current.target[0];
              const isChosen = pickedIso === c[0];
              let border = 'var(--ds-outline-variant)';
              if (pickedIso !== null) {
                if (isCorrect) border = 'var(--ds-color-success)';
                else if (isChosen) border = 'var(--ds-color-error)';
              }
              return (
                <button
                  key={c[0]}
                  type="button"
                  disabled={pickedIso !== null}
                  onClick={() => handleChoose(c[0])}
                  className="lh-card-tonal"
                  style={{
                    padding: 'clamp(8px, 2.4vw, 14px)',
                    display: 'grid',
                    placeItems: 'center',
                    cursor: pickedIso === null ? 'pointer' : 'default',
                    border: `3px solid ${border}`,
                  }}
                >
                  <FlagSvg spec={c[5]} width={118} height={78} title={pickedIso ? c[1] : 'Option drapeau'} />
                </button>
              );
            })}
          </div>
        </>
      )}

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
            <strong>{current.target[1]}</strong> — Capitale : <strong>{current.target[2]}</strong> · Continent :{' '}
            {current.target[3]}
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
