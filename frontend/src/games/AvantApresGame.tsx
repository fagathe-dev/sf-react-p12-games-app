import { useEffect, useMemo, useState } from 'react';
import { TIMELINE_EVENTS, type TimelineEventItem } from '@/data/cultureLogicBank';
import { mulberry32, seededShuffle } from '@/utils/prng';
import { fmtYear } from '@/utils/text';
import type { GameComponentProps } from '@/games/types';

/**
 * Avant ou Après ? (70 niveaux à difficulté strictement croissante) :
 * - Niv. 1..23  (Facile) : Écarts historiques larges (>= 300 ans), frises de 3 dates
 * - Niv. 24..48 (Moyen)  : Écarts intermédiaires (50 à 350 ans), frises de 4 dates
 * - Niv. 49..70 (Expert) : Écarts serrés (2 à 80 ans, même époque !), frises de 4 à 5 dates
 */
export function AvantApresGame({ level, onWin, sfx, setHud }: GameComponentProps) {
  const isFriseMode = level % 2 === 0;
  const friseCount = level <= 22 ? 3 : level <= 56 ? 4 : 5;

  // Mode Duel (4 manches calibrées selon l'écart temporel du palier)
  const duels = useMemo(() => {
    const rng = mulberry32(level * 4447 + 3);
    const minGap = level <= 23 ? 300 : level <= 48 ? 50 : 2;
    const maxGap = level <= 23 ? 6000 : level <= 48 ? 420 : 85;

    const candidatePairs: [TimelineEventItem, TimelineEventItem][] = [];
    for (let i = 0; i < TIMELINE_EVENTS.length; i++) {
      for (let j = 0; j < TIMELINE_EVENTS.length; j++) {
        if (i === j) continue;
        const gap = Math.abs(TIMELINE_EVENTS[i].y - TIMELINE_EVENTS[j].y);
        if (gap >= minGap && gap <= maxGap) {
          candidatePairs.push([TIMELINE_EVENTS[i], TIMELINE_EVENTS[j]]);
        }
      }
    }

    const shuffled = seededShuffle(candidatePairs, rng);
    const pairs: [TimelineEventItem, TimelineEventItem][] = [];
    const usedTitles = new Set<string>();
    for (const [a, b] of shuffled) {
      if (!usedTitles.has(a.t) && !usedTitles.has(b.t)) {
        usedTitles.add(a.t);
        usedTitles.add(b.t);
        pairs.push([a, b]);
      }
      if (pairs.length === 4) break;
    }

    while (pairs.length < 4 && shuffled.length > 0) {
      pairs.push(shuffled[pairs.length % shuffled.length]);
    }
    return pairs;
  }, [level]);

  // Mode Frise (3 -> 4 -> 5 événements dont la proximité augmente avec le niveau)
  const friseCards = useMemo(() => {
    const rng = mulberry32(level * 5557 + 9);
    const sortedAll = [...TIMELINE_EVENTS].sort((a, b) => a.y - b.y);

    if (level >= 49) {
      // Fenêtre historique resserrée (même époque)
      const maxStart = Math.max(0, sortedAll.length - friseCount * 2);
      const start = Math.floor(rng() * (maxStart + 1));
      const windowSlice = sortedAll.slice(start, start + friseCount * 2);
      const seen = new Set<number>();
      const picked: TimelineEventItem[] = [];
      for (const ev of seededShuffle(windowSlice, rng)) {
        if (!seen.has(ev.y)) {
          seen.add(ev.y);
          picked.push(ev);
        }
        if (picked.length === friseCount) break;
      }
      if (picked.length === friseCount) return picked;
    }

    const minSpacing = level <= 23 ? 250 : 35;
    const picked: TimelineEventItem[] = [];
    for (const ev of seededShuffle(TIMELINE_EVENTS, rng)) {
      if (picked.every((p) => Math.abs(p.y - ev.y) >= minSpacing)) {
        picked.push(ev);
      }
      if (picked.length === friseCount) break;
    }
    return picked;
  }, [level, friseCount]);

  const [duelIdx, setDuelIdx] = useState(0);
  const [duelChoice, setDuelChoice] = useState<'before' | 'after' | null>(null);
  const [duelScore, setDuelScore] = useState(0);
  const [duelFinished, setDuelFinished] = useState(false);

  const [order, setOrder] = useState<TimelineEventItem[]>(() => friseCards);
  const [friseChecked, setFriseChecked] = useState(false);

  const sortedFrise = useMemo(() => [...friseCards].sort((a, b) => a.y - b.y), [friseCards]);

  useEffect(() => {
    if (isFriseMode) {
      setHud([`Mode Frise (${friseCards.length} dates)`, 'Du plus ancien au plus récent']);
    } else {
      setHud([`Duel ${duelIdx + 1}/4`, `Score : ${duelScore}/4`]);
    }
  }, [isFriseMode, friseCards.length, duelIdx, duelScore, setHud]);

  const moveCard = (index: number, delta: -1 | 1) => {
    if (friseChecked) return;
    const target = index + delta;
    if (target < 0 || target >= order.length) return;
    sfx.click();
    const copy = [...order];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setOrder(copy);
  };

  const checkFrise = () => {
    setFriseChecked(true);
    const total = friseCards.length;
    const correctCount = order.filter((ev, i) => ev.y === sortedFrise[i].y).length;
    if (correctCount === total) {
      onWin(3, 'Frise chronologique parfaite !');
    } else if (correctCount >= total - 1 && total >= 4) {
      onWin(2, `${correctCount}/${total} événements bien placés.`);
    } else {
      sfx.err();
    }
  };

  if (isFriseMode) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'center' }}>
        <div className="lh-display" style={{ fontWeight: 700, fontSize: '1.08rem', textAlign: 'center' }}>
          Classe ces {friseCards.length} événements du plus ancien (haut) au plus récent (bas) :
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', maxWidth: 560 }}>
          {order.map((ev, idx) => {
            const ok = friseChecked && ev.y === sortedFrise[idx].y;
            return (
              <div
                key={ev.t}
                className="lh-card-tonal"
                style={{
                  padding: '12px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  border: `2px solid ${
                    friseChecked ? (ok ? 'var(--ds-color-success)' : 'var(--ds-color-error)') : 'var(--ds-outline-variant)'
                  }`,
                  background: friseChecked
                    ? ok
                      ? 'var(--ds-color-success-container)'
                      : 'var(--ds-color-error-container)'
                    : undefined,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <span style={{ fontSize: '1.5rem', flexShrink: 0 }}>{ev.e}</span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700 }}>{ev.t}</div>
                    {friseChecked && (
                      <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                        {fmtYear(ev.y)} — {ev.d}
                      </div>
                    )}
                  </div>
                </div>
                {!friseChecked && (
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    <button
                      type="button"
                      className="lh-btn lh-btn-sm lh-btn-icon"
                      disabled={idx === 0}
                      onClick={() => moveCard(idx, -1)}
                      aria-label="Monter"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="lh-btn lh-btn-sm lh-btn-icon"
                      disabled={idx === order.length - 1}
                      onClick={() => moveCard(idx, 1)}
                      aria-label="Descendre"
                    >
                      ↓
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        {!friseChecked && (
          <button type="button" className="lh-btn lh-btn-primary" onClick={checkFrise}>
            ✓ Valider la frise
          </button>
        )}
      </div>
    );
  }

  // Mode Duel
  const [refEv, targetEv] = duels[duelIdx];
  const isBefore = targetEv.y < refEv.y;
  const gapYears = Math.abs(targetEv.y - refEv.y);

  const handleDuel = (choice: 'before' | 'after') => {
    if (duelChoice !== null || duelFinished) return;
    setDuelChoice(choice);
    const correct = (choice === 'before' && isBefore) || (choice === 'after' && !isBefore);
    if (correct) {
      sfx.ok();
      setDuelScore((s) => s + 1);
    } else {
      sfx.err();
    }
  };

  const nextDuel = () => {
    sfx.click();
    if (duelIdx + 1 < duels.length) {
      setDuelIdx((i) => i + 1);
      setDuelChoice(null);
    } else {
      setDuelFinished(true);
      const minWin = level >= 49 ? 4 : 3;
      if (duelScore >= minWin) {
        onWin(duelScore === 4 ? 3 : 2, `${duelScore}/4 duels chronologiques gagnés !`);
      }
    }
  };

  const minWinDuel = level >= 49 ? 4 : 3;
  if (duelFinished && duelScore < minWinDuel) {
    return (
      <div style={{ textAlign: 'center' }}>
        <div className="lh-display" style={{ fontSize: '1.2rem', fontWeight: 700 }}>
          Score : {duelScore}/4 (objectif {minWinDuel}/4) — Clique sur ↻ Rejouer !
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 12, width: '100%', maxWidth: 620 }}>
        <div className="lh-card-tonal" style={{ padding: 18, textAlign: 'center' }}>
          <div style={{ fontSize: '2.1rem' }}>{refEv.e}</div>
          <div className="lh-display" style={{ fontWeight: 700, fontSize: '1.08rem', marginTop: 6 }}>
            {refEv.t}
          </div>
          <div className="lh-pill lh-pill-primary" style={{ marginTop: 10 }}>
            📅 {fmtYear(refEv.y)}
          </div>
        </div>

        <div className="lh-card-tonal" style={{ padding: 18, textAlign: 'center', borderColor: 'var(--ds-color-primary)' }}>
          <div style={{ fontSize: '2.1rem' }}>{targetEv.e}</div>
          <div className="lh-display" style={{ fontWeight: 700, fontSize: '1.08rem', marginTop: 6 }}>
            {targetEv.t}
          </div>
          <div className="lh-pill lh-pill-xp" style={{ marginTop: 10 }}>
            {duelChoice ? `📅 ${fmtYear(targetEv.y)}` : '❓ Avant ou Après ?'}
          </div>
        </div>
      </div>

      {duelChoice === null ? (
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          <button type="button" className="lh-btn lh-btn-primary" onClick={() => handleDuel('before')}>
            ⬅️ AVANT {fmtYear(refEv.y)}
          </button>
          <button type="button" className="lh-btn lh-btn-secondary" onClick={() => handleDuel('after')}>
            APRÈS {fmtYear(refEv.y)} ➡️
          </button>
        </div>
      ) : (
        <div className="lh-card-tonal" style={{ padding: '12px 18px', maxWidth: 560, textAlign: 'center' }}>
          <div style={{ fontWeight: 700, marginBottom: 4 }}>
            Écart : {gapYears} an(s) — {targetEv.d}
          </div>
          {!duelFinished && (
            <button type="button" className="lh-btn lh-btn-sm lh-btn-primary" onClick={nextDuel} style={{ marginTop: 8 }}>
              {duelIdx + 1 < duels.length ? 'Duel suivant →' : 'Terminer'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
