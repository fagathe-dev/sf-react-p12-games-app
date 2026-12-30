import { useEffect, useMemo, useState } from 'react';
import { mulberry32 } from '@/utils/prng';
import type { GameComponentProps } from '@/games/types';

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board: (string | null)[]): string | null {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  return board.every(Boolean) ? 'DRAW' : null;
}

function minimax(board: (string | null)[], isMax: boolean): number {
  const res = checkWinner(board);
  if (res === 'O') return 10;
  if (res === 'X') return -10;
  if (res === 'DRAW') return 0;

  let best = isMax ? -Infinity : Infinity;
  for (let i = 0; i < 9; i++) {
    if (!board[i]) {
      board[i] = isMax ? 'O' : 'X';
      const val = minimax(board, !isMax);
      board[i] = null;
      best = isMax ? Math.max(best, val) : Math.min(best, val);
    }
  }
  return best;
}

function pickAiMove(board: (string | null)[], level: number): number {
  const empties = board.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
  if (empties.length === 0) return -1;
  // IA progressive continue (18 % -> 100 % Minimax imbattable dès le niveau 42)
  const smartChance = level >= 42 ? 1 : Math.min(0.95, 0.18 + (level / 42) * 0.77);
  if (Math.random() > smartChance) {
    return empties[Math.floor(Math.random() * empties.length)];
  }
  let bestScore = -Infinity;
  let bestIdx = empties[0];
  for (const idx of empties) {
    const copy = [...board];
    copy[idx] = 'O';
    const score = minimax(copy, false);
    if (score > bestScore) {
      bestScore = score;
      bestIdx = idx;
    }
  }
  return bestIdx;
}

export function MorpionGame({ level, onWin, sfx, setHud }: GameComponentProps) {
  const [mode, setMode] = useState<'ai' | '2p'>('ai');

  const initialBoard = useMemo(() => {
    const b: (string | null)[] = Array(9).fill(null);
    // Plateaux pré-remplis tactiques dès le niveau 36
    if (level >= 36 && mode === 'ai') {
      const rng = mulberry32(level * 1013 + 7);
      const p1 = Math.floor(rng() * 9);
      let p2 = Math.floor(rng() * 9);
      if (p2 === p1) p2 = (p1 + 4) % 9;
      b[p1] = 'X';
      b[p2] = 'O';
    }
    return b;
  }, [level, mode]);

  const [board, setBoard] = useState<(string | null)[]>(initialBoard);
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [result, setResult] = useState<string | null>(null);

  useEffect(() => {
    setBoard(initialBoard);
    setTurn('X');
    setResult(null);
  }, [initialBoard]);

  const isExpertAi = level >= 40;

  useEffect(() => {
    setHud([
      mode === 'ai' ? (isExpertAi ? 'IA Minimax Expert' : 'Mode Vs IA') : 'Mode 2 Joueurs',
      result ? (result === 'DRAW' ? 'Match nul' : `Gagnant : ${result}`) : `Tour : ${turn}`,
    ]);
  }, [mode, isExpertAi, result, turn, setHud]);

  const finishIfEnded = (nextBoard: (string | null)[]) => {
    const w = checkWinner(nextBoard);
    if (!w) return false;
    setResult(w);
    if (mode === '2p') {
      if (w !== 'DRAW') onWin(3, `Victoire du joueur ${w} !`);
      else sfx.click();
    } else if (w === 'X') {
      onWin(3, 'Victoire contre l’IA !');
    } else if (w === 'DRAW' && isExpertAi) {
      onWin(2, 'Match nul héroïque contre Minimax imbattable (2★) !');
    } else {
      sfx.err();
    }
    return true;
  };

  const handleCell = (idx: number) => {
    if (result || board[idx]) return;
    if (mode === 'ai' && turn !== 'X') return;

    sfx.click();
    const next = [...board];
    next[idx] = turn;
    setBoard(next);

    if (finishIfEnded(next)) return;

    if (mode === '2p') {
      setTurn(turn === 'X' ? 'O' : 'X');
    } else {
      setTurn('O');
      window.setTimeout(() => {
        const aiIdx = pickAiMove(next, level);
        if (aiIdx >= 0) {
          const afterAi = [...next];
          afterAi[aiIdx] = 'O';
          setBoard(afterAi);
          if (!finishIfEnded(afterAi)) {
            setTurn('X');
          }
        }
      }, 260);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
      <div className="lh-chip-row">
        <button
          type="button"
          className={`lh-chip ${mode === 'ai' ? 'is-active' : ''}`}
          onClick={() => setMode('ai')}
        >
          🤖 Vs IA
        </button>
        <button
          type="button"
          className={`lh-chip ${mode === '2p' ? 'is-active' : ''}`}
          onClick={() => setMode('2p')}
        >
          👥 2 Joueurs local
        </button>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 88px))',
          gap: 'clamp(8px, 2.2vw, 10px)',
          padding: 'clamp(10px, 2.8vw, 14px)',
          borderRadius: 22,
          background: 'var(--ds-surface-container)',
          border: '1px solid var(--ds-outline-variant)',
          width: '100%',
          maxWidth: 316,
          justifyContent: 'center',
        }}
      >
        {board.map((cell, i) => (
          <button
            key={i}
            type="button"
            disabled={Boolean(cell) || Boolean(result)}
            onClick={() => handleCell(i)}
            className="lh-display"
            style={{
              width: '100%',
              aspectRatio: '1',
              padding: 0,
              borderRadius: 16,
              border: '2px solid var(--ds-outline)',
              background: 'var(--ds-surface-container-low)',
              fontSize: 'clamp(1.85rem, 6vw, 2.4rem)',
              fontWeight: 700,
              color: cell === 'X' ? 'var(--ds-color-primary)' : 'var(--ds-color-tertiary)',
              cursor: cell || result ? 'default' : 'pointer',
              touchAction: 'manipulation',
            }}
          >
            {cell ?? ''}
          </button>
        ))}
      </div>

      {result && result !== 'X' && !(result === 'DRAW' && isExpertAi) && mode === 'ai' && (
        <div className="lh-pill lh-pill-error">
          {result === 'O' ? 'L’IA a gagné !' : 'Match nul !'} Clique sur ↻ Rejouer.
        </div>
      )}
    </div>
  );
}
