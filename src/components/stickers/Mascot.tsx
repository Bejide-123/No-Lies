import React from 'react';

export type MascotMood =
  | 'neutral'
  | 'thinking'
  | 'nervous'
  | 'shocked'
  | 'laughing'
  | 'smug';

interface MascotProps {
  mood?: MascotMood;
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  className?: string;
}

const SIZES: Record<NonNullable<MascotProps['size']>, string> = {
  sm: 'w-14 h-14',
  md: 'w-20 h-20',
  lg: 'w-24 h-24 sm:w-28 sm:h-28',
};

export const Mascot: React.FC<MascotProps> = ({
  mood = 'neutral',
  size = 'md',
  color = '#FFD43B',
  className = '',
}) => {
  return (
    <svg
      viewBox="0 0 110 110"
      className={`${SIZES[size]} shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      {/* Hard offset shadow */}
      <path
        d="M20 22 C20 12, 90 12, 90 22 C96 22, 98 76, 88 82 L44 82 L26 98 L29 82 C16 80, 14 22, 20 22 Z"
        transform="translate(5 5)"
        fill="#1F1F1F"
      />

      {/* Speech-bubble body */}
      <path
        d="M20 22 C20 12, 90 12, 90 22 C96 22, 98 76, 88 82 L44 82 L26 98 L29 82 C16 80, 14 22, 20 22 Z"
        fill={color}
        stroke="#1F1F1F"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />

      {/* Rosy cheeks */}
      <circle cx="29" cy="54" r="5" fill="#FF8FC7" />
      <circle cx="81" cy="54" r="5" fill="#FF8FC7" />

      {/* Eyes per mood */}
      {mood === 'laughing' && (
        <>
          <path
            d="M32 45 Q38 37 44 45"
            fill="none"
            stroke="#1F1F1F"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M66 45 Q72 37 78 45"
            fill="none"
            stroke="#1F1F1F"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </>
      )}

      {mood === 'shocked' && (
        <>
          <circle cx="38" cy="43" r="6.5" fill="#FFFFFF" stroke="#1F1F1F" strokeWidth="3" />
          <circle cx="38" cy="43" r="2.5" fill="#1F1F1F" />
          <circle cx="72" cy="43" r="6.5" fill="#FFFFFF" stroke="#1F1F1F" strokeWidth="3" />
          <circle cx="72" cy="43" r="2.5" fill="#1F1F1F" />
        </>
      )}

      {mood === 'smug' && (
        <>
          <path
            d="M31 37 L45 41"
            stroke="#1F1F1F"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M65 41 L79 37"
            stroke="#1F1F1F"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="38" cy="45" r="4" fill="#1F1F1F" />
          <circle cx="72" cy="45" r="4" fill="#1F1F1F" />
        </>
      )}

      {(mood === 'neutral' || mood === 'thinking' || mood === 'nervous') && (
        <>
          <circle
            cx={mood === 'thinking' ? 40 : 38}
            cy={mood === 'thinking' ? 41 : 44}
            r="4.2"
            fill="#1F1F1F"
          />
          <circle
            cx={mood === 'thinking' ? 74 : 72}
            cy={mood === 'thinking' ? 41 : 44}
            r="4.2"
            fill="#1F1F1F"
          />
          <circle cx={mood === 'thinking' ? 41.5 : 39.5} cy={mood === 'thinking' ? 39.5 : 42.5} r="1.4" fill="#FFFFFF" />
          <circle cx={mood === 'thinking' ? 75.5 : 73.5} cy={mood === 'thinking' ? 39.5 : 42.5} r="1.4" fill="#FFFFFF" />
        </>
      )}

      {/* Sweat drop when nervous */}
      {mood === 'nervous' && (
        <path
          d="M86 24 C86 24 92 31 92 35 C92 38.5 89.5 41 86 41 C82.5 41 80 38.5 80 35 C80 31 86 24 86 24 Z"
          fill="#B3E0F7"
          stroke="#1F1F1F"
          strokeWidth="2.5"
        />
      )}

      {/* Mouth per mood */}
      {mood === 'neutral' && (
        <path
          d="M44 58 Q55 67 66 58"
          fill="none"
          stroke="#1F1F1F"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      )}

      {mood === 'thinking' && (
        <path
          d="M46 61 Q55 58 64 62"
          fill="none"
          stroke="#1F1F1F"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      )}

      {mood === 'nervous' && (
        <path
          d="M42 62 Q47 57 52 62 Q57 67 62 62 Q66 58 69 62"
          fill="none"
          stroke="#1F1F1F"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      )}

      {mood === 'shocked' && (
        <ellipse
          cx="55"
          cy="62"
          rx="7"
          ry="9"
          fill="#FF5A4F"
          stroke="#1F1F1F"
          strokeWidth="3.2"
        />
      )}

      {mood === 'laughing' && (
        <path
          d="M40 56 Q55 75 70 56 Z"
          fill="#FF5A4F"
          stroke="#1F1F1F"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
      )}

      {mood === 'smug' && (
        <path
          d="M44 61 Q57 65 68 55"
          fill="none"
          stroke="#1F1F1F"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
};
