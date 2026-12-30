import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GAME_BY_SLUG, GAMES_CATALOG } from '@/data/gamesCatalog';
import { GAME_REGISTRY } from '@/games/registry';
import { useAuth } from '@/auth/useAuth';
import { AuthModal } from '@/auth/AuthModal';
import { useProgression } from '@/progression/useProgression';
import { HubView } from '@/hub/HubView';
import { GameShell, type WinBannerData } from '@/shared/GameShell';
import { ConfettiBurst } from '@/shared/ConfettiBurst';
import {
  FullscreenEnterIcon,
  FullscreenExitIcon,
  GamepadIcon,
  MoonIcon,
  SoundOffIcon,
  SoundOnIcon,
  SunIcon,
  UserIcon,
} from '@/shared/Icons';
import { createSfx } from '@/utils/sfx';

interface WebkitDocument extends Document {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
}

interface WebkitHTMLElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const attr = document.documentElement.getAttribute('data-ui-theme');
    return attr === 'dark' ? 'dark' : 'light';
  });
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => {
    const doc = document as WebkitDocument;
    return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
  });
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  const sfx = useMemo(() => createSfx(soundRef), []);

  const auth = useAuth();
  const { state: progression, totals, recordWin, toggleFavorite } = useProgression(auth.token);

  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [runKey, setRunKey] = useState<number>(0);
  const [hudItems, setHudItems] = useState<string[]>([]);
  const [winBanner, setWinBanner] = useState<WinBannerData | null>(null);
  const [confetti, setConfetti] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [showAuthModal, setShowAuthModal] = useState(false);

  const levelStartRef = useRef<number>(Date.now());
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-ui-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('ludohub_theme', theme);
    } catch {
      // Ignore storage error
    }
  }, [theme]);

  useEffect(() => {
    const syncFullscreen = () => {
      const doc = document as WebkitDocument;
      setIsFullscreen(Boolean(doc.fullscreenElement || doc.webkitFullscreenElement));
    };
    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('webkitfullscreenchange', syncFullscreen);
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      document.removeEventListener('webkitfullscreenchange', syncFullscreen);
    };
  }, []);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2600);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    sfx.click();
    const doc = document as WebkitDocument;
    const rootEl = document.documentElement as WebkitHTMLElement;
    try {
      if (doc.fullscreenElement || doc.webkitFullscreenElement) {
        if (doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      } else if (rootEl.requestFullscreen) {
        await rootEl.requestFullscreen();
      } else if (rootEl.webkitRequestFullscreen) {
        await rootEl.webkitRequestFullscreen();
      } else {
        toast('Le mode plein écran n’est pas pris en charge sur ce navigateur.');
      }
    } catch {
      toast('Impossible d’activer le mode plein écran.');
    }
  }, [sfx, toast]);

  const openGame = useCallback(
    (slug: string, requestedLevel?: number) => {
      const meta = GAME_BY_SLUG[slug];
      if (!meta) return;
      const gp = progression.games[slug] ?? { maxUnlockedLevel: 1, stars: {} };
      const targetLvl = requestedLevel
        ? Math.max(1, Math.min(gp.maxUnlockedLevel, requestedLevel))
        : gp.maxUnlockedLevel;
      sfx.click();
      setActiveSlug(slug);
      setCurrentLevel(targetLvl);
      setWinBanner(null);
      setHudItems([]);
      setRunKey((k) => k + 1);
      levelStartRef.current = Date.now();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [progression.games, sfx]
  );

  const handleSelectLevel = useCallback(
    (lvl: number) => {
      if (!activeSlug) return;
      const gp = progression.games[activeSlug] ?? { maxUnlockedLevel: 1, stars: {} };
      if (lvl < 1 || lvl > gp.maxUnlockedLevel) {
        sfx.err();
        toast('Termine d’abord le niveau précédent pour débloquer celui-ci.');
        return;
      }
      sfx.click();
      setCurrentLevel(lvl);
      setWinBanner(null);
      setHudItems([]);
      setRunKey((k) => k + 1);
      levelStartRef.current = Date.now();
    },
    [activeSlug, progression.games, sfx, toast]
  );

  const handleReplay = useCallback(() => {
    sfx.click();
    setWinBanner(null);
    setHudItems([]);
    setRunKey((k) => k + 1);
    levelStartRef.current = Date.now();
  }, [sfx]);

  const handleWin = useCallback(
    (stars: number, message?: string) => {
      if (!activeSlug) return;
      const durationMs = Math.max(500, Date.now() - levelStartRef.current);
      const { xpEarned } = recordWin(activeSlug, currentLevel, stars, durationMs);
      sfx.win();
      setWinBanner({ stars, xpEarned, message });
      setConfetti(true);
      window.setTimeout(() => setConfetti(false), 2200);
    },
    [activeSlug, currentLevel, recordWin, sfx]
  );

  const activeGame = activeSlug ? GAME_BY_SLUG[activeSlug] : null;
  const ActiveComponent = activeSlug ? GAME_REGISTRY[activeSlug] : null;
  const activeProgress = activeSlug
    ? progression.games[activeSlug] ?? { maxUnlockedLevel: 1, stars: {} }
    : null;

  return (
    <div className="lh-root">
      <ConfettiBurst active={confetti} />

      {/* Topbar fixe translucide M3 Expressive */}
      <header className="lh-topbar">
        <div className="lh-topbar-inner">
          <button
            type="button"
            className="lh-brand"
            onClick={() => {
              sfx.click();
              setActiveSlug(null);
              setWinBanner(null);
            }}
          >
            <span className="lh-brand-icon">
              <GamepadIcon size={22} />
            </span>
            <span>
              <span className="lh-display" style={{ display: 'block', fontWeight: 700, fontSize: '1.12rem', lineHeight: 1.05 }}>
                LudoHub
              </span>
              <span className="lh-brand-subtitle" style={{ fontSize: '0.72rem', color: 'var(--ds-color-on-surface-variant)', fontWeight: 700 }}>
                {GAMES_CATALOG.length} Mini-Jeux
              </span>
            </span>
          </button>

          {!activeSlug && (
            <input
              type="search"
              className="lh-search lh-topbar-search"
              placeholder="Rechercher un jeu (Sudoku, Motus, Quiz, Drapeaux…)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Rechercher un mini-jeu"
            />
          )}

          <div className="lh-topbar-actions">
            <span className="lh-pill lh-pill-xp" title="Expérience cumulée">
              ⚡ {progression.xp} XP
            </span>

            <button
              type="button"
              className="lh-btn lh-btn-sm lh-btn-icon"
              onClick={() => setSoundEnabled((s) => !s)}
              aria-label={soundEnabled ? 'Couper le son' : 'Activer le son'}
              title={soundEnabled ? 'Son activé' : 'Son coupé'}
            >
              {soundEnabled ? <SoundOnIcon size={18} /> : <SoundOffIcon size={18} />}
            </button>

            <button
              type="button"
              className={`lh-btn lh-btn-sm lh-btn-icon ${isFullscreen ? 'lh-btn-tonal' : ''}`}
              onClick={() => void toggleFullscreen()}
              aria-label={isFullscreen ? 'Quitter le mode plein écran' : 'Passer en plein écran'}
              aria-pressed={isFullscreen}
              title={isFullscreen ? 'Quitter le plein écran' : 'Plein écran'}
            >
              {isFullscreen ? <FullscreenExitIcon size={18} /> : <FullscreenEnterIcon size={18} />}
            </button>

            <button
              type="button"
              className="lh-btn lh-btn-sm lh-btn-icon"
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
              aria-label={theme === 'light' ? 'Passer en thème sombre' : 'Passer en thème clair'}
              title={theme === 'light' ? 'Thème sombre' : 'Thème clair'}
            >
              {theme === 'light' ? <MoonIcon size={18} /> : <SunIcon size={18} />}
            </button>

            <button
              type="button"
              className={`lh-btn lh-btn-sm lh-user-btn ${auth.isAuthenticated ? 'lh-btn-tonal' : ''}`}
              onClick={() => setShowAuthModal(true)}
              aria-label={auth.user ? `Compte ${auth.user.username}` : 'Compte invité'}
            >
              <UserIcon size={16} />
              <span className="lh-user-label">{auth.user ? auth.user.username : 'Invité'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="lh-main">
        {activeGame && ActiveComponent && activeProgress ? (
          <GameShell
            game={activeGame}
            currentLevel={currentLevel}
            maxUnlockedLevel={activeProgress.maxUnlockedLevel}
            starsMap={activeProgress.stars}
            hudItems={hudItems}
            winBanner={winBanner}
            onBackToHub={() => {
              sfx.click();
              setActiveSlug(null);
              setWinBanner(null);
            }}
            onSelectLevel={handleSelectLevel}
            onReplay={handleReplay}
          >
            <ActiveComponent
              key={`${activeGame.slug}-${currentLevel}-${runKey}`}
              level={currentLevel}
              totalLevels={activeGame.totalLevels}
              onWin={handleWin}
              sfx={sfx}
              toast={toast}
              setHud={setHudItems}
            />
          </GameShell>
        ) : (
          <HubView
            progression={progression}
            totals={totals}
            search={search}
            onSelectGame={openGame}
            onToggleFavorite={toggleFavorite}
          />
        )}
      </main>

      {toastMsg && (
        <div className="lh-toast" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}

      {showAuthModal && (
        <AuthModal
          user={auth.user}
          loading={auth.loading}
          error={auth.error}
          onClose={() => setShowAuthModal(false)}
          onLogin={auth.login}
          onRegister={auth.requestRegisterOtp}
          onVerifyOtp={auth.verifyOtp}
          onLogout={auth.logout}
        />
      )}
    </div>
  );
}
