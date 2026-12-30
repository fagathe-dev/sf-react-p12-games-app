import { useEffect } from 'react';
import { norm } from '@/utils/text';

export type KeyVisualState = 'hit' | 'present' | 'miss';

interface AzertyKeyboardProps {
  onLetter: (letter: string) => void;
  states?: Record<string, KeyVisualState>;
  disabled?: boolean;
  showActions?: boolean;
  onBackspace?: () => void;
  onEnter?: () => void;
  enterLabel?: string;
  bindPhysicalKeyboard?: boolean;
}

const AZERTY_ROWS = ['AZERTYUIOP', 'QSDFGHJKLM', 'WXCVBN'];

export function AzertyKeyboard({
  onLetter,
  states = {},
  disabled = false,
  showActions = false,
  onBackspace,
  onEnter,
  enterLabel = '✓ Valider',
  bindPhysicalKeyboard = true,
}: AzertyKeyboardProps) {
  useEffect(() => {
    if (!bindPhysicalKeyboard || disabled) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Backspace') {
        if (onBackspace) {
          e.preventDefault();
          onBackspace();
        }
        return;
      }
      if (e.key === 'Enter') {
        if (onEnter) {
          e.preventDefault();
          onEnter();
        }
        return;
      }
      const normalized = norm(e.key);
      if (/^[A-Z]$/.test(normalized)) {
        e.preventDefault();
        onLetter(normalized);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [bindPhysicalKeyboard, disabled, onLetter, onBackspace, onEnter]);

  const hasRowActions = showActions && Boolean(onBackspace || onEnter);

  return (
    <div className="lh-kbd" role="group" aria-label="Clavier virtuel AZERTY">
      {AZERTY_ROWS.map((row, rowIdx) => {
        const isLastRow = rowIdx === 2;
        const rowClass =
          isLastRow && !hasRowActions ? 'lh-kbd-row lh-kbd-row-compact' : 'lh-kbd-row';

        return (
          <div key={row} className={rowClass}>
            {isLastRow && hasRowActions && onEnter && (
              <button
                type="button"
                className="lh-key lh-key-action lh-key-enter is-hit"
                disabled={disabled}
                onClick={onEnter}
                aria-label={enterLabel}
              >
                {enterLabel}
              </button>
            )}

            {row.split('').map((letter) => {
              const st = states[letter];
              const stateClass =
                st === 'hit' ? ' is-hit' : st === 'present' ? ' is-present' : st === 'miss' ? ' is-miss' : '';
              return (
                <button
                  key={letter}
                  type="button"
                  className={`lh-key${stateClass}`}
                  disabled={disabled}
                  onClick={() => onLetter(letter)}
                >
                  {letter}
                </button>
              );
            })}

            {isLastRow && hasRowActions && onBackspace && (
              <button
                type="button"
                className="lh-key lh-key-action"
                disabled={disabled}
                onClick={onBackspace}
                aria-label="Effacer"
              >
                ⌫
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
