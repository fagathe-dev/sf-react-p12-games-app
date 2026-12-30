import { useEffect, useMemo, useState } from 'react';
import { QUIZ_BANK, QUIZ_SECTIONS } from '@/data/quizBank';
import { randomShuffle } from '@/utils/prng';
import type { GameComponentProps } from '@/games/types';

/**
 * Quiz — Tirage 100 % aléatoire stratifié sans AUCUN paramètre ni filtre de thème.
 * Cartes verticales corail inspirées de la preview HTML.
 */
export function QuizGame({ level, onWin, sfx, setHud }: GameComponentProps) {
  const totalQuestions = 5;
  const minRequired = level <= 40 ? 3 : level <= 85 ? 4 : 5;

  // Tirage 100 % aléatoire sans doublon sur la banque > 500 questions
  const questions = useMemo(() => {
    void level;
    return randomShuffle(QUIZ_BANK).slice(0, totalQuestions);
  }, [level]);

  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = questions[idx];
  const section = QUIZ_SECTIONS[current.sec] ?? { title: current.cat, color: '#3B5BDB', icon: '🎯' };

  useEffect(() => {
    setHud([
      `Question ${idx + 1}/${totalQuestions}`,
      `Score : ${score}/${totalQuestions} (Obj. ${minRequired})`,
      `Banque : ${QUIZ_BANK.length} Q.`,
    ]);
  }, [idx, score, minRequired, setHud]);

  const handleChoose = (optIdx: number) => {
    if (selected !== null || finished) return;
    setSelected(optIdx);
    const isCorrect = optIdx === current.a;
    if (isCorrect) {
      sfx.ok();
      setScore((s) => s + 1);
    } else {
      sfx.err();
    }
  };

  const handleNext = () => {
    sfx.click();
    if (idx + 1 < totalQuestions) {
      setIdx((i) => i + 1);
      setSelected(null);
    } else {
      setFinished(true);
      const finalScore = score;
      if (finalScore >= minRequired) {
        const stars = finalScore === 5 ? 3 : finalScore === 4 ? 2 : 1;
        onWin(stars, `Score : ${finalScore}/${totalQuestions} bonnes réponses !`);
      }
    }
  };

  if (finished && score < minRequired) {
    return (
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
        <div className="lh-display" style={{ fontSize: '1.35rem', fontWeight: 700 }}>
          Score : {score} / {totalQuestions}
        </div>
        <p style={{ margin: 0, color: 'var(--ds-color-on-surface-variant)' }}>
          Il faut au moins {minRequired} bonnes réponses à ce palier pour valider le niveau. Clique sur{' '}
          <strong>↻ Rejouer</strong> pour un nouveau tirage 100 % aléatoire !
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
      <div className="lh-quiz-card" style={{ width: '100%', maxWidth: 520, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span
            style={{
              background: 'rgba(255,255,255,0.2)',
              padding: '5px 12px',
              borderRadius: 999,
              fontWeight: 700,
              fontSize: '0.84rem',
            }}
          >
            {section.icon} {section.title} · {current.cat}
          </span>
          <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>
            {idx + 1} / {totalQuestions}
          </span>
        </div>

        <h3 className="lh-display" style={{ margin: 0, fontSize: '1.25rem', lineHeight: 1.35 }}>
          {current.q}
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {current.opts.map((opt, optIdx) => {
            const letter = String.fromCharCode(65 + optIdx);
            const isChosen = selected === optIdx;
            const isCorrect = optIdx === current.a;
            let bg = '#FFFFFF';
            let fg = '#141B2D';
            if (selected !== null) {
              if (isCorrect) {
                bg = '#D3F9E5';
                fg = '#064228';
              } else if (isChosen) {
                bg = '#FFE3E3';
                fg = '#7F1D1D';
              }
            }
            return (
              <button
                key={optIdx}
                type="button"
                disabled={selected !== null}
                onClick={() => handleChoose(optIdx)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  width: '100%',
                  minHeight: 48,
                  padding: '10px 16px',
                  borderRadius: 999,
                  border: '2px solid rgba(255,255,255,0.45)',
                  background: bg,
                  color: fg,
                  fontWeight: 700,
                  fontSize: '0.96rem',
                  textAlign: 'left',
                  cursor: selected === null ? 'pointer' : 'default',
                }}
              >
                <span
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: 'rgba(20,27,45,0.1)',
                    display: 'grid',
                    placeItems: 'center',
                    flexShrink: 0,
                  }}
                >
                  {letter}
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {selected !== null && (
          <div
            style={{
              background: 'rgba(0,0,0,0.22)',
              borderRadius: 16,
              padding: '12px 14px',
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
            }}
          >
            <div style={{ fontSize: '0.9rem' }}>
              <strong>{selected === current.a ? '✅ Bonne réponse !' : '❌ Pas tout à fait.'}</strong> {current.expl}
            </div>
            {!finished && (
              <button
                type="button"
                className="lh-btn lh-btn-sm"
                style={{ alignSelf: 'flex-end', background: '#FFFFFF', color: '#141B2D' }}
                onClick={handleNext}
              >
                {idx + 1 < totalQuestions ? 'Question suivante →' : 'Terminer le niveau'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
