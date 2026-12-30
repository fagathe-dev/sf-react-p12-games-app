import { useCallback, useEffect, useMemo, useState } from 'react';
import { GAMES_CATALOG, GAME_BY_SLUG } from '@/data/gamesCatalog';
import { apiRequest } from '@/utils/apiClient';

export interface GameProgressState {
  maxUnlockedLevel: number;
  stars: Record<number, number>;
  bestTimeMs?: Record<number, number>;
}

export interface PlayerProgressionState {
  xp: number;
  streak: number;
  lastPlayedDate: string | null;
  favorites: string[];
  dailyCompletedDates: string[];
  games: Record<string, GameProgressState>;
}

const STORAGE_KEY = 'ludohub_progression_v2';

function todayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function defaultState(): PlayerProgressionState {
  const games: Record<string, GameProgressState> = {};
  for (const g of GAMES_CATALOG) {
    games[g.slug] = { maxUnlockedLevel: 1, stars: {} };
  }
  return {
    xp: 0,
    streak: 0,
    lastPlayedDate: null,
    favorites: [],
    dailyCompletedDates: [],
    games,
  };
}

function loadLocalProgression(): PlayerProgressionState {
  const base = defaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<PlayerProgressionState>;
    const mergedGames = { ...base.games };
    if (parsed.games) {
      for (const g of GAMES_CATALOG) {
        const saved = parsed.games[g.slug];
        if (saved) {
          mergedGames[g.slug] = {
            maxUnlockedLevel: Math.max(1, Math.min(g.totalLevels, Number(saved.maxUnlockedLevel) || 1)),
            stars: saved.stars ?? {},
            bestTimeMs: saved.bestTimeMs ?? {},
          };
        }
      }
    }
    return {
      xp: Number(parsed.xp) || 0,
      streak: Number(parsed.streak) || 0,
      lastPlayedDate: parsed.lastPlayedDate ?? null,
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      dailyCompletedDates: Array.isArray(parsed.dailyCompletedDates) ? parsed.dailyCompletedDates : [],
      games: mergedGames,
    };
  } catch {
    return base;
  }
}

export function getDailyChallengeInfo() {
  const key = todayKey();
  let hash = 2166136261;
  for (let i = 0; i < key.length; i++) {
    hash ^= key.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const idx = Math.abs(hash) % GAMES_CATALOG.length;
  const game = GAMES_CATALOG[idx];
  const level = 1 + (Math.abs(hash >> 4) % Math.min(15, game.totalLevels));
  return { date: key, game, level, bonusXp: 60 };
}

export function useProgression(authToken: string | null) {
  const [state, setState] = useState<PlayerProgressionState>(() => loadLocalProgression());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Synchronisation depuis l'API Symfony dès que le joueur est authentifié
  useEffect(() => {
    if (!authToken) return;
    let cancelled = false;
    void (async () => {
      const res = await apiRequest<{
        xp: number;
        currentStreak: number;
        favoriteGameSlugs: string[];
        progress: Record<string, { maxUnlockedLevel: number; stars: Record<number, number> }>;
      }>('/profile/stats', { token: authToken });
      if (!res.ok || !res.data || cancelled) return;
      const remote = res.data;
      setState((prev) => {
        const mergedGames = { ...prev.games };
        for (const [slug, rp] of Object.entries(remote.progress ?? {})) {
          const local = mergedGames[slug] ?? { maxUnlockedLevel: 1, stars: {} };
          const mergedStars: Record<number, number> = { ...local.stars };
          for (const [lvlStr, st] of Object.entries(rp.stars ?? {})) {
            const lvl = Number(lvlStr);
            mergedStars[lvl] = Math.max(mergedStars[lvl] ?? 0, st);
          }
          mergedGames[slug] = {
            maxUnlockedLevel: Math.max(local.maxUnlockedLevel, rp.maxUnlockedLevel || 1),
            stars: mergedStars,
          };
        }
        return {
          ...prev,
          xp: Math.max(prev.xp, remote.xp || 0),
          streak: Math.max(prev.streak, remote.currentStreak || 0),
          favorites: remote.favoriteGameSlugs?.length ? remote.favoriteGameSlugs : prev.favorites,
          games: mergedGames,
        };
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [authToken]);

  const recordWin = useCallback(
    (slug: string, level: number, starsEarned: number, durationMs = 0) => {
      const meta = GAME_BY_SLUG[slug];
      if (!meta) return { xpEarned: 0, unlockedNext: false };

      const clampedStars = Math.max(1, Math.min(3, Math.round(starsEarned)));
      const today = todayKey();
      const daily = getDailyChallengeInfo();
      let xpEarned = clampedStars * 15;
      let unlockedNext = false;

      setState((prev) => {
        const current = prev.games[slug] ?? { maxUnlockedLevel: 1, stars: {} };
        // Invariant strict : impossible d'enregistrer un niveau > maxUnlockedLevel
        if (level > current.maxUnlockedLevel) {
          return prev;
        }
        const prevStars = current.stars[level] ?? 0;
        const nextMax = Math.min(meta.totalLevels, Math.max(current.maxUnlockedLevel, level + 1));
        unlockedNext = nextMax > current.maxUnlockedLevel;

        const isFirstCompletion = prevStars === 0;
        if (!isFirstCompletion) {
          xpEarned = Math.max(5, (clampedStars - prevStars) * 15);
        }

        const isDailyHit = daily.game.slug === slug && !prev.dailyCompletedDates.includes(today);
        if (isDailyHit) {
          xpEarned += daily.bonusXp;
        }

        const newStreak =
          prev.lastPlayedDate === today ? Math.max(1, prev.streak) : prev.streak + 1;

        return {
          ...prev,
          xp: prev.xp + xpEarned,
          streak: newStreak,
          lastPlayedDate: today,
          dailyCompletedDates: isDailyHit
            ? [...prev.dailyCompletedDates, today]
            : prev.dailyCompletedDates,
          games: {
            ...prev.games,
            [slug]: {
              maxUnlockedLevel: nextMax,
              stars: {
                ...current.stars,
                [level]: Math.max(prevStars, clampedStars),
              },
              bestTimeMs: {
                ...(current.bestTimeMs ?? {}),
                [level]:
                  durationMs > 0
                    ? Math.min(current.bestTimeMs?.[level] ?? Infinity, durationMs)
                    : (current.bestTimeMs?.[level] ?? 0),
              },
            },
          },
        };
      });

      if (authToken) {
        void apiRequest(`/games/${slug}/levels/${level}/complete`, {
          method: 'POST',
          token: authToken,
          body: { stars: clampedStars, timeMs: durationMs },
        });
      }

      return { xpEarned, unlockedNext };
    },
    [authToken]
  );

  const toggleFavorite = useCallback((slug: string) => {
    setState((prev) => {
      const exists = prev.favorites.includes(slug);
      return {
        ...prev,
        favorites: exists ? prev.favorites.filter((s) => s !== slug) : [...prev.favorites, slug],
      };
    });
  }, []);

  const totals = useMemo(() => {
    let totalStars = 0;
    let totalCompleted = 0;
    let maxPossibleLevels = 0;
    for (const g of GAMES_CATALOG) {
      maxPossibleLevels += g.totalLevels;
      const gp = state.games[g.slug];
      if (!gp) continue;
      for (const st of Object.values(gp.stars)) {
        if (st > 0) {
          totalCompleted += 1;
          totalStars += st;
        }
      }
    }
    return { totalStars, totalCompleted, maxPossibleLevels };
  }, [state.games]);

  return {
    state,
    totals,
    recordWin,
    toggleFavorite,
  };
}
