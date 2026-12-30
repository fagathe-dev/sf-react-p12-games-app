export function norm(s: string | null | undefined): string {
  return String(s ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
}

export interface DifficultyTier {
  label: 'Débutant' | 'Facile' | 'Moyen' | 'Difficile' | 'Très difficile' | 'Expert';
  tone: 'info' | 'success' | 'warning' | 'error';
}

export function getTier(level: number, totalLevels = 90): DifficultyTier {
  const ratio = level / Math.max(1, totalLevels);
  if (ratio <= 0.33) return { label: 'Facile', tone: 'success' };
  if (ratio <= 0.7) return { label: 'Moyen', tone: 'warning' };
  return { label: 'Expert', tone: 'error' };
}

/**
 * Répartition exacte des 235 niveaux de Sudoku :
 * - 1..15     (15) : Débutant
 * - 16..75    (60) : Facile
 * - 76..145   (70) : Moyen
 * - 146..195  (50) : Difficile
 * - 196..235  (40) : Très difficile
 */
export function getSudokuTier(level: number): DifficultyTier {
  if (level <= 15) return { label: 'Débutant', tone: 'info' };
  if (level <= 75) return { label: 'Facile', tone: 'success' };
  if (level <= 145) return { label: 'Moyen', tone: 'warning' };
  if (level <= 195) return { label: 'Difficile', tone: 'error' };
  return { label: 'Très difficile', tone: 'error' };
}

export function fmtYear(year: number): string {
  return year < 0 ? `${Math.abs(year)} av. J.-C.` : `${year}`;
}

export function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.round(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return min > 0 ? `${min}m ${String(sec).padStart(2, '0')}s` : `${sec}s`;
}
