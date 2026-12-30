import type { SfxEngine } from '@/utils/sfx';

export interface GameComponentProps {
  level: number;
  totalLevels: number;
  onWin: (stars: number, message?: string) => void;
  sfx: SfxEngine;
  toast: (msg: string) => void;
  setHud: (items: string[]) => void;
}
