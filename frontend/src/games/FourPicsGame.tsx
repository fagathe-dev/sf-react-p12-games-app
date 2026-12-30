import { useEffect, useMemo, useState } from 'react';
import { FOUR_PICS_LEVELS } from '@/data/cultureLogicBank';
import { mulberry32, seededShuffle } from '@/utils/prng';
import { norm } from '@/utils/text';
import type { GameComponentProps } from '@/games/types';

/**
 * 4 images 1 mot (JEU INDÉPENDANT) — 80 niveaux, 4 vignettes illustrées, 12 tuiles dorées.
 */
export function FourPicsGame({ level, onWin, sfx, toast, setHud }: GameComponentProps) {
  const puzzle = useMemo(() => {
    const raw = FOUR_PICS_LEVELS[(level - 1) % FOUR_PICS_LEVELS.length];
    const word = norm(raw.word);
    const rng = mulberry32(level * 3037 + 13);
    // Aux niveaux élevés, les lettres leurres utilisent les lettres fréquentes du français
    const alphabet = level <= 90 ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : 'EAISNRTLOUCMDPBVHFG';
    const bank = word.split('');
    while (bank.length < 12) {
      bank.push(alphabet[Math.floor(rng() * alphabet.length)]);
    }
    return {
      word,
      tiles: raw.tiles,
      letters: seededShuffle(bank, rng),
    };
  }, [level]);

  const [picked, setPicked] = useState<number[]>([]);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [errors, setErrors] = useState(0);
  const [won, setWon] = useState(false);

  useEffect(() => {
    setHud([`${puzzle.word.length} lettres`, `Indices : ${hintsUsed}`]);
  }, [puzzle.word.length, hintsUsed, setHud]);

  const pickLetter = (idx: number) => {
    if (won || picked.includes(idx) || picked.length >= puzzle.word.length) return;
    sfx.click();
    const next = [...picked, idx];
    setPicked(next);
    if (next.length === puzzle.word.length) {
      const attempt = next.map((i) => puzzle.letters[i]).join('');
      if (attempt === puzzle.word) {
        setWon(true);
        const stars = hintsUsed === 0 && errors === 0 ? 3 : hintsUsed <= 1 ? 2 : 1;
        onWin(stars, `Mot « ${puzzle.word} » trouvé !`);
      } else {
        sfx.err();
        setErrors((e) => e + 1);
        toast('Ce n’est pas le bon mot !');
        window.setTimeout(() => setPicked([]), 450);
      }
    }
  };

  const handleHint = () => {
    if (won) return;
    const pos = picked.length;
    if (pos >= puzzle.word.length) return;
    const needed = puzzle.word[pos];
    const matchIdx = puzzle.letters.findIndex((ch, i) => ch === needed && !picked.includes(i));
    if (matchIdx >= 0) {
      setHintsUsed((h) => h + 1);
      pickLetter(matchIdx);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center' }}>
      {/* 4 vignettes illustrées */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 160px))',
          gap: 10,
          width: '100%',
          justifyContent: 'center',
        }}
      >
        {puzzle.tiles.map(([emoji, label, color], idx) => (
          <div
            key={idx}
            style={{
              borderRadius: 20,
              padding: '16px 12px',
              background: color,
              color: '#FFFFFF',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              minHeight: 112,
              boxShadow: 'var(--ds-shadow-soft)',
            }}
          >
            <span style={{ fontSize: '2.35rem', lineHeight: 1 }}>{emoji}</span>
            <span style={{ fontWeight: 700, fontSize: '0.84rem', textAlign: 'center' }}>{label}</span>
          </div>
        ))}
      </div>

      {/* Emplacements de réponse */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        {puzzle.word.split('').map((_, i) => {
          const tileIdx = picked[i];
          const ch = tileIdx !== undefined ? puzzle.letters[tileIdx] : '';
          return (
            <button
              key={i}
              type="button"
              onClick={() => {
                if (won || tileIdx === undefined) return;
                sfx.click();
                setPicked((prev) => prev.filter((_, pos) => pos !== i));
              }}
              style={{
                width: 'clamp(36px, 9.5vw, 48px)',
                height: 'clamp(42px, 10.5vw, 52px)',
                borderRadius: 12,
                border: `2px solid ${ch ? 'var(--ds-color-primary)' : 'var(--ds-outline)'}`,
                background: ch ? 'var(--ds-color-primary-container)' : 'var(--ds-surface-container)',
                color: 'var(--ds-color-on-surface)',
                fontFamily: 'var(--ds-font-display)',
                fontWeight: 700,
                fontSize: 'clamp(1.05rem, 3.6vw, 1.3rem)',
                cursor: ch && !won ? 'pointer' : 'default',
              }}
            >
              {ch}
            </button>
          );
        })}
      </div>

      {/* 12 tuiles dorées fluides */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(6, minmax(0, 48px))',
          gap: 'clamp(5px, 1.5vw, 8px)',
          width: '100%',
          justifyContent: 'center',
        }}
      >
        {puzzle.letters.map((ch, idx) => {
          const used = picked.includes(idx);
          return (
            <button
              key={idx}
              type="button"
              className="lh-tile-gold"
              disabled={used || won}
              onClick={() => pickLetter(idx)}
              style={{
                width: '100%',
                aspectRatio: '1',
                padding: 0,
                fontSize: 'clamp(1rem, 3.4vw, 1.2rem)',
                opacity: used ? 0.25 : 1,
                cursor: used ? 'default' : 'pointer',
              }}
            >
              {ch}
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: 10 }}>
        <button type="button" className="lh-btn lh-btn-sm lh-btn-warning" onClick={handleHint} disabled={won}>
          💡 Indice
        </button>
        <button
          type="button"
          className="lh-btn lh-btn-sm"
          onClick={() => {
            sfx.click();
            setPicked((prev) => prev.slice(0, -1));
          }}
          disabled={won || picked.length === 0}
        >
          ⌫ Effacer
        </button>
      </div>
    </div>
  );
}
