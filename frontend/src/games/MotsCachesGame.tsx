import { useEffect, useMemo, useState } from 'react';
import { generateWordGrid, MOTS_CACHES_CATALOG } from '@/data/wordsBank';
import { mulberry32, seededShuffle } from '@/utils/prng';
import { norm } from '@/utils/text';
import { WordSearchBoard } from '@/shared/WordSearchBoard';
import type { GameComponentProps } from '@/games/types';

export function MotsCachesGame({ level, onWin, sfx, toast, setHud }: GameComponentProps) {
  const data = useMemo(() => {
    const spec = MOTS_CACHES_CATALOG[(level - 1) % MOTS_CACHES_CATALOG.length];
    const rng = mulberry32(level * 4127 + 19);
    const words = seededShuffle(spec.words, rng)
      .filter((w) => w.length <= spec.size)
      .slice(0, spec.wordCount);
    const board = generateWordGrid(spec.size, words, spec.dirs, rng, spec.mystery);
    return {
      theme: spec.theme,
      mystery: spec.mystery,
      mysterySet: new Set(board.mysteryCells),
      ...board,
    };
  }, [level]);

  const [found, setFound] = useState<Set<string>>(() => new Set());
  const [guess, setGuess] = useState('');
  const [hintKey, setHintKey] = useState<string | null>(null);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [won, setWon] = useState(false);

  const allWordsFound = found.size >= data.placements.length;

  useEffect(() => {
    setHud([
      `Thème : ${data.theme}`,
      `Grille ${data.size}×${data.size}`,
      `Mots ${found.size}/${data.placements.length}`,
    ]);
  }, [data.theme, data.size, found.size, data.placements.length, setHud]);

  const handleFound = (word: string) => {
    setFound((prev) => new Set(prev).add(word));
    setHintKey(null);
    toast(`Mot trouvé : ${word} !`);
  };

  const handleHint = () => {
    const remaining = data.placements.find((p) => !found.has(p.word));
    if (!remaining) return;
    sfx.click();
    setHintsUsed((h) => h + 1);
    setHintKey(remaining.cells[0]);
    toast(`Indice surligné pour le mot « ${remaining.word} »`);
  };

  const handleCheckMystery = () => {
    if (won) return;
    if (norm(guess.trim()) === norm(data.mystery)) {
      setWon(true);
      const stars = hintsUsed === 0 ? 3 : hintsUsed <= 1 ? 2 : 1;
      onWin(stars, `Mot mystère « ${data.mystery} » découvert !`);
    } else {
      sfx.err();
      toast('Ce n’est pas encore le bon mot mystère.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {data.placements.map((p) => {
          const isFound = found.has(p.word);
          return (
            <span
              key={p.word}
              className={`lh-pill ${isFound ? 'lh-pill-success' : ''}`}
              style={{ textDecoration: isFound ? 'line-through' : 'none' }}
            >
              {isFound ? '✓ ' : ''}
              {p.word}
            </span>
          );
        })}
      </div>

      <WordSearchBoard
        size={data.size}
        grid={data.grid}
        placements={data.placements}
        found={found}
        hintKey={hintKey}
        highlightedCells={allWordsFound ? data.mysterySet : undefined}
        onFound={handleFound}
        sfx={sfx}
      />

      {!allWordsFound ? (
        <button type="button" className="lh-btn lh-btn-sm lh-btn-warning" onClick={handleHint}>
          💡 Indice (1re lettre)
        </button>
      ) : (
        <div
          className="lh-card-tonal"
          style={{
            padding: 16,
            width: '100%',
            maxWidth: 480,
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            alignItems: 'center',
          }}
        >
          <div className="lh-display" style={{ fontWeight: 700, textAlign: 'center' }}>
            ✨ Lis les cases dorées dans l’ordre pour trouver le mot mystère ({data.mystery.length} lettres) :
          </div>
          <div style={{ display: 'flex', gap: 8, width: '100%', flexWrap: 'wrap' }}>
            <input
              type="text"
              className="lh-search"
              style={{ maxWidth: 'none', flex: '1 1 180px' }}
              value={guess}
              onChange={(e) => setGuess(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === 'Enter' && handleCheckMystery()}
              placeholder="Saisis le mot mystère..."
              disabled={won}
            />
            <button type="button" className="lh-btn lh-btn-primary" onClick={handleCheckMystery} disabled={won}>
              Valider
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
