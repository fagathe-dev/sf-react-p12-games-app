export interface SfxEngine {
  tone: (freq?: number, dur?: number, type?: OscillatorType, vol?: number) => void;
  click: () => void;
  ok: () => void;
  err: () => void;
  win: () => void;
  simon: (index: number) => void;
}

const SIMON_FREQS = [261.63, 329.63, 392.0, 523.25, 587.33, 659.25];

/**
 * Synthétiseur doux Web Audio API (zéro fichier audio externe).
 */
export function createSfx(enabledRef: { current: boolean }): SfxEngine {
  let ctx: AudioContext | null = null;

  const ensure = (): AudioContext | null => {
    if (!enabledRef.current) return null;
    try {
      if (!ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) ctx = new AudioCtx();
      }
      if (ctx && ctx.state === 'suspended') {
        void ctx.resume();
      }
    } catch {
      return null;
    }
    return ctx;
  };

  const tone = (freq = 520, dur = 0.11, type: OscillatorType = 'sine', vol = 0.1): void => {
    const c = ensure();
    if (!c) return;
    try {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, c.currentTime);
      gain.gain.setValueAtTime(vol, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start();
      osc.stop(c.currentTime + dur);
    } catch {
      // Ignore Web Audio errors on restricted autoplay contexts
    }
  };

  return {
    tone,
    click: () => tone(560, 0.06, 'triangle', 0.06),
    ok: () => {
      tone(523.25, 0.1, 'sine', 0.1);
      window.setTimeout(() => tone(659.25, 0.13, 'sine', 0.1), 75);
    },
    err: () => tone(210, 0.16, 'sawtooth', 0.07),
    win: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        window.setTimeout(() => tone(f, 0.18, 'sine', 0.11), i * 90);
      });
    },
    simon: (index: number) => {
      const freq = SIMON_FREQS[index % SIMON_FREQS.length];
      tone(freq, 0.24, 'triangle', 0.13);
    },
  };
}
