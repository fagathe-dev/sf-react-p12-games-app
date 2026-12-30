import { useEffect, useMemo, useState } from 'react';
import { buildDoubleRailCross } from '@/data/wordsBank';
import type { GameComponentProps } from '@/games/types';

export function MotsCasesGame({ level, onWin, sfx, toast, setHud }: GameComponentProps) {
  const puzzle = useMemo(() => {
    const gridH = level <= 25 ? 5 : 6;
    const rails = level <= 45 ? 2 : 3;
    const layout = buildDoubleRailCross(level * 131 + 7, rails, gridH, 4);
    const slots = layout.slots ?? [];
    const grid = layout.rows.map((r) => r.split(''));
    const words = slots.map((s) => s.word);
    return { grid, slots, words };
  }, [level]);

  const [placed, setPlaced] = useState<Record<number, string>>({});
  const [selectedWord, setSelectedWord] = useState<string | null>(() => puzzle.words[0] ?? null);
  const [errors, setErrors] = useState(0);
  const [won, setWon] = useState(false);

  const usedWords = useMemo(() => new Set(Object.values(placed)), [placed]);

  const cellLetters = useMemo(() => {
    const map: Record<string, string> = {};
    puzzle.slots.forEach((slot, idx) => {
      const w = placed[idx];
      if (!w) return;
      for (let i = 0; i < w.length; i++) {
        const r = slot.dir === 'V' ? slot.r + i : slot.r;
        const c = slot.dir === 'H' ? slot.c + i : slot.c;
        map[`${r},${c}`] = w[i];
      }
    });
    return map;
  }, [placed, puzzle.slots]);

  useEffect(() => {
    setHud([`Placés ${Object.keys(placed).length}/${puzzle.slots.length}`, `Erreurs : ${errors}`]);
  }, [placed, puzzle.slots.length, errors, setHud]);

  const tryPlaceAtSlot = (slotIdx: number) => {
    if (won) return;
    if (placed[slotIdx]) {
      // Retire le mot déjà posé
      sfx.click();
      setPlaced((prev) => {
        const next = { ...prev };
        delete next[slotIdx];
        return next;
      });
      return;
    }
    if (!selectedWord) {
      toast('Choisis d’abord un mot dans la banque.');
      return;
    }
    const slot = puzzle.slots[slotIdx];
    if (selectedWord.length !== slot.word.length) {
      sfx.err();
      setErrors((e) => e + 1);
      toast(`Longueur incompatible : cet emplacement attend ${slot.word.length} lettres.`);
      return;
    }
    // Vérification stricte des croisements
    for (let i = 0; i < selectedWord.length; i++) {
      const r = slot.dir === 'V' ? slot.r + i : slot.r;
      const c = slot.dir === 'H' ? slot.c + i : slot.c;
      const existing = cellLetters[`${r},${c}`];
      if (existing && existing !== selectedWord[i]) {
        sfx.err();
        setErrors((e) => e + 1);
        toast(`Croisement incompatible : la case contient déjà « ${existing} ».`);
        return;
      }
    }
    if (selectedWord !== slot.word) {
      sfx.err();
      setErrors((e) => e + 1);
      toast('Ce mot ne convient pas à cet emplacement.');
      return;
    }

    sfx.ok();
    const nextPlaced = { ...placed, [slotIdx]: selectedWord };
    setPlaced(nextPlaced);
    const remaining = puzzle.words.find((w) => w !== selectedWord && !Object.values(nextPlaced).includes(w));
    setSelectedWord(remaining ?? null);

    if (Object.keys(nextPlaced).length === puzzle.slots.length) {
      setWon(true);
      const stars = errors === 0 ? 3 : errors <= 2 ? 2 : 1;
      onWin(stars, 'Tous les mots sont parfaitement casés !');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center' }}>
      {/* Banque de mots */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {puzzle.words.map((w) => {
          const used = usedWords.has(w);
          const sel = selectedWord === w;
          return (
            <button
              key={w}
              type="button"
              className={`lh-btn lh-btn-sm ${sel ? 'lh-btn-primary' : used ? 'lh-btn-success' : ''}`}
              disabled={used || won}
              onClick={() => {
                sfx.click();
                setSelectedWord(w);
              }}
            >
              {w} ({w.length})
            </button>
          );
        })}
      </div>

      {/* Grille fluide */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${puzzle.grid[0].length}, minmax(0, 1fr))`,
          gap: 'clamp(3px, 1vw, 5px)',
          padding: 'clamp(8px, 2.4vw, 12px)',
          borderRadius: 20,
          background: 'var(--ds-surface-container)',
          border: '1px solid var(--ds-outline-variant)',
          width: '100%',
          maxWidth: puzzle.grid[0].length * 52,
        }}
      >
        {puzzle.grid.map((row, r) =>
          row.map((cell, c) => {
            if (cell === '#' || cell === '.') {
              return (
                <div
                  key={`${r}-${c}`}
                  style={{
                    width: '100%',
                    aspectRatio: '1',
                    borderRadius: 'clamp(7px, 1.8vw, 10px)',
                    background: 'var(--ds-surface-container-highest)',
                    opacity: 0.4,
                  }}
                />
              );
            }
            const letter = cellLetters[`${r},${c}`] ?? '';
            const matchingSlotIdx = puzzle.slots.findIndex((s) => {
              for (let i = 0; i < s.word.length; i++) {
                const rr = s.dir === 'V' ? s.r + i : s.r;
                const cc = s.dir === 'H' ? s.c + i : s.c;
                if (rr === r && cc === c && !placed[puzzle.slots.indexOf(s)]) return true;
              }
              return false;
            });
            return (
              <button
                key={`${r}-${c}`}
                type="button"
                onClick={() => matchingSlotIdx >= 0 && tryPlaceAtSlot(matchingSlotIdx)}
                style={{
                  width: '100%',
                  aspectRatio: '1',
                  padding: 0,
                  borderRadius: 'clamp(7px, 1.8vw, 11px)',
                  border: `2px solid ${letter ? 'var(--ds-color-success)' : 'var(--ds-outline)'}`,
                  background: letter ? 'var(--ds-color-success-container)' : 'var(--ds-surface-container-low)',
                  color: 'var(--ds-color-on-surface)',
                  fontFamily: 'var(--ds-font-display)',
                  fontWeight: 700,
                  fontSize: 'clamp(0.9rem, 3.3vw, 1.1rem)',
                  cursor: 'pointer',
                  touchAction: 'manipulation',
                }}
              >
                {letter}
              </button>
            );
          })
        )}
      </div>

      {/* Emplacements directs */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {puzzle.slots.map((s, idx) => (
          <button
            key={idx}
            type="button"
            className={`lh-btn lh-btn-sm ${placed[idx] ? 'lh-btn-success' : 'lh-btn-tonal'}`}
            onClick={() => tryPlaceAtSlot(idx)}
          >
            {s.dir === 'H' ? '↔ Horizontal' : '↕ Vertical'} ({s.word.length} lettres)
            {placed[idx] ? ` : ${placed[idx]}` : ''}
          </button>
        ))}
      </div>
    </div>
  );
}
