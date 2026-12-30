import type { CSSProperties } from 'react';

interface IconProps {
  size?: number;
  style?: CSSProperties;
}

export function GamepadIcon({ size = 24, style }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={style}>
      <path
        d="M6.5 8.5h11a4 4 0 0 1 3.9 4.86l-.8 3.6A2.5 2.5 0 0 1 18.16 19a2.5 2.5 0 0 1-1.92-.9l-1.52-1.82a1.5 1.5 0 0 0-1.15-.54h-3.14a1.5 1.5 0 0 0-1.15.54L7.76 18.1A2.5 2.5 0 0 1 5.84 19a2.5 2.5 0 0 1-2.44-2.04l-.8-3.6A4 4 0 0 1 6.5 8.5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M8 11.2v3.6M6.2 13h3.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="15.5" cy="12" r="1" fill="currentColor" />
      <circle cx="17.5" cy="14" r="1" fill="currentColor" />
    </svg>
  );
}

export function SunIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
      <path
        d="M12 2v2.5M12 19.5V22M4.93 4.93l1.77 1.77M17.3 17.3l1.77 1.77M2 12h2.5M19.5 12H22M4.93 19.07l1.77-1.77M17.3 6.7l1.77-1.77"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MoonIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SoundOnIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M11 5 6 9H3v6h3l5 4V5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function SoundOffIcon({ size = 20 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M11 5 6 9H3v6h3l5 4V5Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="m16 9 5 6m0-6-5 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function LockIcon({ size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="11" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function HelpIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="2" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.45V14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="17.2" r="1.1" fill="currentColor" />
    </svg>
  );
}

export function UserIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function FullscreenEnterIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FullscreenExitIcon({ size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function StarRow({ count = 0, max = 3, size = 18 }: { count?: number; max?: number; size?: number }) {
  return (
    <span style={{ display: 'inline-flex', gap: 2, alignItems: 'center' }} aria-label={`${count} sur ${max} étoiles`}>
      {Array.from({ length: max }, (_, idx) => {
        const filled = idx < count;
        return (
          <svg key={idx} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 2.4l2.9 6.06 6.68.93-4.86 4.68 1.18 6.63L12 17.52 6.1 20.7l1.18-6.63-4.86-4.68 6.68-.93L12 2.4z"
              fill={filled ? '#FCC419' : 'rgba(148,163,184,0.32)'}
              stroke={filled ? '#C67C00' : 'none'}
              strokeWidth="1.2"
            />
          </svg>
        );
      })}
    </span>
  );
}

export function LudoMascot({ size = 56, mood = 'happy' }: { size?: number; mood?: 'happy' | 'win' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="6" y="10" width="52" height="46" rx="18" fill="#3B5BDB" stroke="#132568" strokeWidth="2.5" />
      <rect x="10" y="14" width="44" height="36" rx="14" fill="#5C7CFA" />
      <circle cx="24" cy="30" r="4.5" fill="#FFFFFF" />
      <circle cx="40" cy="30" r="4.5" fill="#FFFFFF" />
      <circle cx={mood === 'win' ? 24 : 25} cy="30" r="2.2" fill="#141B2D" />
      <circle cx={mood === 'win' ? 40 : 41} cy="30" r="2.2" fill="#141B2D" />
      {mood === 'win' ? (
        <path d="M23 39 Q32 47 41 39" stroke="#FCC419" strokeWidth="3.2" strokeLinecap="round" fill="none" />
      ) : (
        <path d="M25 39 Q32 44 39 39" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" fill="none" />
      )}
      <circle cx="32" cy="7" r="4" fill="#FCC419" stroke="#C67C00" strokeWidth="1.5" />
    </svg>
  );
}
