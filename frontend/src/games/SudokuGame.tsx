import { useCallback, useEffect, useMemo, useState } from 'react';
import { SUDOKU_LEVELS } from '@/data/sudokuBank';
import type { GameComponentProps } from '@/games/types';

interface UndoSnapshot {
  values: number[];
  notes: number[];
}

function getBox(idx: number): number {
  const r = Math.floor(idx / 9);
  const c = idx % 9;
  return Math.floor(r / 3) * 3 + Math.floor(c / 3);
}

function arePeers(a: number, b: number): boolean {
  if (a === b) return false;
  const ra = Math.floor(a / 9);
  const ca = a % 9;
  const rb = Math.floor(b / 9);
  const cb = b % 9;
  return ra === rb || ca === cb || getBox(a) === getBox(b);
}

export function SudokuGame({ level, onWin, sfx, toast, setHud }: GameComponentProps) {
  const entry = useMemo(() => {
    const idx = Math.max(0, Math.min(SUDOKU_LEVELS.length - 1, level - 1));
    const item = SUDOKU_LEVELS[idx];
    const givens = item.puzzle.split('').map(Number);
    const solution = item.solution.split('').map(Number);
    return { ...item, givens, solution };
  }, [level]);

  const [values, setValues] = useState<number[]>(() => [...entry.givens]);
  // Masque de bits 9 bits par case pour les notes crayon (bit 0 = chiffre 1 .. bit 8 = chiffre 9)
  const [notes, setNotes] = useState<number[]>(() => Array<number>(81).fill(0));
  const [undoStack, setUndoStack] = useState<UndoSnapshot[]>([]);
  const [selected, setSelected] = useState<number>(() => {
    const firstEmpty = entry.givens.findIndex((v) => v === 0);
    return firstEmpty >= 0 ? firstEmpty : 0;
  });
  const [notesMode, setNotesMode] = useState(false);
  const [wrongCells, setWrongCells] = useState<Set<number>>(() => new Set());
  const [mistakes, setMistakes] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [won, setWon] = useState(false);

  useEffect(() => {
    if (won) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [won]);

  // Détection en temps réel des doublons ligne / colonne / région 3×3
  const conflictSet = useMemo(() => {
    const conflicts = new Set<number>();
    for (let i = 0; i < 81; i++) {
      const vi = values[i];
      if (!vi) continue;
      for (let j = i + 1; j < 81; j++) {
        if (values[j] === vi && arePeers(i, j)) {
          conflicts.add(i);
          conflicts.add(j);
        }
      }
    }
    return conflicts;
  }, [values]);

  const filledCount = useMemo(() => values.filter((v) => v > 0).length, [values]);

  const digitCounts = useMemo(() => {
    const counts = Array<number>(10).fill(0);
    for (let i = 0; i < 81; i++) {
      const v = values[i];
      if (v >= 1 && v <= 9 && !conflictSet.has(i)) {
        counts[v] += 1;
      }
    }
    return counts;
  }, [values, conflictSet]);

  useEffect(() => {
    const min = Math.floor(elapsedSec / 60);
    const sec = String(elapsedSec % 60).padStart(2, '0');
    setHud([
      `${entry.label}`,
      `Cases ${filledCount}/81`,
      `Erreurs : ${mistakes}`,
      `⏱️ ${min}:${sec}`,
    ]);
  }, [entry.label, filledCount, mistakes, elapsedSec, setHud]);

  const checkAutoVictory = useCallback(
    (nextValues: number[], currentHints: number, currentMistakes: number) => {
      for (let i = 0; i < 81; i++) {
        if (nextValues[i] !== entry.solution[i]) return;
      }
      setWon(true);
      const stars =
        currentHints === 0 && currentMistakes <= 1
          ? 3
          : currentHints <= 2 && currentMistakes <= 4
            ? 2
            : 1;
      const min = Math.floor(elapsedSec / 60);
      const sec = String(elapsedSec % 60).padStart(2, '0');
      onWin(stars, `Grille ${entry.label} complétée en ${min}m${sec}s !`);
    },
    [entry.solution, entry.label, elapsedSec, onWin]
  );

  const pushUndo = useCallback((curValues: number[], curNotes: number[]) => {
    setUndoStack((prev) => [...prev.slice(-40), { values: [...curValues], notes: [...curNotes] }]);
  }, []);

  const inputDigit = useCallback(
    (digit: number) => {
      if (won || entry.givens[selected] !== 0) return;

      if (notesMode) {
        sfx.click();
        pushUndo(values, notes);
        const bit = 1 << (digit - 1);
        setNotes((prev) => prev.map((m, idx) => (idx === selected ? m ^ bit : m)));
        return;
      }

      if (values[selected] === digit) {
        // Efface si on retape le même chiffre
        sfx.click();
        pushUndo(values, notes);
        const nextValues = values.map((v, idx) => (idx === selected ? 0 : v));
        setValues(nextValues);
        setWrongCells((prev) => {
          const copy = new Set(prev);
          copy.delete(selected);
          return copy;
        });
        return;
      }

      pushUndo(values, notes);
      const nextValues = values.map((v, idx) => (idx === selected ? digit : v));
      const bit = 1 << (digit - 1);
      // Nettoie automatiquement la note correspondante dans la case et ses pairs
      const nextNotes = notes.map((m, idx) => {
        if (idx === selected) return 0;
        if (arePeers(selected, idx)) return m & ~bit;
        return m;
      });

      setValues(nextValues);
      setNotes(nextNotes);

      const isConflict = entry.solution[selected] !== digit;
      let nextMistakes = mistakes;
      if (isConflict) {
        // On signale une erreur immédiate uniquement s'il y a collision directe ligne/colonne/bloc
        const hasDirectClash = nextValues.some((v, idx) => idx !== selected && v === digit && arePeers(selected, idx));
        if (hasDirectClash) {
          sfx.err();
          nextMistakes = mistakes + 1;
          setMistakes(nextMistakes);
        } else {
          sfx.click();
        }
      } else {
        sfx.click();
      }

      setWrongCells((prev) => {
        if (!prev.has(selected)) return prev;
        const copy = new Set(prev);
        copy.delete(selected);
        return copy;
      });

      checkAutoVictory(nextValues, hintsUsed, nextMistakes);
    },
    [won, entry.givens, entry.solution, selected, notesMode, sfx, pushUndo, values, notes, mistakes, hintsUsed, checkAutoVictory]
  );

  const handleErase = useCallback(() => {
    if (won || entry.givens[selected] !== 0) return;
    if (values[selected] === 0 && notes[selected] === 0) return;
    sfx.click();
    pushUndo(values, notes);
    setValues((prev) => prev.map((v, idx) => (idx === selected ? 0 : v)));
    setNotes((prev) => prev.map((m, idx) => (idx === selected ? 0 : m)));
    setWrongCells((prev) => {
      const copy = new Set(prev);
      copy.delete(selected);
      return copy;
    });
  }, [won, entry.givens, selected, values, notes, sfx, pushUndo]);

  const handleUndo = useCallback(() => {
    if (won || undoStack.length === 0) return;
    sfx.click();
    const last = undoStack[undoStack.length - 1];
    setValues(last.values);
    setNotes(last.notes);
    setUndoStack((prev) => prev.slice(0, -1));
    setWrongCells(new Set());
  }, [won, undoStack, sfx]);

  const handleHint = useCallback(() => {
    if (won) return;
    let target = selected;
    if (entry.givens[target] !== 0 || values[target] === entry.solution[target]) {
      const firstUnsolved = values.findIndex((v, idx) => v !== entry.solution[idx]);
      if (firstUnsolved < 0) return;
      target = firstUnsolved;
      setSelected(target);
    }
    const correctDigit = entry.solution[target];
    const bit = 1 << (correctDigit - 1);
    sfx.ok();
    pushUndo(values, notes);
    const nextHints = hintsUsed + 1;
    setHintsUsed(nextHints);
    const nextValues = values.map((v, idx) => (idx === target ? correctDigit : v));
    const nextNotes = notes.map((m, idx) => (idx === target ? 0 : arePeers(target, idx) ? m & ~bit : m));
    setValues(nextValues);
    setNotes(nextNotes);
    setWrongCells((prev) => {
      const copy = new Set(prev);
      copy.delete(target);
      return copy;
    });
    toast(`Indice : case L${Math.floor(target / 9) + 1}C${(target % 9) + 1} = ${correctDigit}`);
    checkAutoVictory(nextValues, nextHints, mistakes);
  }, [won, selected, entry.givens, entry.solution, values, notes, sfx, pushUndo, hintsUsed, toast, checkAutoVictory, mistakes]);

  const handleVerify = useCallback(() => {
    if (won) return;
    const bad = new Set<number>();
    let emptyCount = 0;
    for (let i = 0; i < 81; i++) {
      if (values[i] === 0) emptyCount++;
      else if (values[i] !== entry.solution[i]) bad.add(i);
    }
    setWrongCells(bad);
    if (bad.size > 0) {
      sfx.err();
      setMistakes((m) => m + 1);
      toast(`${bad.size} chiffre(s) incorrect(s) mis en évidence en rouge.`);
    } else if (emptyCount > 0) {
      sfx.ok();
      toast(`Tout est juste jusqu’ici ! Il reste ${emptyCount} case(s) à remplir.`);
    } else {
      checkAutoVictory(values, hintsUsed, mistakes);
    }
  }, [won, values, entry.solution, sfx, toast, checkAutoVictory, hintsUsed, mistakes]);

  // Support complet du clavier physique (1..9, flèches, Backspace/Delete, N pour Notes)
  useEffect(() => {
    if (won) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      if (e.ctrlKey || e.metaKey) return;

      if (/^[1-9]$/.test(e.key)) {
        e.preventDefault();
        inputDigit(Number(e.key));
        return;
      }
      if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        e.preventDefault();
        handleErase();
        return;
      }
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setNotesMode((m) => !m);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelected((s) => (s >= 9 ? s - 9 : s + 72));
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelected((s) => (s < 72 ? s + 9 : s - 72));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSelected((s) => (s % 9 > 0 ? s - 1 : s + 8));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setSelected((s) => (s % 9 < 8 ? s + 1 : s - 8));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [won, inputDigit, handleErase]);

  const selectedVal = values[selected];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
      {/* En-tête de palier */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        <span className="lh-pill">
          Palier : <strong>{entry.label}</strong> ({entry.clues} indices initiaux)
        </span>
        {notesMode && <span className="lh-pill lh-pill-primary">✏️ Mode Notes actif</span>}
      </div>

      {/* Grille Sudoku 9×9 responsive */}
      <div className="lh-sudoku-board" role="grid" aria-label={`Grille de Sudoku niveau ${level}`}>
        {values.map((val, idx) => {
          const r = Math.floor(idx / 9);
          const c = idx % 9;
          const isGiven = entry.givens[idx] !== 0;
          const isSelected = idx === selected;
          const isPeer = !isSelected && arePeers(selected, idx);
          const isSame = !isSelected && selectedVal > 0 && val === selectedVal;
          const isInvalid = conflictSet.has(idx) || wrongCells.has(idx);

          const classes = ['lh-sudoku-cell'];
          if (c === 2 || c === 5) classes.push('is-box-right');
          if (c === 8) classes.push('is-last-col');
          if (r === 2 || r === 5) classes.push('is-box-bottom');
          if (r === 8) classes.push('is-last-row');
          if (isPeer) classes.push('is-peer');
          if (isSame) classes.push('is-same');
          if (!isGiven && val > 0) classes.push('is-player');
          if (isInvalid) classes.push('is-invalid');
          if (isSelected) classes.push('is-selected');

          const noteMask = notes[idx];

          return (
            <button
              key={idx}
              type="button"
              className={classes.join(' ')}
              onClick={() => {
                sfx.click();
                setSelected(idx);
              }}
              aria-label={`Ligne ${r + 1} Colonne ${c + 1}${val ? `, valeur ${val}` : ', vide'}${isGiven ? ' (fixe)' : ''}`}
            >
              {val > 0 ? (
                val
              ) : noteMask > 0 ? (
                <span className="lh-sudoku-notes" aria-hidden="true">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
                    <span key={d}>{noteMask & (1 << (d - 1)) ? d : ''}</span>
                  ))}
                </span>
              ) : (
                ''
              )}
            </button>
          );
        })}
      </div>

      {/* Pavé numérique tactile 1..9 avec compteur d'occurrences restantes */}
      <div className="lh-sudoku-numpad" role="group" aria-label="Pavé numérique 1 à 9">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => {
          const placed = digitCounts[d];
          const remaining = Math.max(0, 9 - placed);
          const complete = remaining === 0;
          return (
            <button
              key={d}
              type="button"
              disabled={won}
              className={`lh-sudoku-num${complete ? ' is-complete' : ''}`}
              onClick={() => inputDigit(d)}
              aria-label={`Chiffre ${d}, ${remaining} restant`}
            >
              <span>{d}</span>
              <span className="lh-sudoku-num-rem">{complete ? '✓' : remaining}</span>
            </button>
          );
        })}
      </div>

      {/* Barre d'outils Sudoku */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          type="button"
          className={`lh-btn lh-btn-sm ${notesMode ? 'lh-btn-primary' : ''}`}
          disabled={won}
          onClick={() => {
            sfx.click();
            setNotesMode((m) => !m);
          }}
        >
          ✏️ Notes {notesMode ? 'ON' : 'OFF'}
        </button>

        <button
          type="button"
          className="lh-btn lh-btn-sm"
          disabled={won || undoStack.length === 0}
          onClick={handleUndo}
        >
          ↶ Annuler
        </button>

        <button
          type="button"
          className="lh-btn lh-btn-sm"
          disabled={won || entry.givens[selected] !== 0}
          onClick={handleErase}
        >
          ⌫ Effacer
        </button>

        <button
          type="button"
          className="lh-btn lh-btn-sm lh-btn-warning"
          disabled={won}
          onClick={handleHint}
        >
          💡 Indice ({hintsUsed})
        </button>

        <button
          type="button"
          className="lh-btn lh-btn-sm lh-btn-success"
          disabled={won}
          onClick={handleVerify}
        >
          ✓ Vérifier
        </button>
      </div>
    </div>
  );
}
