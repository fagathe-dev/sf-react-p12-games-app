import { useMemo } from 'react';

interface ConfettiBurstProps {
  active: boolean;
}

const COLORS = ['#3B5BDB', '#7048E8', '#E8590C', '#0B7A4B', '#FCC419', '#E44D2E'];

export function ConfettiBurst({ active }: ConfettiBurstProps) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${(i * 37) % 100}%`,
        color: COLORS[i % COLORS.length],
        delay: `${(i % 7) * 80}ms`,
        duration: `${1600 + (i % 5) * 260}ms`,
        size: 8 + (i % 4) * 3,
      })),
    []
  );

  if (!active) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 95,
        overflow: 'hidden',
      }}
    >
      {pieces.map((p) => (
        <span
          key={p.id}
          style={{
            position: 'absolute',
            top: '-20px',
            left: p.left,
            width: p.size,
            height: p.size * 0.65,
            borderRadius: 3,
            background: p.color,
            animation: `lhConfettiFall ${p.duration} ease-in ${p.delay} forwards`,
          }}
        />
      ))}
    </div>
  );
}
