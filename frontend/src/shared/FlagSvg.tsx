export interface FlagSpec {
  t: string;
  c?: string[];
  dot?: string;
  rightDark?: boolean;
  crescent?: string;
  topBig?: boolean;
  out?: string;
  emblem?: string;
  bg?: string;
  cr?: string;
  cx?: number;
  r?: number;
  fg?: string;
  top?: string;
  mid?: string;
  bot?: string;
  tri?: string;
  tl?: string;
  br?: string;
  d?: string;
  bg1?: string;
  bg2?: string;
  alt?: string;
  str?: string;
  sq?: string;
  sun?: string;
  stars?: string;
  stripes?: number;
}

interface FlagSvgProps {
  spec?: FlagSpec;
  width?: number;
  height?: number;
  title?: string;
}

export function FlagSvg({ spec, width = 88, height = 58, title }: FlagSvgProps) {
  const s: FlagSpec = spec ?? { t: 'h3', c: ['#CBD5E1', '#FFFFFF', '#94A3B8'] };
  const c = s.c ?? ['#CBD5E1', '#FFFFFF', '#94A3B8'];

  const renderBody = () => {
    switch (s.t) {
      case 'v3':
        return (
          <>
            <rect x="0" y="0" width="20" height="40" fill={c[0]} />
            <rect x="20" y="0" width="20" height="40" fill={c[1]} />
            <rect x="40" y="0" width="20" height="40" fill={c[2]} />
            {s.dot && <circle cx="30" cy="20" r="4.5" fill={s.dot} />}
          </>
        );
      case 'v2':
        return (
          <>
            <rect x="0" y="0" width={s.rightDark ? 18 : 30} height="40" fill={c[0]} />
            <rect x={s.rightDark ? 18 : 30} y="0" width={s.rightDark ? 42 : 30} height="40" fill={c[1]} />
            {s.crescent && (
              <>
                <circle cx={s.rightDark ? 39 : 30} cy="20" r="8" fill={s.crescent} />
                <circle cx={s.rightDark ? 42 : 32.5} cy="20" r="6.3" fill={s.rightDark ? c[1] : c[0]} />
              </>
            )}
          </>
        );
      case 'h3':
        return (
          <>
            <rect x="0" y="0" width="60" height="13.4" fill={c[0]} />
            <rect x="0" y="13.3" width="60" height="13.4" fill={c[1]} />
            <rect x="0" y="26.6" width="60" height="13.4" fill={c[2]} />
            {s.dot && <circle cx="30" cy="20" r="4.2" fill={s.dot} />}
          </>
        );
      case 'h2':
        return (
          <>
            <rect x="0" y="0" width="60" height="20" fill={c[0]} />
            <rect x="0" y="20" width="60" height="20" fill={c[1]} />
            {s.dot && <circle cx="30" cy="20" r="4.5" fill={s.dot} />}
          </>
        );
      case 'hband':
        return s.topBig ? (
          <>
            <rect x="0" y="0" width="60" height="20" fill={c[0]} />
            <rect x="0" y="20" width="60" height="10" fill={c[1]} />
            <rect x="0" y="30" width="60" height="10" fill={c[2]} />
          </>
        ) : (
          <>
            <rect x="0" y="0" width="60" height="10" fill={c[0]} />
            <rect x="0" y="10" width="60" height="20" fill={c[1]} />
            <rect x="0" y="30" width="60" height="10" fill={c[2]} />
            {s.out && (
              <>
                <rect x="0" y="12" width="60" height="2" fill={s.out} />
                <rect x="0" y="26" width="60" height="2" fill={s.out} />
              </>
            )}
            {s.emblem && <rect x="16" y="15" width="7" height="10" rx="2" fill={s.emblem} />}
          </>
        );
      case 'h5':
        return (
          <>
            <rect x="0" y="0" width="60" height="7" fill={c[0]} />
            <rect x="0" y="7" width="60" height="6" fill={c[1]} />
            <rect x="0" y="13" width="60" height="14" fill={c[2]} />
            <rect x="0" y="27" width="60" height="6" fill={c[3]} />
            <rect x="0" y="33" width="60" height="7" fill={c[4]} />
          </>
        );
      case 'nordic':
        return (
          <>
            <rect width="60" height="40" fill={s.bg} />
            {s.out && (
              <>
                <rect x="17" y="0" width="10" height="40" fill={s.out} />
                <rect x="0" y="15" width="60" height="10" fill={s.out} />
              </>
            )}
            <rect x="19" y="0" width="6" height="40" fill={s.cr} />
            <rect x="0" y="17" width="60" height="6" fill={s.cr} />
          </>
        );
      case 'circle':
        return (
          <>
            <rect width="60" height="40" fill={s.bg} />
            <circle cx={s.cx || 30} cy="20" r={s.r || 10} fill={s.fg} />
            {s.crescent && <circle cx={(s.cx || 30) + 3.2} cy="20" r={(s.r || 10) - 2} fill={s.crescent} />}
          </>
        );
      case 'swiss':
        return (
          <>
            <rect width="60" height="40" fill="#D52B1E" />
            <rect x="26" y="8" width="8" height="24" fill="#FFFFFF" />
            <rect x="18" y="16" width="24" height="8" fill="#FFFFFF" />
          </>
        );
      case 'starbg':
        return (
          <>
            <rect width="60" height="40" fill={s.bg} />
            <polygon points="30,9 33,18 42,18 35,23 37,32 30,27 23,32 25,23 18,18 27,18" fill={s.fg} />
          </>
        );
      case 'tri':
        return (
          <>
            <rect x="0" y="0" width="60" height={s.mid ? 13.4 : 20} fill={s.top} />
            {s.mid && <rect x="0" y="13.3" width="60" height="13.4" fill={s.mid} />}
            <rect x="0" y={s.mid ? 26.6 : 20} width="60" height={s.mid ? 13.4 : 20} fill={s.bot} />
            <polygon points="0,0 26,20 0,40" fill={s.tri} />
          </>
        );
      case 'diag':
        return (
          <>
            <polygon points="0,0 60,0 0,40" fill={s.tl} />
            <polygon points="60,0 60,40 0,40" fill={s.br} />
            <line x1="0" y1="40" x2="60" y2="0" stroke={s.out || '#FFFFFF'} strokeWidth="10" />
            <line x1="0" y1="40" x2="60" y2="0" stroke={s.d} strokeWidth="6" />
          </>
        );
      case 'saltire':
        return (
          <>
            <rect width="60" height="40" fill={s.bg1} />
            <polygon points="0,0 25,20 0,40" fill={s.bg2} />
            <polygon points="60,0 35,20 60,40" fill={s.bg2} />
            <line x1="0" y1="0" x2="60" y2="40" stroke={s.cr} strokeWidth="6" />
            <line x1="60" y1="0" x2="0" y2="40" stroke={s.cr} strokeWidth="6" />
          </>
        );
      case 'quad':
        return (
          <>
            <rect x="0" y="0" width="30" height="20" fill={c[0]} />
            <rect x="30" y="0" width="30" height="20" fill={c[1]} />
            <rect x="0" y="20" width="30" height="20" fill={c[2]} />
            <rect x="30" y="20" width="30" height="20" fill={c[3]} />
          </>
        );
      case 'quadcross':
        return (
          <>
            <rect x="0" y="0" width="26" height="17" fill={c[0]} />
            <rect x="34" y="0" width="26" height="17" fill={c[1]} />
            <rect x="0" y="23" width="26" height="17" fill={c[2]} />
            <rect x="34" y="23" width="26" height="17" fill={c[3]} />
            <rect x="26" y="0" width="8" height="40" fill={s.cr} />
            <rect x="0" y="17" width="60" height="6" fill={s.cr} />
          </>
        );
      case 'portugal':
        return (
          <>
            <rect x="0" y="0" width="23" height="40" fill="#006600" />
            <rect x="23" y="0" width="37" height="40" fill="#FF0000" />
            <circle cx="23" cy="20" r="7" fill="#FFCC00" />
            <rect x="20" y="17" width="6" height="6" fill="#FFFFFF" stroke="#AA0000" strokeWidth="1" />
          </>
        );
      case 'uk':
        return (
          <>
            <rect width="60" height="40" fill="#012169" />
            <line x1="0" y1="0" x2="60" y2="40" stroke="#FFFFFF" strokeWidth="8" />
            <line x1="60" y1="0" x2="0" y2="40" stroke="#FFFFFF" strokeWidth="8" />
            <line x1="0" y1="0" x2="60" y2="40" stroke="#C8102E" strokeWidth="3.2" />
            <line x1="60" y1="0" x2="0" y2="40" stroke="#C8102E" strokeWidth="3.2" />
            <rect x="24" y="0" width="12" height="40" fill="#FFFFFF" />
            <rect x="0" y="14" width="60" height="12" fill="#FFFFFF" />
            <rect x="26.5" y="0" width="7" height="40" fill="#C8102E" />
            <rect x="0" y="16.5" width="60" height="7" fill="#C8102E" />
          </>
        );
      case 'usa':
        return (
          <>
            <rect width="60" height="40" fill="#B22234" />
            {[1, 3, 5, 7, 9, 11].map((k) => (
              <rect key={k} x="0" y={k * 3.08} width="60" height="3.08" fill="#FFFFFF" />
            ))}
            <rect width="26" height="21.5" fill="#3C3B6E" />
            {[5, 11, 17, 22].map((cx) =>
              [4, 10, 16].map((cy) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.2" fill="#FFFFFF" />)
            )}
          </>
        );
      case 'canada':
        return (
          <>
            <rect x="0" y="0" width="15" height="40" fill="#FF0000" />
            <rect x="15" y="0" width="30" height="40" fill="#FFFFFF" />
            <rect x="45" y="0" width="15" height="40" fill="#FF0000" />
            <polygon
              points="30,9 33,16 39,14 36,21 40,23 32,25 32,31 28,31 28,25 20,23 24,21 21,14 27,16"
              fill="#FF0000"
            />
          </>
        );
      case 'brazil':
        return (
          <>
            <rect width="60" height="40" fill="#009739" />
            <polygon points="30,5 54,20 30,35 6,20" fill="#FEDD00" />
            <circle cx="30" cy="20" r="8" fill="#012169" />
            <path d="M22 19 Q30 15 38 22" fill="none" stroke="#FFFFFF" strokeWidth="1.8" />
          </>
        );
      case 'greece':
        return (
          <>
            <rect width="60" height="40" fill={s.alt || '#0D5EAF'} />
            {[1, 3, 5, 7].map((k) => (
              <rect key={k} x="0" y={k * 4.44} width="60" height="4.44" fill={s.str || '#FFFFFF'} />
            ))}
            <rect width="22" height="22.2" fill={s.sq || '#0D5EAF'} />
            {s.sun ? (
              <circle cx="11" cy="11" r="5" fill={s.sun} />
            ) : (
              <>
                <rect x="9" y="0" width="4" height="22.2" fill="#FFFFFF" />
                <rect x="0" y="9" width="22" height="4" fill="#FFFFFF" />
              </>
            )}
          </>
        );
      case 'chile':
        return (
          <>
            <rect width="60" height="20" fill="#FFFFFF" />
            <rect y="20" width="60" height="20" fill="#D52B1E" />
            <rect width="20" height="20" fill="#0039A6" />
            <circle cx="10" cy="10" r="3.5" fill="#FFFFFF" />
          </>
        );
      case 'china':
        return (
          <>
            <rect width="60" height="40" fill="#DE2910" />
            <polygon
              points="12,6 13.8,11 19,11 14.8,14 16.5,19 12,16 7.5,19 9.2,14 5,11 10.2,11"
              fill="#FFDE00"
            />
            <circle cx="24" cy="7" r="1.6" fill="#FFDE00" />
            <circle cx="27" cy="12" r="1.6" fill="#FFDE00" />
            <circle cx="26" cy="18" r="1.6" fill="#FFDE00" />
            <circle cx="23" cy="22" r="1.6" fill="#FFDE00" />
          </>
        );
      case 'skorea':
        return (
          <>
            <rect width="60" height="40" fill="#FFFFFF" />
            <circle cx="30" cy="20" r="9" fill="#CD2E3A" />
            <path d="M21 20 A9 9 0 0 0 39 20 Z" fill="#0047A0" />
            <rect x="9" y="7" width="8" height="2.2" transform="rotate(-35 13 8)" fill="#000000" />
            <rect x="43" y="7" width="8" height="2.2" transform="rotate(35 47 8)" fill="#000000" />
            <rect x="9" y="30" width="8" height="2.2" transform="rotate(35 13 31)" fill="#000000" />
            <rect x="43" y="30" width="8" height="2.2" transform="rotate(-35 47 31)" fill="#000000" />
          </>
        );
      case 'safrica':
        return (
          <>
            <rect width="60" height="14" fill="#E03C31" />
            <rect y="14" width="60" height="12" fill="#FFFFFF" />
            <rect y="26" width="60" height="14" fill="#001489" />
            <polygon points="0,0 26,20 0,40" fill="#000000" />
            <path d="M0,0 L24,20 L60,20 M0,40 L24,20" fill="none" stroke="#FFFFFF" strokeWidth="9" />
            <path d="M0,0 L24,20 L60,20 M0,40 L24,20" fill="none" stroke="#007749" strokeWidth="6" />
          </>
        );
      case 'mg':
        return (
          <>
            <rect width="20" height="40" fill="#FFFFFF" />
            <rect x="20" width="40" height="20" fill="#FC3D32" />
            <rect x="20" y="20" width="40" height="20" fill="#007E3A" />
          </>
        );
      case 'uae':
        return (
          <>
            <rect x="16" y="0" width="44" height="13.4" fill="#00732F" />
            <rect x="16" y="13.3" width="44" height="13.4" fill="#FFFFFF" />
            <rect x="16" y="26.6" width="44" height="13.4" fill="#000000" />
            <rect width="16" height="40" fill="#FF0000" />
          </>
        );
      case 'israel':
        return (
          <>
            <rect width="60" height="40" fill="#FFFFFF" />
            <rect y="5" width="60" height="5" fill="#0038B8" />
            <rect y="30" width="60" height="5" fill="#0038B8" />
            <polygon points="30,12 37,24 23,24" fill="none" stroke="#0038B8" strokeWidth="1.8" />
            <polygon points="30,28 37,16 23,16" fill="none" stroke="#0038B8" strokeWidth="1.8" />
          </>
        );
      case 'saudi':
        return (
          <>
            <rect width="60" height="40" fill="#006C35" />
            <rect x="16" y="15" width="28" height="4" rx="2" fill="#FFFFFF" />
            <line x1="16" y1="26" x2="44" y2="26" stroke="#FFFFFF" strokeWidth="2.4" />
          </>
        );
      case 'anzac':
        return (
          <>
            <rect width="60" height="40" fill={s.bg} />
            <g transform="scale(0.5)">
              <rect width="60" height="40" fill="#012169" />
              <line x1="0" y1="0" x2="60" y2="40" stroke="#FFFFFF" strokeWidth="8" />
              <line x1="60" y1="0" x2="0" y2="40" stroke="#FFFFFF" strokeWidth="8" />
              <line x1="0" y1="0" x2="60" y2="40" stroke="#C8102E" strokeWidth="3.2" />
              <line x1="60" y1="0" x2="0" y2="40" stroke="#C8102E" strokeWidth="3.2" />
              <rect x="24" y="0" width="12" height="40" fill="#FFFFFF" />
              <rect x="0" y="14" width="60" height="12" fill="#FFFFFF" />
              <rect x="26.5" y="0" width="7" height="40" fill="#C8102E" />
              <rect x="0" y="16.5" width="60" height="7" fill="#C8102E" />
            </g>
            <circle cx="46" cy="11" r="2.1" fill={s.stars} />
            <circle cx="51" cy="20" r="2.1" fill={s.stars} />
            <circle cx="40" cy="22" r="2.1" fill={s.stars} />
            <circle cx="45" cy="31" r="2.5" fill={s.stars} />
          </>
        );
      default:
        return <rect width="60" height="40" fill="#CBD5E1" />;
    }
  };

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 60 40"
      role="img"
      aria-label={title ? `Drapeau : ${title}` : 'Drapeau'}
      style={{
        borderRadius: 8,
        border: '1.5px solid var(--ds-outline)',
        boxShadow: 'var(--ds-shadow-soft)',
        background: '#FFFFFF',
        flexShrink: 0,
        maxWidth: '100%',
        height: 'auto',
      }}
    >
      {title && <title>{title}</title>}
      {renderBody()}
    </svg>
  );
}
