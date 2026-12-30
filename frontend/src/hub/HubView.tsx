import { useMemo, useState } from 'react';
import { CATEGORIES, GAMES_CATALOG } from '@/data/gamesCatalog';
import { getDailyChallengeInfo, type PlayerProgressionState } from '@/progression/useProgression';
import { LudoMascot, StarRow } from '@/shared/Icons';

interface HubViewProps {
  progression: PlayerProgressionState;
  totals: { totalStars: number; totalCompleted: number; maxPossibleLevels: number };
  search: string;
  onSelectGame: (slug: string, level?: number) => void;
  onToggleFavorite: (slug: string) => void;
}

export function HubView({
  progression,
  totals,
  search,
  onSelectGame,
  onToggleFavorite,
}: HubViewProps) {
  const [category, setCategory] = useState<string>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const daily = useMemo(() => getDailyChallengeInfo(), []);
  const dailyDone = progression.dailyCompletedDates.includes(daily.date);

  const filteredGames = useMemo(() => {
    const q = search.trim().toLowerCase();
    return GAMES_CATALOG.filter((g) => {
      if (category !== 'all' && g.category !== category) return false;
      if (onlyFavorites && !progression.favorites.includes(g.slug)) return false;
      if (q && !`${g.name} ${g.tagline}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [category, onlyFavorites, progression.favorites, search]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, minWidth: 0 }}>
      {/* Bannière Hero M3 Expressive + inspiration Toybox (100 % responsive) */}
      <section className="lh-hero">
        <div className="lh-hero-lead">
          <div className="lh-mascot-wrap" style={{ flexShrink: 0, marginTop: 2 }}>
            <LudoMascot size={62} mood={totals.totalCompleted > 0 ? 'win' : 'happy'} />
          </div>
          <div className="lh-hero-copy">
            <div className="lh-pill lh-pill-primary lh-pill-wrap" style={{ marginBottom: 8 }}>
              ✨ {GAMES_CATALOG.length} Mini-Jeux · Progression étoilée &amp; Défis quotidiens
            </div>
            <h1 className="lh-display lh-hero-title">
              Prêt pour ta séance de jeux sur LudoHub ?
            </h1>
            <p className="lh-hero-desc">
              Sudoku (235 niveaux), Mots, Quiz aléatoire (&gt; 500 questions), Drapeaux &amp; Capitales, Logique, Maths, Stratégie et Mémoire.
            </p>
          </div>
        </div>

        <div className="lh-hero-stats">
          <div className="lh-hero-stat">
            <div className="lh-display lh-hero-stat-val">⭐ {totals.totalStars}</div>
            <div className="lh-hero-stat-label">Étoiles</div>
          </div>
          <div className="lh-hero-stat">
            <div className="lh-display lh-hero-stat-val">🏆 {totals.totalCompleted}</div>
            <div className="lh-hero-stat-label">Niveaux réussis</div>
          </div>
          <div className="lh-hero-stat">
            <div className="lh-display lh-hero-stat-val">🔥 {progression.streak}j</div>
            <div className="lh-hero-stat-label">Série</div>
          </div>
        </div>
      </section>

      {/* Défi du jour */}
      <section className="lh-card lh-daily-card">
        <div className="lh-daily-info">
          <div
            className="lh-game-icon"
            style={{
              background: `${daily.game.accent}22`,
              border: `1.5px solid ${daily.game.accent}55`,
            }}
          >
            {daily.game.icon}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              <span className="lh-pill lh-pill-xp lh-pill-wrap">📅 Défi du jour (+{daily.bonusXp} XP)</span>
              {dailyDone && <span className="lh-pill lh-pill-success">✅ Terminé aujourd’hui</span>}
            </div>
            <div
              className="lh-display"
              style={{
                fontWeight: 700,
                fontSize: 'clamp(0.96rem, 2.8vw, 1.08rem)',
                marginTop: 4,
                overflowWrap: 'anywhere',
              }}
            >
              {daily.game.name} — Débloque ou rejoue pour décrocher le bonus quotidien !
            </div>
          </div>
        </div>

        <button
          type="button"
          className="lh-btn lh-btn-primary lh-daily-btn"
          onClick={() => onSelectGame(daily.game.slug)}
        >
          {dailyDone ? 'Rejouer le défi' : 'Lancer le défi →'}
        </button>
      </section>

      {/* Filtres catégories */}
      <div className="lh-chip-row" role="tablist" aria-label="Filtrer les mini-jeux par catégorie">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={category === cat.id}
            className={`lh-chip ${category === cat.id ? 'is-active' : ''}`}
            onClick={() => setCategory(cat.id)}
          >
            <span className="lh-chip-dot" style={{ background: category === cat.id ? '#FFFFFF' : cat.color }} />
            <span>
              {cat.icon} {cat.label}
            </span>
          </button>
        ))}
        <button
          type="button"
          className={`lh-chip ${onlyFavorites ? 'is-active' : ''}`}
          onClick={() => setOnlyFavorites((f) => !f)}
        >
          ❤️ Favoris ({progression.favorites.length})
        </button>
      </div>

      {/* Grille des 22 mini-jeux */}
      <div className="lh-grid-games">
        {filteredGames.map((game) => {
          const gp = progression.games[game.slug] ?? { maxUnlockedLevel: 1, stars: {} };
          const completed = Object.values(gp.stars).filter((s) => s > 0).length;
          const starsEarned = Object.values(gp.stars).reduce((acc, s) => acc + s, 0);
          const pct = Math.round((completed / game.totalLevels) * 100);
          const isFav = progression.favorites.includes(game.slug);

          return (
            <div
              key={game.slug}
              className="lh-game-card"
              onClick={() => onSelectGame(game.slug)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectGame(game.slug);
                }
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div
                  className="lh-game-icon"
                  style={{
                    background: `${game.accent}20`,
                    border: `1.5px solid ${game.accent}44`,
                  }}
                >
                  {game.icon}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="lh-pill" style={{ fontSize: '0.76rem' }}>
                    Niv. {gp.maxUnlockedLevel}/{game.totalLevels}
                  </span>
                  <button
                    type="button"
                    aria-label={isFav ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(game.slug);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '1.15rem',
                      padding: 4,
                    }}
                  >
                    {isFav ? '❤️' : '🤍'}
                  </button>
                </div>
              </div>

              <div style={{ minWidth: 0 }}>
                <div className="lh-display" style={{ fontWeight: 700, fontSize: '1.12rem' }}>
                  {game.name}
                </div>
                <p
                  style={{
                    margin: '4px 0 0',
                    fontSize: '0.86rem',
                    color: 'var(--ds-color-on-surface-variant)',
                    minHeight: 38,
                  }}
                >
                  {game.tagline}
                </p>
              </div>

              <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' }}>
                  <span style={{ fontWeight: 700 }}>
                    {completed}/{game.totalLevels} ({pct}%)
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700 }}>
                    <StarRow count={starsEarned > 0 ? Math.min(3, Math.ceil(starsEarned / Math.max(1, completed))) : 0} size={14} />
                    {starsEarned}
                  </span>
                </div>
                <div className="lh-progress">
                  <div
                    className="lh-progress-fill"
                    style={{ width: `${pct}%`, background: game.accent }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredGames.length === 0 && (
        <div className="lh-card-tonal" style={{ padding: 28, textAlign: 'center' }}>
          Aucun mini-jeu ne correspond à ta recherche.
        </div>
      )}
    </div>
  );
}
