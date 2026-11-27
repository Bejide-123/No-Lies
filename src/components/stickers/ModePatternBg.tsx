import React, { useId } from 'react';
import type { PatternKind } from '../../theme/modes';

interface ModePatternBgProps {
  pattern?: PatternKind;
}

export const ModePatternBg: React.FC<ModePatternBgProps> = ({
  pattern = 'dots',
}) => {
  const uid = useId();
  const patternId = `pattern-${pattern}-${uid}`;

  return (
    <svg
      className="pointer-events-none fixed inset-0 h-full w-full opacity-[0.11] z-0"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={patternId}
          width="48"
          height="48"
          patternUnits="userSpaceOnUse"
        >
          {pattern === 'dots' && (
            <>
              <circle cx="12" cy="12" r="3" fill="#1F1F1F" />
              <circle cx="36" cy="36" r="2.2" fill="#1F1F1F" />
            </>
          )}

          {pattern === 'plus' && (
            <>
              <path
                d="M14 9 V19 M9 14 H19"
                stroke="#1F1F1F"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M38 33 V41 M34 37 H42"
                stroke="#1F1F1F"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </>
          )}

          {pattern === 'question' && (
            <text
              x="14"
              y="26"
              fill="#1F1F1F"
              fontSize="18"
              fontWeight="800"
              fontFamily="sans-serif"
              transform="rotate(-12 18 20)"
            >
              ?
            </text>
          )}

          {pattern === 'heart' && (
            <path
              d="M24 30 C24 30 15 24 15 18.5 C15 15.5 17.5 14 20 14 C21.8 14 23.2 15 24 16.5 C24.8 15 26.2 14 28 14 C30.5 14 33 15.5 33 18.5 C33 24 24 30 24 30 Z"
              fill="#1F1F1F"
            />
          )}

          {pattern === 'star' && (
            <path
              d="M24 11 L26.8 18.2 L34 21 L26.8 23.8 L24 31 L21.2 23.8 L14 21 L21.2 18.2 Z"
              fill="#1F1F1F"
            />
          )}

          {pattern === 'zigzag' && (
            <path
              d="M8 22 L16 15 L24 22 L32 15 L40 22"
              fill="none"
              stroke="#1F1F1F"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
};
