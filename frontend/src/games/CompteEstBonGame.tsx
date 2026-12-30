import { useEffect, useMemo, useState } from 'react';
import { applyOp, generateCompteLevel } from '@/data/mathGenerators';
import type { GameComponentProps } from '@/games/types';

interface TileItem {
  id: number;
  val: number;
  used: boolean;
}

interface HistoryEntry {
  tiles: TileItem[];
  log: string;
}

export function CompteEstBonGame({ level, onWin, sfx, toast, setHud }: GameComponentProps) {
  const puzzle = useMemo(() => generateCompteLevel(level), [level]);

  const makeInitialTiles = (): TileItem[] =>
    puzzle.tiles.map((v, i) => ({ id: i, val: v, used: false }));

  const [tiles, setTiles] = useState<TileItem[]>(() => makeInitialTiles());
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [firstId, setFirstId] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [hintStep, setHintStep] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [won, setWon] = useState(false);

  useEffect(() => {
    setHud([`Cible : ${puzzle.target}`, `Opérations : ${history.length}`]);
  }, [puzzle.target, history.length, setHud]);

  const handleTileClick = (tile: TileItem) => {
    if (won || tile.used) return;
    sfx.click();
    if (firstId === null) {
      setFirstId(tile.id);
      return;
    }
    if (firstId === tile.id) {
      setFirstId(null);
      setOp(null);
      return;
    }
    if (!op) {
      setFirstId(tile.id);
      return;
    }
    const firstTile = tiles.find((t) => t.id === firstId);
    if (!firstTile) return;
    const res = applyOp(firstTile.val, op, tile.val);
    if (res === null || res <= 0) {
      sfx.err();
      toast('Opération invalide (le résultat doit être un entier strictement positif).');
      return;
    }

    const log = `${firstTile.val} ${op} ${tile.val} = ${res}`;
    const nextTiles: TileItem[] = [
      ...tiles.map((t) => (t.id === firstTile.id || t.id === tile.id ? { ...t, used: true } : t)),
      { id: tiles.length + 1, val: res, used: false },
    ];
    setHistory((prev) => [...prev, { tiles, log }]);
    setTiles(nextTiles);
    setFirstId(null);
    setOp(null);

    if (res === puzzle.target) {
      setWon(true);
      const stars = !showSolution && hintStep === 0 ? 3 : !showSolution ? 2 : 1;
      onWin(stars, `Le compte est bon ! Cible ${puzzle.target} atteinte.`);
    } else {
      sfx.ok();
    }
  };

  const handleUndo = () => {
    if (history.length === 0 || won) return;
    sfx.click();
    const last = history[history.length - 1];
    setTiles(last.tiles);
    setHistory((prev) => prev.slice(0, -1));
    setFirstId(null);
    setOp(null);
  };

  const handleReset = () => {
    sfx.click();
    setTiles(makeInitialTiles());
    setHistory([]);
    setFirstId(null);
    setOp(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center' }}>
      {/* Cible */}
      <div
        className="lh-seq-card"
        style={{ padding: '16px 32px', textAlign: 'center', maxWidth: 320 }}
      >
        <div style={{ fontSize: '0.84rem', opacity: 0.9 }}>Cible à atteindre</div>
        <div className="lh-display" style={{ fontSize: '2.5rem', fontWeight: 700, lineHeight: 1.1 }}>
          {puzzle.target}
        </div>
      </div>

      {/* Plaques disponibles */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
        {tiles.map((t) => (
          <button
            key={t.id}
            type="button"
            disabled={t.used || won}
            onClick={() => handleTileClick(t)}
            className={`lh-btn ${firstId === t.id ? 'lh-btn-primary' : 'lh-btn-tonal'}`}
            style={{
              minWidth: 64,
              minHeight: 56,
              fontSize: '1.25rem',
              opacity: t.used ? 0.25 : 1,
            }}
          >
            {t.val}
          </button>
        ))}
      </div>

      {/* Opérateurs */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
        {['+', '-', '×', '÷'].map((symbol) => (
          <button
            key={symbol}
            type="button"
            disabled={firstId === null || won}
            onClick={() => {
              sfx.click();
              setOp(symbol);
            }}
            className={`lh-btn ${op === symbol ? 'lh-btn-secondary' : ''}`}
            style={{ minWidth: 56, fontSize: '1.25rem' }}
          >
            {symbol}
          </button>
        ))}
      </div>

      {/* Historique */}
      {history.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {history.map((h, i) => (
            <span key={i} className="lh-pill">
              {h.log}
            </span>
          ))}
        </div>
      )}

      {/* Contrôles */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button type="button" className="lh-btn lh-btn-sm" disabled={history.length === 0 || won} onClick={handleUndo}>
          ↶ Annuler
        </button>
        <button type="button" className="lh-btn lh-btn-sm" disabled={history.length === 0 || won} onClick={handleReset}>
          ↻ Recommencer
        </button>
        <button
          type="button"
          className="lh-btn lh-btn-sm lh-btn-warning"
          disabled={won || hintStep >= puzzle.solution.length}
          onClick={() => {
            sfx.click();
            setHintStep((h) => Math.min(puzzle.solution.length, h + 1));
          }}
        >
          💡 Indice ({hintStep}/{puzzle.solution.length})
        </button>
        <button
          type="button"
          className="lh-btn lh-btn-sm"
          onClick={() => {
            sfx.click();
            setShowSolution((s) => !s);
          }}
        >
          🔓 Solution
        </button>
      </div>

      {(hintStep > 0 || showSolution) && (
        <div className="lh-card-tonal" style={{ padding: '12px 16px', maxWidth: 480, width: '100%' }}>
          <div style={{ fontWeight: 700, marginBottom: 6 }}>
            {showSolution ? '🔓 Solution complète :' : '💡 Indices étape par étape :'}
          </div>
          <ol style={{ margin: 0, paddingLeft: 20 }}>
            {(showSolution ? puzzle.solution : puzzle.solution.slice(0, hintStep)).map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
