import { useEffect, useState } from 'react';
import type { GameComponentProps } from '@/games/types';

const ROWS = 6;
const COLS = 7;

function createBoard(): number[][] {
  return Array.from({ length: ROWS }, () => Array<number>(COLS).fill(0));
}

function dropRow(board: number[][], col: number): number {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r][col] === 0) return r;
  }
  return -1;
}

function checkWin4(board: number[][], player: number): boolean {
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (board[r][c] !== player) continue;
      for (const [dr, dc] of dirs) {
        let count = 1;
        for (let k = 1; k < 4; k++) {
          const rr = r + dr * k;
          const cc = c + dc * k;
          if (rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS && board[rr][cc] === player) count++;
          else break;
        }
        if (count === 4) return true;
      }
    }
  }
  return false;
}

function chooseAiCol(board: number[][], level: number): number {
  const validCols = Array.from({ length: COLS }, (_, c) => c).filter((c) => dropRow(board, c) >= 0);
  if (validCols.length === 0) return -1;

  // Probabilité de vision tactique croissante du niveau 1 au niveau 75
  const awareness = Math.min(1, 0.35 + (level / 40) * 0.65);

  // 1. Gagner immédiatement
  if (Math.random() <= awareness) {
    for (const c of validCols) {
      const r = dropRow(board, c);
      board[r][c] = 2;
      const win = checkWin4(board, 2);
      board[r][c] = 0;
      if (win) return c;
    }
  }

  // 2. Bloquer une menace immédiate du joueur
  if (Math.random() <= awareness) {
    for (const c of validCols) {
      const r = dropRow(board, c);
      board[r][c] = 1;
      const threat = checkWin4(board, 1);
      board[r][c] = 0;
      if (threat) return c;
    }
  }

  // 3. Dès le niveau 38 : anticipation à 2 coups (évite d'offrir une victoire au joueur juste au-dessus)
  let safeCols = validCols;
  if (level >= 38) {
    const nonSuicidal = validCols.filter((c) => {
      const r = dropRow(board, c);
      if (r <= 0) return true;
      board[r][c] = 2;
      board[r - 1][c] = 1;
      const giftsWin = checkWin4(board, 1);
      board[r - 1][c] = 0;
      board[r][c] = 0;
      return !giftsWin;
    });
    if (nonSuicidal.length > 0) safeCols = nonSuicidal;
  }

  // 4. Favoriser le contrôle du centre proportionnellement au niveau
  const centerBias = Math.min(0.92, 0.45 + (level / 75) * 0.47);
  const sorted = [...safeCols].sort((a, b) => Math.abs(a - 3) - Math.abs(b - 3));
  return Math.random() < centerBias ? sorted[0] : safeCols[Math.floor(Math.random() * safeCols.length)];
}

export function Puissance4Game({ level, onWin, sfx, setHud }: GameComponentProps) {
  const [mode, setMode] = useState<'ai' | '2p'>('ai');
  const [board, setBoard] = useState<number[][]>(() => createBoard());
  const [history, setHistory] = useState<number[][][]>([]);
  const [turn, setTurn] = useState<1 | 2>(1);
  const [winner, setWinner] = useState<number | null>(null);

  useEffect(() => {
    setHud([
      mode === 'ai' ? 'Mode Vs IA' : 'Mode 2 Joueurs',
      winner ? (winner === -1 ? 'Match nul' : `Gagnant : J${winner}`) : `Tour : ${turn === 1 ? '🔴 Rouge' : '🟡 Jaune'}`,
    ]);
  }, [mode, winner, turn, setHud]);

  const resetForMode = (nextMode: 'ai' | '2p') => {
    setMode(nextMode);
    setBoard(createBoard());
    setHistory([]);
    setTurn(1);
    setWinner(null);
  };

  const playCol = (col: number) => {
    if (winner !== null) return;
    if (mode === 'ai' && turn !== 1) return;
    const r = dropRow(board, col);
    if (r < 0) return;

    sfx.click();
    const copy = board.map((row) => [...row]);
    setHistory((prev) => [...prev, board]);
    copy[r][col] = turn;
    setBoard(copy);

    if (checkWin4(copy, turn)) {
      setWinner(turn);
      onWin(3, mode === 'ai' ? 'Puissance 4 ! Victoire contre l’IA !' : `Victoire du joueur ${turn} !`);
      return;
    }
    if (copy[0].every((v) => v !== 0)) {
      setWinner(-1);
      return;
    }

    if (mode === '2p') {
      setTurn(turn === 1 ? 2 : 1);
    } else {
      setTurn(2);
      window.setTimeout(() => {
        const aiCol = chooseAiCol(copy, level);
        if (aiCol >= 0) {
          const ar = dropRow(copy, aiCol);
          const afterAi = copy.map((row) => [...row]);
          afterAi[ar][aiCol] = 2;
          setBoard(afterAi);
          if (checkWin4(afterAi, 2)) {
            setWinner(2);
            sfx.err();
          } else if (afterAi[0].every((v) => v !== 0)) {
            setWinner(-1);
          } else {
            setTurn(1);
          }
        }
      }, 280);
    }
  };

  const handleUndo = () => {
    if (history.length === 0 || winner !== null) return;
    sfx.click();
    const prev = history[history.length - 1];
    setBoard(prev);
    setHistory((h) => h.slice(0, -1));
    setTurn(1);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'center' }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          type="button"
          className={`lh-chip ${mode === 'ai' ? 'is-active' : ''}`}
          onClick={() => resetForMode('ai')}
        >
          🤖 Vs IA
        </button>
        <button
          type="button"
          className={`lh-chip ${mode === '2p' ? 'is-active' : ''}`}
          onClick={() => resetForMode('2p')}
        >
          👥 2 Joueurs local
        </button>
        <button
          type="button"
          className="lh-btn lh-btn-sm"
          disabled={history.length === 0 || winner !== null}
          onClick={handleUndo}
        >
          ↶ Annuler
        </button>
      </div>

      {/* Plateau bleu Puissance 4 fluide */}
      <div className="lh-c4-board">
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`, gap: 'clamp(4px, 1.3vw, 6px)' }}>
          {board.map((row, r) =>
            row.map((cell, c) => (
              <button
                key={`${r}-${c}`}
                type="button"
                aria-label={`Colonne ${c + 1}`}
                onClick={() => playCol(c)}
                style={{
                  width: '100%',
                  aspectRatio: '1',
                  padding: 0,
                  borderRadius: '50%',
                  border: '2px solid rgba(0,0,0,0.2)',
                  background:
                    cell === 1
                      ? '#EF4444'
                      : cell === 2
                        ? '#FCC419'
                        : 'var(--ds-surface)',
                  cursor: winner === null ? 'pointer' : 'default',
                  transition: 'background-color 180ms ease',
                  touchAction: 'manipulation',
                }}
              />
            ))
          )}
        </div>
      </div>

      {winner === 2 && mode === 'ai' && (
        <div className="lh-pill lh-pill-error">L’IA a aligné 4 jetons ! Clique sur ↻ Rejouer.</div>
      )}
    </div>
  );
}
