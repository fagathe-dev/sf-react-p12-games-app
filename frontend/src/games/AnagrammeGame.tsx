import { useEffect, useMemo, useState } from 'react';
import { ANAGRAM_LEVELS, ARROW_ANAGRAM_POOL } from '@/data/wordsBank';
import { mulberry32, seededShuffle } from '@/utils/prng';
import { norm } from '@/utils/text';
import type { GameComponentProps } from '@/games/types';

export function AnagrammeGame({ level, onWin, sfx, toast, setHud }: GameComponentProps) {
  const [tab, setTab] = useState<'classic' | 'arrows'>('classic');

  // --- Mode Classique ---
  const classicData = useMemo(() => {
    const entry = ANAGRAM_LEVELS[(level - 1) % ANAGRAM_LEVELS.length];
    const word = norm(entry.w);
    const rng = mulberry32(level * 2029 + 17);
    let letters = seededShuffle(word.split(''), rng);
    if (letters.join('') === word) {
      letters = [...letters.slice(1), letters[0]];
    }
    return { word, hint: entry.hint, tiles: letters };
  }, [level]);

  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [hintRevealed, setHintRevealed] = useState(false); // RÈGLE IMPÉRATIVE : jamais affiché au chargement !
  const [classicErrors, setClassicErrors] = useState(0);
  const [classicWon, setClassicWon] = useState(false);

  // --- Mode Mots fléchés anagrammes (difficulté croissante selon le niveau) ---
  const arrowItems = useMemo(() => {
    const rng = mulberry32(level * 6131 + 3);
    const count = level <= 45 ? 4 : level <= 105 ? 5 : 6;
    const bandStart = level <= 45 ? 0 : level <= 105 ? 35 : 85;
    const bandEnd = level <= 45 ? 65 : level <= 105 ? 120 : ARROW_ANAGRAM_POOL.length;
    const slice = ARROW_ANAGRAM_POOL.slice(bandStart, bandEnd);
    const picked = seededShuffle(slice.length >= count ? slice : ARROW_ANAGRAM_POOL, rng).slice(0, count);
    return picked.map(([rawWord, clue]) => {
      const word = norm(rawWord);
      let scrambled = seededShuffle(word.split(''), rng).join('');
      if (scrambled === word) scrambled = word.slice(1) + word[0];
      return { word, clue, scrambled };
    });
  }, [level]);

  const [arrowInputs, setArrowInputs] = useState<string[]>(() => arrowItems.map(() => ''));
  const [arrowStatus, setArrowStatus] = useState<('idle' | 'ok' | 'err')[]>(() =>
    arrowItems.map(() => 'idle')
  );
  const [arrowCheckedOnce, setArrowCheckedOnce] = useState(false);

  const arrowCorrectCount = arrowStatus.filter((s) => s === 'ok').length;

  useEffect(() => {
    if (tab === 'classic') {
      setHud([`Mode Classique`, `${classicData.word.length} lettres`, hintRevealed ? 'Indice révélé' : 'Sans indice']);
    } else {
      setHud([`Mots fléchés`, `${arrowCorrectCount} / ${arrowItems.length} corrects`]);
    }
  }, [tab, classicData.word.length, hintRevealed, arrowCorrectCount, arrowItems.length, setHud]);

  const pickTile = (idx: number) => {
    if (classicWon || pickedIndices.includes(idx)) return;
    sfx.click();
    const next = [...pickedIndices, idx];
    setPickedIndices(next);
    if (next.length === classicData.word.length) {
      const attempt = next.map((i) => classicData.tiles[i]).join('');
      if (attempt === classicData.word) {
        setClassicWon(true);
        const stars = !hintRevealed && classicErrors === 0 ? 3 : classicErrors <= 1 ? 2 : 1;
        onWin(stars, `Anagramme « ${classicData.word} » résolu !`);
      } else {
        sfx.err();
        setClassicErrors((e) => e + 1);
        toast('Ce n’est pas le bon ordre, essaie encore !');
        window.setTimeout(() => setPickedIndices([]), 450);
      }
    }
  };

  const handleVerifyArrows = () => {
    setArrowCheckedOnce(true);
    const nextStatus = arrowItems.map((item, i) =>
      norm(arrowInputs[i].trim()) === item.word ? 'ok' : 'err'
    );
    setArrowStatus(nextStatus);
    const okCount = nextStatus.filter((s) => s === 'ok').length;
    if (okCount === arrowItems.length) {
      onWin(3, `Tous les ${arrowItems.length} mots fléchés sont corrects !`);
    } else {
      sfx.err();
      toast(`${okCount} / ${arrowItems.length} corrects. Corrige les champs en rouge !`);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center' }}>
      {/* Onglets */}
      <div className="lh-chip-row">
        <button
          type="button"
          className={`lh-chip ${tab === 'classic' ? 'is-active' : ''}`}
          onClick={() => {
            sfx.click();
            setTab('classic');
          }}
        >
          🔤 Classique
        </button>
        <button
          type="button"
          className={`lh-chip ${tab === 'arrows' ? 'is-active' : ''}`}
          onClick={() => {
            sfx.click();
            setTab('arrows');
          }}
        >
          🏹 Mots fléchés anagrammes
        </button>
      </div>

      {tab === 'classic' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center', width: '100%' }}>
          {/* Emplacements de réponse */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            {classicData.word.split('').map((_, i) => {
              const tileIdx = pickedIndices[i];
              const letter = tileIdx !== undefined ? classicData.tiles[tileIdx] : '';
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    if (classicWon || tileIdx === undefined) return;
                    sfx.click();
                    setPickedIndices((prev) => prev.filter((_, pos) => pos !== i));
                  }}
                  style={{
                    width: 'clamp(36px, 9.5vw, 50px)',
                    height: 'clamp(42px, 10.5vw, 54px)',
                    borderRadius: 12,
                    border: `2px solid ${letter ? 'var(--ds-color-primary)' : 'var(--ds-outline)'}`,
                    background: letter ? 'var(--ds-color-primary-container)' : 'var(--ds-surface-container)',
                    color: 'var(--ds-color-on-surface)',
                    fontFamily: 'var(--ds-font-display)',
                    fontWeight: 700,
                    fontSize: 'clamp(1.05rem, 3.6vw, 1.35rem)',
                    cursor: letter && !classicWon ? 'pointer' : 'default',
                  }}
                >
                  {letter}
                </button>
              );
            })}
          </div>

          {/* Tuiles dorées */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            {classicData.tiles.map((ch, idx) => {
              const used = pickedIndices.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  className="lh-tile-gold"
                  disabled={used || classicWon}
                  onClick={() => pickTile(idx)}
                  style={{
                    width: 'clamp(38px, 10vw, 50px)',
                    height: 'clamp(42px, 10.5vw, 52px)',
                    fontSize: 'clamp(1.05rem, 3.6vw, 1.3rem)',
                    cursor: used ? 'default' : 'pointer',
                    opacity: used ? 0.25 : 1,
                  }}
                >
                  {ch}
                </button>
              );
            })}
          </div>

          {/* Bouton icône Indice (indice masqué jusqu'au clic) */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              type="button"
              className="lh-btn lh-btn-sm lh-btn-warning"
              onClick={() => {
                sfx.click();
                setHintRevealed(true);
              }}
              disabled={hintRevealed}
            >
              💡 Indice
            </button>
            <button
              type="button"
              className="lh-btn lh-btn-sm"
              onClick={() => {
                sfx.click();
                setPickedIndices([]);
              }}
              disabled={classicWon || pickedIndices.length === 0}
            >
              ⌫ Effacer
            </button>
          </div>

          {hintRevealed && (
            <div
              className="lh-card-tonal"
              style={{
                padding: '10px 16px',
                borderColor: 'var(--ds-color-warning)',
                fontWeight: 600,
              }}
            >
              💡 Indice : {classicData.hint}
            </div>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 640 }}>
          {arrowCheckedOnce && (
            <div
              className={`lh-pill ${arrowCorrectCount === arrowItems.length ? 'lh-pill-success' : 'lh-pill-error'}`}
              style={{ alignSelf: 'center', fontSize: '0.95rem', padding: '7px 16px' }}
            >
              {arrowCorrectCount} / {arrowItems.length} corrects
            </div>
          )}

          {arrowItems.map((item, idx) => {
            const st = arrowStatus[idx];
            const isOk = st === 'ok';
            const isErr = st === 'err';
            return (
              <div
                key={idx}
                className="lh-card-tonal"
                style={{
                  padding: '12px 14px',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  border: `2px solid ${
                    isOk
                      ? 'var(--ds-color-success)'
                      : isErr
                        ? 'var(--ds-color-error)'
                        : 'var(--ds-outline-variant)'
                  }`,
                  background: isOk
                    ? 'var(--ds-color-success-container)'
                    : isErr
                      ? 'var(--ds-color-error-container)'
                      : undefined,
                }}
              >
                <div>
                  <div className="lh-display" style={{ fontWeight: 700, fontSize: '1.05rem', letterSpacing: '0.08em' }}>
                    {item.scrambled}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--ds-color-on-surface-variant)' }}>
                    {item.clue} ({item.word.length} lettres)
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: '1 1 180px', justifyContent: 'flex-end' }}>
                  <input
                    type="text"
                    className="lh-search"
                    style={{ maxWidth: 200, minWidth: 0, textTransform: 'uppercase' }}
                    value={arrowInputs[idx]}
                    disabled={isOk}
                    onChange={(e) => {
                      const val = e.target.value.toUpperCase();
                      setArrowInputs((prev) => prev.map((v, i) => (i === idx ? val : v)));
                      if (arrowStatus[idx] === 'err') {
                        setArrowStatus((prev) => prev.map((s, i) => (i === idx ? 'idle' : s)));
                      }
                    }}
                    placeholder="Ta réponse..."
                  />
                  {isOk && <span aria-label="Correct">✅</span>}
                  {isErr && <span aria-label="Incorrect">❌</span>}
                </div>
              </div>
            );
          })}

          <button
            type="button"
            className="lh-btn lh-btn-success"
            style={{ alignSelf: 'center' }}
            onClick={handleVerifyArrows}
          >
            ✓ Vérifier
          </button>
        </div>
      )}
    </div>
  );
}
