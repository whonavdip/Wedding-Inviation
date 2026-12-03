import React from 'react';
import type { BorderStyle, MotifKind, PageBackground } from '../../types/invitation';

interface MotifProps {
  kind: MotifKind;
  color?: string;
  size?: number;
}

export const GujaratiMotifSvg: React.FC<MotifProps> = ({
  kind,
  color = '#D4AF37',
  size = 80,
}) => {
  switch (kind) {
    case 'ganesha':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: 'inline-block', width: `${size}px`, height: `${size}px` }}
        >
          {/* Decorative Halo */}
          <circle cx="60" cy="54" r="46" stroke={color} strokeWidth="1.2" strokeDasharray="3 3" opacity="0.7" />
          <circle cx="60" cy="54" r="40" stroke={color} strokeWidth="0.9" opacity="0.45" />
          {/* Crown / Mukut */}
          <path
            d="M46 34 C50 20, 70 20, 74 34 Z"
            stroke={color}
            strokeWidth="2.2"
            fill={color}
            fillOpacity="0.16"
          />
          <path d="M55 21 L60 12 L65 21" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="60" cy="11" r="2.2" fill={color} />
          {/* Tilak */}
          <path d="M57 38 Q60 44 63 38" stroke={color} strokeWidth="1.8" fill="none" />
          <circle cx="60" cy="36" r="1.6" fill={color} />
          {/* Ears */}
          <path
            d="M44 40 C28 38, 26 56, 36 62 C41 64, 44 58, 44 53"
            stroke={color}
            strokeWidth="2.2"
            fill={color}
            fillOpacity="0.12"
            strokeLinecap="round"
          />
          <path
            d="M76 40 C92 38, 94 56, 84 62 C79 64, 76 58, 76 53"
            stroke={color}
            strokeWidth="2.2"
            fill={color}
            fillOpacity="0.12"
            strokeLinecap="round"
          />
          {/* Face & Trunk (curling gracefully left) */}
          <path
            d="M45 36 C45 32, 75 32, 75 36 C77 48, 73 58, 65 62 C60 64, 59 72, 62 78 C64 82, 57 87, 50 83 C46 80, 48 75, 52 76"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Eyes */}
          <circle cx="53" cy="46" r="1.8" fill={color} />
          <circle cx="67" cy="46" r="1.8" fill={color} />
          {/* Tusks */}
          <path d="M50 57 Q44 62 43 66" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
          <path d="M70 57 Q75 61 76 63" stroke={color} strokeWidth="1.9" strokeLinecap="round" />
          {/* Lotus Pedestal */}
          <path
            d="M32 94 Q46 88 60 95 Q74 88 88 94 Q74 103 60 100 Q46 103 32 94 Z"
            stroke={color}
            strokeWidth="1.8"
            fill={color}
            fillOpacity="0.18"
          />
          <path d="M24 102 H96" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case 'kalash-swastik':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: 'inline-block', width: `${size}px`, height: `${size}px` }}
        >
          {/* Coconut & Mango leaves */}
          <path d="M44 36 C34 28, 28 32, 32 42" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <path d="M76 36 C86 28, 92 32, 88 42" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <path d="M48 34 C44 20, 52 16, 56 26" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <path d="M72 34 C76 20, 68 16, 64 26" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <circle cx="60" cy="27" r="10" stroke={color} strokeWidth="2.2" fill={color} fillOpacity="0.14" />
          {/* Kalash Neck */}
          <path d="M46 37 H74 L70 46 H50 Z" stroke={color} strokeWidth="2" fill={color} fillOpacity="0.2" />
          {/* Kalash Pot */}
          <path
            d="M50 46 C32 54, 30 82, 46 94 H74 C90 82, 88 54, 70 46 Z"
            stroke={color}
            strokeWidth="2.4"
            fill={color}
            fillOpacity="0.12"
          />
          {/* Swastik inside pot */}
          <path d="M60 58 V80 M49 69 H71" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M60 58 H68 M71 69 V77 M60 80 H52 M49 69 V61" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="55" cy="64" r="1.2" fill={color} />
          <circle cx="65" cy="64" r="1.2" fill={color} />
          <circle cx="55" cy="74" r="1.2" fill={color} />
          <circle cx="65" cy="74" r="1.2" fill={color} />
          {/* Base */}
          <path d="M42 94 H78 L82 101 H38 Z" stroke={color} strokeWidth="2" fill={color} fillOpacity="0.22" />
        </svg>
      );

    case 'peacock-divider':
      return (
        <svg
          viewBox="0 0 360 64"
          preserveAspectRatio="xMidYMid meet"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: 'inline-block', width: '100%', maxWidth: `${size * 4.5}px`, height: `${size}px` }}
        >
          <path d="M18 32 H136" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M224 32 H342" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="18" cy="32" r="3" fill={color} />
          <circle cx="342" cy="32" r="3" fill={color} />
          {/* Center Diamond Mandala */}
          <path d="M180 12 L198 32 L180 52 L162 32 Z" stroke={color} strokeWidth="2" fill={color} fillOpacity="0.18" />
          <circle cx="180" cy="32" r="5" fill={color} />
          {/* Side Paisley Flourishes */}
          <path d="M142 32 C148 18, 158 20, 156 32 C158 44, 148 46, 142 32 Z" stroke={color} strokeWidth="1.6" />
          <path d="M218 32 C212 18, 202 20, 204 32 C202 44, 212 46, 218 32 Z" stroke={color} strokeWidth="1.6" />
          <circle cx="110" cy="32" r="2.2" fill={color} />
          <circle cx="250" cy="32" r="2.2" fill={color} />
        </svg>
      );

    case 'diya-lamp':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: 'inline-block', width: `${size}px`, height: `${size}px` }}
        >
          {/* Flame */}
          <path
            d="M50 14 C42 28, 40 38, 50 48 C60 38, 58 28, 50 14 Z"
            stroke={color}
            strokeWidth="2"
            fill={color}
            fillOpacity="0.35"
          />
          <path d="M50 26 C47 33, 47 39, 50 44 C53 39, 53 33, 50 26 Z" fill={color} />
          {/* Rays */}
          <path d="M50 6 V10 M34 16 L37 19 M66 16 L63 19 M26 30 H31 M69 30 H74" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
          {/* Diya Bowl */}
          <path
            d="M20 52 C26 74, 74 74, 80 52 Q65 58 50 52 Q35 58 20 52 Z"
            stroke={color}
            strokeWidth="2.2"
            fill={color}
            fillOpacity="0.18"
          />
          <path d="M36 74 H64 L68 82 H32 Z" stroke={color} strokeWidth="2" fill={color} fillOpacity="0.22" />
        </svg>
      );

    case 'floral-toran':
      return (
        <svg
          viewBox="0 0 400 72"
          preserveAspectRatio="xMidYMid meet"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: 'inline-block', width: '100%', maxWidth: `${size * 5}px`, height: `${size}px` }}
        >
          <path d="M12 14 H388" stroke={color} strokeWidth="2" strokeLinecap="round" />
          {[40, 104, 168, 232, 296, 360].map((cx) => (
            <g key={cx}>
              <path
                d={`M${cx - 32} 14 Q${cx} 48 ${cx + 32} 14`}
                stroke={color}
                strokeWidth="1.8"
                fill={color}
                fillOpacity="0.1"
              />
              <circle cx={cx} cy="34" r="5" stroke={color} strokeWidth="1.6" fill={color} fillOpacity="0.25" />
              <line x1={cx} y1="39" x2={cx} y2="54" stroke={color} strokeWidth="1.5" />
              <circle cx={cx} cy="57" r="3" fill={color} />
            </g>
          ))}
        </svg>
      );

    case 'mandap-arch':
      return (
        <svg
          viewBox="0 0 220 100"
          preserveAspectRatio="xMidYMid meet"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: 'inline-block', width: '100%', maxWidth: `${size * 2.2}px`, height: `${size}px` }}
        >
          <path
            d="M20 92 V46 C20 26, 65 24, 110 8 C155 24, 200 26, 200 46 V92"
            stroke={color}
            strokeWidth="2.4"
            fill={color}
            fillOpacity="0.06"
          />
          <path
            d="M32 92 V50 C32 34, 70 32, 110 18 C150 32, 188 34, 188 50 V92"
            stroke={color}
            strokeWidth="1.2"
            strokeDasharray="4 3"
          />
          <circle cx="110" cy="8" r="4" fill={color} />
        </svg>
      );

    case 'ganesha-ornate':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: 'inline-block', width: `${size}px`, height: `${size}px` }}
        >
          {/* Mandala Star Backdrop */}
          <circle cx="60" cy="60" r="50" stroke={color} strokeWidth="1.5" opacity="0.55" />
          <path
            d="M60 12 L72 42 L104 42 L78 62 L88 94 L60 75 L32 94 L42 62 L16 42 L48 42 Z"
            stroke={color}
            strokeWidth="1.2"
            fill={color}
            fillOpacity="0.08"
          />
          {/* Stylized Calligraphic Ganesha */}
          <path d="M52 28 C58 18, 66 18, 70 28" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="60" cy="18" r="2.5" fill={color} />
          <path
            d="M42 40 C30 40, 28 56, 38 60 M78 40 C90 40, 92 56, 82 60"
            stroke={color}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M46 36 C48 30, 72 30, 74 36 C78 52, 70 60, 62 64 C56 67, 56 76, 62 82 C66 86, 56 92, 48 86"
            stroke={color}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="53" cy="46" r="1.8" fill={color} />
          <circle cx="67" cy="46" r="1.8" fill={color} />
          <path d="M36 96 H84" stroke={color} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'om-crest':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: 'inline-block', width: `${size}px`, height: `${size}px` }}
        >
          <circle cx="60" cy="60" r="46" stroke={color} strokeWidth="2" fill={color} fillOpacity="0.08" />
          <circle cx="60" cy="60" r="40" stroke={color} strokeWidth="1" strokeDasharray="4 3" />
          <text
            x="60"
            y="72"
            textAnchor="middle"
            fill={color}
            fontSize="44"
            fontWeight="700"
            fontFamily="Noto Serif Gujarati, serif"
          >
            ॐ
          </text>
        </svg>
      );

    case 'shree-crest':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 120 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: 'inline-block', width: `${size}px`, height: `${size}px` }}
        >
          <path
            d="M60 12 L98 34 V86 L60 108 L22 86 V34 Z"
            stroke={color}
            strokeWidth="2.2"
            fill={color}
            fillOpacity="0.1"
          />
          <text
            x="60"
            y="72"
            textAnchor="middle"
            fill={color}
            fontSize="38"
            fontWeight="700"
            fontFamily="Noto Serif Gujarati, serif"
          >
            શ્રી
          </text>
        </svg>
      );

    case 'lotus-crest':
    default:
      return (
        <svg
          width={Math.round(size * 1.4)}
          height={size}
          viewBox="0 0 140 90"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          style={{ display: 'inline-block', width: `${Math.round(size * 1.4)}px`, height: `${size}px` }}
        >
          <path
            d="M70 12 C60 28, 60 48, 70 60 C80 48, 80 28, 70 12 Z"
            stroke={color}
            strokeWidth="2"
            fill={color}
            fillOpacity="0.24"
          />
          <path
            d="M48 24 C42 40, 50 56, 68 60 C62 44, 58 32, 48 24 Z"
            stroke={color}
            strokeWidth="1.8"
            fill={color}
            fillOpacity="0.16"
          />
          <path
            d="M92 24 C98 40, 90 56, 72 60 C78 44, 82 32, 92 24 Z"
            stroke={color}
            strokeWidth="1.8"
            fill={color}
            fillOpacity="0.16"
          />
          <path
            d="M28 42 C32 58, 48 64, 66 62 C52 54, 42 46, 28 42 Z"
            stroke={color}
            strokeWidth="1.6"
            fill={color}
            fillOpacity="0.12"
          />
          <path
            d="M112 42 C108 58, 92 64, 74 62 C88 54, 98 46, 112 42 Z"
            stroke={color}
            strokeWidth="1.6"
            fill={color}
            fillOpacity="0.12"
          />
          <path d="M22 72 Q70 84 118 72" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
  }
};

export interface PageColorTheme {
  id: Exclude<PageBackground, 'custom'>;
  label: string;
  swatchHex: string;
  accentHex: string;
  defaultTextHex: string;
  isDark: boolean;
}

export const PAGE_COLOR_THEMES: PageColorTheme[] = [
  {
    id: 'maroon',
    label: 'Royal Maroon',
    swatchHex: '#4a0e17',
    accentHex: '#D4AF37',
    defaultTextHex: '#F6E3A8',
    isDark: true,
  },
  {
    id: 'parchment',
    label: 'Cream Parchment',
    swatchHex: '#fbf1dc',
    accentHex: '#92691B',
    defaultTextHex: '#3B0B14',
    isDark: false,
  },
  {
    id: 'ivory',
    label: 'Ivory Silk',
    swatchHex: '#fffdf9',
    accentHex: '#B88B23',
    defaultTextHex: '#3B0B14',
    isDark: false,
  },
  {
    id: 'gold-wash',
    label: 'Antique Gold',
    swatchHex: '#f5dc9f',
    accentHex: '#7A1626',
    defaultTextHex: '#4A0E17',
    isDark: false,
  },
  {
    id: 'emerald',
    label: 'Peacock Emerald',
    swatchHex: '#0b3b36',
    accentHex: '#E8B948',
    defaultTextHex: '#FDF8EE',
    isDark: true,
  },
  {
    id: 'sapphire',
    label: 'Midnight Royal Blue',
    swatchHex: '#10234d',
    accentHex: '#F0CF72',
    defaultTextHex: '#FFF9EC',
    isDark: true,
  },
  {
    id: 'rani-pink',
    label: 'Rani Bandhani Pink',
    swatchHex: '#7a133c',
    accentHex: '#F6E3A8',
    defaultTextHex: '#FFF6EC',
    isDark: true,
  },
  {
    id: 'saffron',
    label: 'Saffron Marigold',
    swatchHex: '#ffe7b3',
    accentHex: '#7A1626',
    defaultTextHex: '#4A0E17',
    isDark: false,
  },
  {
    id: 'lotus-blush',
    label: 'Lotus Blush Rose',
    swatchHex: '#fce3e8',
    accentHex: '#8A1C39',
    defaultTextHex: '#4A0E17',
    isDark: false,
  },
];

export function isHexDark(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum < 0.52;
}

export function getPageBackgroundClasses(
  bg: PageBackground,
  customBgColor?: string,
  customAccentColor?: string,
): {
  bgStyle: React.CSSProperties;
  accentHex: string;
  isDark: boolean;
} {
  if (bg === 'custom' && customBgColor) {
    const dark = isHexDark(customBgColor);
    return {
      bgStyle: {
        background: `radial-gradient(circle at 50% 25%, ${customBgColor} 0%, ${customBgColor}ee 100%)`,
      },
      accentHex: customAccentColor || (dark ? '#E8B948' : '#8A1C39'),
      isDark: dark,
    };
  }

  switch (bg) {
    case 'maroon':
      return {
        bgStyle: {
          background:
            'radial-gradient(circle at 50% 25%, #6b111f 0%, #4a0e17 55%, #2b060c 100%)',
        },
        accentHex: customAccentColor || '#D4AF37',
        isDark: true,
      };
    case 'emerald':
      return {
        bgStyle: {
          background:
            'radial-gradient(circle at 50% 25%, #12524b 0%, #0b3b36 58%, #041f1c 100%)',
        },
        accentHex: customAccentColor || '#E8B948',
        isDark: true,
      };
    case 'sapphire':
      return {
        bgStyle: {
          background:
            'radial-gradient(circle at 50% 25%, #173470 0%, #0e1f47 58%, #071029 100%)',
        },
        accentHex: customAccentColor || '#F0CF72',
        isDark: true,
      };
    case 'rani-pink':
      return {
        bgStyle: {
          background:
            'radial-gradient(circle at 50% 25%, #991a4d 0%, #7a133c 55%, #42081f 100%)',
        },
        accentHex: customAccentColor || '#F6E3A8',
        isDark: true,
      };
    case 'saffron':
      return {
        bgStyle: {
          background:
            'radial-gradient(circle at 50% 25%, #fff7e0 0%, #ffe6ad 62%, #fad07d 100%)',
        },
        accentHex: customAccentColor || '#7A1626',
        isDark: false,
      };
    case 'lotus-blush':
      return {
        bgStyle: {
          background:
            'radial-gradient(circle at 50% 25%, #fff9fa 0%, #fce3e8 62%, #f7cbd4 100%)',
        },
        accentHex: customAccentColor || '#8A1C39',
        isDark: false,
      };
    case 'ivory':
      return {
        bgStyle: {
          background: 'linear-gradient(180deg, #fffdf9 0%, #fdf6e7 100%)',
        },
        accentHex: customAccentColor || '#B88B23',
        isDark: false,
      };
    case 'gold-wash':
      return {
        bgStyle: {
          background:
            'radial-gradient(circle at 50% 20%, #fffaf0 0%, #f7e6bf 58%, #ebd094 100%)',
        },
        accentHex: customAccentColor || '#7A1626',
        isDark: false,
      };
    case 'parchment':
    default:
      return {
        bgStyle: {
          background:
            'radial-gradient(circle at 50% 35%, #fffcf4 0%, #fbf1dc 70%, #f3e2be 100%)',
        },
        accentHex: customAccentColor || '#92691B',
        isDark: false,
      };
  }
}

export const PageBorderOverlay: React.FC<{
  borderStyle: BorderStyle;
  accentHex: string;
}> = ({ borderStyle, accentHex }) => {
  if (borderStyle === 'minimal') {
    return (
      <div
        className="pointer-events-none absolute inset-4 rounded-lg border"
        style={{ borderColor: `${accentHex}55` }}
      />
    );
  }

  if (borderStyle === 'double-zari') {
    return (
      <>
        <div
          className="pointer-events-none absolute inset-3 rounded-xl border-2"
          style={{ borderColor: accentHex }}
        />
        <div
          className="pointer-events-none absolute inset-5 rounded-lg border"
          style={{ borderColor: `${accentHex}88` }}
        />
      </>
    );
  }

  if (borderStyle === 'bandhani-corners') {
    return (
      <svg
        viewBox="0 0 560 792"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <rect x="14" y="14" width="532" height="764" rx="12" fill="none" stroke={accentHex} strokeWidth="2.2" />
        <rect
          x="22"
          y="22"
          width="516"
          height="748"
          rx="8"
          fill="none"
          stroke={accentHex}
          strokeWidth="1"
          strokeDasharray="6 5"
        />
        {/* Four ornate corners */}
        {[
          'M22 72 L22 22 L72 22',
          'M488 22 L538 22 L538 72',
          'M22 720 L22 770 L72 770',
          'M488 770 L538 770 L538 720',
        ].map((d, idx) => (
          <path key={idx} d={d} fill="none" stroke={accentHex} strokeWidth="4" strokeLinecap="round" />
        ))}
        {/* Bandhani corner dots */}
        {[
          [38, 38],
          [522, 38],
          [38, 754],
          [522, 754],
        ].map(([cx, cy], idx) => (
          <g key={idx}>
            <circle cx={cx} cy={cy} r="6" fill={accentHex} fillOpacity="0.25" stroke={accentHex} strokeWidth="1.5" />
            <circle cx={cx} cy={cy} r="2" fill={accentHex} />
          </g>
        ))}
      </svg>
    );
  }

  if (borderStyle === 'mandala-frame') {
    return (
      <svg
        viewBox="0 0 560 792"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <rect x="16" y="16" width="528" height="760" rx="16" fill="none" stroke={accentHex} strokeWidth="2" />
        <rect x="24" y="24" width="512" height="744" rx="12" fill="none" stroke={accentHex} strokeWidth="1" opacity="0.7" />
        {/* Top & Bottom center mandala medallions */}
        <circle cx="280" cy="24" r="14" fill="none" stroke={accentHex} strokeWidth="1.6" />
        <circle cx="280" cy="24" r="5" fill={accentHex} />
        <circle cx="280" cy="768" r="14" fill="none" stroke={accentHex} strokeWidth="1.6" />
        <circle cx="280" cy="768" r="5" fill={accentHex} />
        {/* Subtle side diamonds */}
        <path d="M24 396 L34 386 L44 396 L34 406 Z" fill={accentHex} fillOpacity="0.45" />
        <path d="M516 396 L526 386 L536 396 L526 406 Z" fill={accentHex} fillOpacity="0.45" />
      </svg>
    );
  }

  // rajwadi-arch
  return (
    <svg
      viewBox="0 0 560 792"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full"
    >
      <rect x="14" y="14" width="532" height="764" rx="14" fill="none" stroke={accentHex} strokeWidth="2" />
      {/* Scalloped Mughal/Rajwadi Arch */}
      <path
        d="M32 764 V130 C32 74, 150 68, 280 28 C410 68, 528 74, 528 130 V764 Z"
        fill="none"
        stroke={accentHex}
        strokeWidth="2.2"
      />
      <path
        d="M42 754 V136 C42 86, 155 80, 280 42 C405 80, 518 86, 518 136 V754 Z"
        fill="none"
        stroke={accentHex}
        strokeWidth="1"
        strokeDasharray="4 4"
        opacity="0.75"
      />
      <circle cx="280" cy="28" r="5" fill={accentHex} />
    </svg>
  );
};
