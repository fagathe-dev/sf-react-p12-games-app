import { useState, type ReactNode } from 'react';
import { getSudokuTier, getTier } from '@/utils/text';
import { HelpIcon, LockIcon, StarRow } from '@/shared/Icons';

export interface GameMeta {
  slug: string;
  name: string;
  category: 'mots' | 'culture' | 'logique' | 'duos' | 'memoire';
  icon: string;
  accent: string;
  totalLevels: number;
  tagline: string;
  rules: string;
}

export interface WinBannerData {
  stars: number;
  xpEarned: number;
  message?: string;
}

interface GameShellProps {
  game: GameMeta;
  currentLevel: number;
  maxUnlockedLevel: number;
  starsMap: Record<number, number>;
  hudItems: string[];
  winBanner: WinBannerData | null;
  onBackToHub: () => void;
  onSelectLevel: (level: number) => void;
  onReplay: () => void;
  children: ReactNode;
}

export function GameShell({
  game,
  currentLevel,
  maxUnlockedLevel,
  starsMap,
  hudItems,
  winBanner,
  onBackToHub,
  onSelectLevel,
  onReplay,
  children,
}: GameShellProps) {
  const [showRules, setShowRules] = useState(false);
  const [showMap, setShowMap] = useState(false);

  const tier = game.slug === 'sudoku' ? getSudokuTier(currentLevel) : getTier(currentLevel, game.totalLevels);
  const canPrev = currentLevel > 1;
  const canNext = currentLevel < game.totalLevels && currentLevel < maxUnlockedLevel;
  const isNextLocked = currentLevel < game.totalLevels && currentLevel >= maxUnlockedLevel;
  const tierPillClass =
    tier.tone === 'info'
      ? 'lh-pill lh-pill-info'
      : tier.tone === 'success'
        ? 'lh-pill lh-pill-success'
        : tier.tone === 'warning'
          ? 'lh-pill lh-pill-xp'
          : 'lh-pill lh-pill-error';

  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 14, minWidth: 0 }}>
      {/* En-tête de jeu */}
      <div className="lh-card lh-shell-header">
        <div className="lh-shell-title-group">
          <button type="button" className="lh-btn lh-btn-sm" onClick={onBackToHub}>
            ← Jeux
          </button>
          <span
            className="lh-game-icon"
            style={{
              width: 40,
              height: 40,
              fontSize: '1.25rem',
              background: `${game.accent}22`,
              border: `1.5px solid ${game.accent}55`,
            }}
            aria-hidden="true"
          >
            {game.icon}
          </span>
          <div style={{ minWidth: 0 }}>
            <div className="lh-display" style={{ fontWeight: 700, fontSize: '1.12rem', lineHeight: 1.15 }}>
              {game.name}
            </div>
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginTop: 4, flexWrap: 'wrap' }}>
              <span className={tierPillClass}>{tier.label}</span>
              <span className="lh-pill">
                Niv. {currentLevel}/{game.totalLevels}
              </span>
              {starsMap[currentLevel] ? <StarRow count={starsMap[currentLevel]} size={15} /> : null}
            </div>
          </div>
        </div>

        <div className="lh-shell-hud">
          {hudItems.map((item, idx) => (
            <span key={idx} className="lh-pill lh-pill-primary lh-pill-wrap">
              {item}
            </span>
          ))}
          <button
            type="button"
            className="lh-btn lh-btn-sm lh-btn-icon"
            onClick={() => setShowRules(true)}
            aria-label="Afficher les règles du jeu"
            title="Règles du jeu"
          >
            <HelpIcon size={18} />
          </button>
        </div>
      </div>

      {/* Barre de navigation des niveaux (1 ligne desktop / 2 lignes symétriques mobile) */}
      <div className="lh-card-tonal lh-level-nav">
        <button
          type="button"
          className="lh-btn lh-btn-sm lh-level-nav-prev"
          disabled={!canPrev}
          onClick={() => canPrev && onSelectLevel(currentLevel - 1)}
        >
          ← Préc.
        </button>

        <div className="lh-level-nav-center">
          <button type="button" className="lh-btn lh-btn-sm lh-btn-tonal" onClick={() => setShowMap(true)}>
            🗺️ Niveaux ({maxUnlockedLevel}/{game.totalLevels})
          </button>
          <button type="button" className="lh-btn lh-btn-sm" onClick={onReplay}>
            ↻ Rejouer
          </button>
        </div>

        <button
          type="button"
          className={`lh-btn lh-btn-sm lh-level-nav-next ${canNext ? 'lh-btn-primary' : ''}`}
          disabled={!canNext}
          onClick={() => canNext && onSelectLevel(currentLevel + 1)}
          title={
            isNextLocked
              ? `Terminez le niveau ${currentLevel} pour débloquer le niveau ${currentLevel + 1}`
              : undefined
          }
        >
          {isNextLocked ? (
            <>
              <LockIcon size={14} /> Suiv. →
            </>
          ) : (
            'Suiv. →'
          )}
        </button>
      </div>

      {/* Bandeau de victoire étoilé */}
      {winBanner && (
        <div
          className="lh-card"
          role="status"
          style={{
            padding: '14px 18px',
            background: 'var(--ds-color-success-container)',
            borderColor: 'var(--ds-color-success)',
            color: 'var(--ds-color-on-success-container)',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', minWidth: 0 }}>
            <StarRow count={winBanner.stars} size={24} />
            <div style={{ minWidth: 0 }}>
              <div className="lh-display" style={{ fontWeight: 700, fontSize: '1.08rem' }}>
                Niveau {currentLevel} réussi ! (+{winBanner.xpEarned} XP)
              </div>
              {winBanner.message && (
                <div style={{ fontSize: '0.88rem', opacity: 0.92, overflowWrap: 'anywhere' }}>
                  {winBanner.message}
                </div>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', flex: '1 1 auto', justifyContent: 'flex-end' }}>
            <button type="button" className="lh-btn lh-btn-sm" onClick={onReplay}>
              ↻ Améliorer
            </button>
            {currentLevel < game.totalLevels && (
              <button
                type="button"
                className="lh-btn lh-btn-sm lh-btn-success"
                onClick={() => onSelectLevel(currentLevel + 1)}
              >
                Niveau {currentLevel + 1} →
              </button>
            )}
          </div>
        </div>
      )}

      {/* Plateau du jeu */}
      <div className="lh-card lh-game-stage">{children}</div>

      {/* Modale Règles */}
      {showRules && (
        <div className="lh-modal-backdrop" onClick={() => setShowRules(false)}>
          <div className="lh-card lh-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <h2 className="lh-display" style={{ margin: 0, fontSize: '1.2rem' }}>
                {game.icon} Règles — {game.name}
              </h2>
              <button type="button" className="lh-btn lh-btn-sm" onClick={() => setShowRules(false)}>
                Fermer
              </button>
            </div>
            <p style={{ margin: 0, color: 'var(--ds-color-on-surface-variant)' }}>{game.rules}</p>
            <div className="lh-card-tonal" style={{ padding: 12, fontSize: '0.88rem' }}>
              <strong>Progression :</strong> Réussissez le niveau courant (≥ 1★) pour débloquer le niveau suivant.
              Vous pouvez rejouer librement tous les niveaux déjà débloqués (1 à {maxUnlockedLevel}) pour obtenir 3★.
            </div>
          </div>
        </div>
      )}

      {/* Modale Carte des niveaux */}
      {showMap && (
        <div className="lh-modal-backdrop" onClick={() => setShowMap(false)}>
          <div className="lh-card lh-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <h2 className="lh-display" style={{ margin: 0, fontSize: '1.16rem' }}>
                🗺️ Carte des niveaux — {game.name}
              </h2>
              <button type="button" className="lh-btn lh-btn-sm" onClick={() => setShowMap(false)}>
                Fermer
              </button>
            </div>
            {game.slug === 'sudoku' && (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <span className="lh-pill lh-pill-info">1–15 Débutant (15)</span>
                <span className="lh-pill lh-pill-success">16–75 Facile (60)</span>
                <span className="lh-pill lh-pill-xp">76–145 Moyen (70)</span>
                <span className="lh-pill lh-pill-error">146–195 Difficile (50)</span>
                <span className="lh-pill lh-pill-error">196–235 Très difficile (40)</span>
              </div>
            )}
            <div className="lh-level-grid">
              {Array.from({ length: game.totalLevels }, (_, i) => {
                const lvl = i + 1;
                const locked = lvl > maxUnlockedLevel;
                const stars = starsMap[lvl] ?? 0;
                const isCurrent = lvl === currentLevel;
                const cellClass = `lh-level-cell${
                  isCurrent ? ' is-active' : locked ? ' is-locked' : stars > 0 ? ' is-valid' : ''
                }`;
                return (
                  <button
                    key={lvl}
                    type="button"
                    className={cellClass}
                    disabled={locked}
                    onClick={() => {
                      if (!locked) {
                        onSelectLevel(lvl);
                        setShowMap(false);
                      }
                    }}
                    aria-label={locked ? `Niveau ${lvl} verrouillé` : `Niveau ${lvl}, ${stars} étoiles`}
                  >
                    <span>{lvl}</span>
                    {locked ? (
                      <LockIcon size={13} />
                    ) : stars > 0 ? (
                      <span style={{ fontSize: '0.7rem' }}>{'★'.repeat(stars)}</span>
                    ) : (
                      <span style={{ fontSize: '0.68rem', opacity: 0.7 }}>Jouer</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
