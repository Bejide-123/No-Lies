import React from 'react';
import { Check, Crown, WifiOff, X } from 'lucide-react';

interface AvatarProps {
  name: string;
  color: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  isHost?: boolean;
  selected?: boolean;
  dimmed?: boolean;
  disconnected?: boolean;
  onKick?: () => void;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-8 w-8',
  sm: 'h-10 w-10',
  md: 'h-12 w-12',
  lg: 'h-16 w-16',
  xl: 'h-20 w-20',
  '2xl': 'h-24 w-24 sm:h-28 sm:w-28',
};

function hashName(name: string): number {
  let h = 2166136261;
  for (let i = 0; i < name.length; i++) {
    h ^= name.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export const Avatar: React.FC<AvatarProps> = ({
  name,
  color,
  size = 'md',
  isHost = false,
  selected = false,
  dimmed = false,
  disconnected = false,
  onKick,
  className = '',
}) => {
  const seed = hashName(name.trim().toLowerCase() || 'player');
  const eyeStyle = seed % 5; // 0: dots, 1: happy arcs, 2: wink, 3: sunglasses, 4: wide
  const mouthStyle = (seed >> 3) % 5; // 0: grin, 1: smirk, 2: laugh, 3: ooh, 4: tongue
  const accessory = (seed >> 6) % 4; // 0: blush, 1: cap brim, 2: freckles, 3: hair tuft

  // Ensure crisp dark stroke contrast even on lighter avatar tones
  return (
    <div className={`relative inline-flex shrink-0 items-center justify-center ${className}`}>
      <div
        className={`${SIZE_CLASSES[size]} relative overflow-hidden flex items-center justify-center rounded-full border-[3px] border-ink shadow-[3px_3px_0_#1F1F1F] select-none transition-transform duration-150 ${
          dimmed || disconnected ? 'opacity-45' : ''
        }`}
        style={{ backgroundColor: color }}
        aria-label={name}
      >
        <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
          {/* Hair / Cap Accessory */}
          {accessory === 1 && (
            <path
              d="M10 22 Q32 8 54 22 L58 25 Q32 19 8 25 Z"
              fill="#1F1F1F"
            />
          )}
          {accessory === 3 && (
            <path
              d="M24 14 Q29 4 36 12 Q42 5 44 15"
              fill="none"
              stroke="#1F1F1F"
              strokeWidth="4"
              strokeLinecap="round"
            />
          )}

          {/* Blush or Freckles */}
          {accessory === 0 && (
            <>
              <circle cx="16" cy="39" r="4" fill="#FFF6E5" opacity="0.7" />
              <circle cx="48" cy="39" r="4" fill="#FFF6E5" opacity="0.7" />
            </>
          )}
          {accessory === 2 && (
            <>
              <circle cx="15" cy="37" r="1.5" fill="#1F1F1F" />
              <circle cx="19" cy="39" r="1.5" fill="#1F1F1F" />
              <circle cx="45" cy="39" r="1.5" fill="#1F1F1F" />
              <circle cx="49" cy="37" r="1.5" fill="#1F1F1F" />
            </>
          )}

          {/* Eyes */}
          {eyeStyle === 0 && (
            <>
              <circle cx="23" cy="30" r="3.4" fill="#1F1F1F" />
              <circle cx="41" cy="30" r="3.4" fill="#1F1F1F" />
              <circle cx="24" cy="28.8" r="1.1" fill="#FFFFFF" />
              <circle cx="42" cy="28.8" r="1.1" fill="#FFFFFF" />
            </>
          )}
          {eyeStyle === 1 && (
            <>
              <path d="M18 31 Q23 24 28 31" fill="none" stroke="#1F1F1F" strokeWidth="3.4" strokeLinecap="round" />
              <path d="M36 31 Q41 24 46 31" fill="none" stroke="#1F1F1F" strokeWidth="3.4" strokeLinecap="round" />
            </>
          )}
          {eyeStyle === 2 && (
            <>
              <circle cx="23" cy="30" r="3.4" fill="#1F1F1F" />
              <path d="M36 30 Q41 26 46 30" fill="none" stroke="#1F1F1F" strokeWidth="3.4" strokeLinecap="round" />
            </>
          )}
          {eyeStyle === 3 && (
            <>
              <rect x="14" y="24" width="15" height="10" rx="3" fill="#1F1F1F" />
              <rect x="35" y="24" width="15" height="10" rx="3" fill="#1F1F1F" />
              <path d="M29 28 H35" stroke="#1F1F1F" strokeWidth="3" />
              <path d="M17 27 L21 31" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M38 27 L42 31" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
            </>
          )}
          {eyeStyle === 4 && (
            <>
              <circle cx="23" cy="29" r="5" fill="#FFFFFF" stroke="#1F1F1F" strokeWidth="2.5" />
              <circle cx="23.5" cy="29" r="2" fill="#1F1F1F" />
              <circle cx="41" cy="29" r="5" fill="#FFFFFF" stroke="#1F1F1F" strokeWidth="2.5" />
              <circle cx="40.5" cy="29" r="2" fill="#1F1F1F" />
            </>
          )}

          {/* Mouth */}
          {mouthStyle === 0 && (
            <path d="M23 41 Q32 49 41 41" fill="none" stroke="#1F1F1F" strokeWidth="3.4" strokeLinecap="round" />
          )}
          {mouthStyle === 1 && (
            <path d="M24 43 Q33 46 42 39" fill="none" stroke="#1F1F1F" strokeWidth="3.4" strokeLinecap="round" />
          )}
          {mouthStyle === 2 && (
            <path d="M21 39 Q32 53 43 39 Z" fill="#FFFFFF" stroke="#1F1F1F" strokeWidth="3" strokeLinejoin="round" />
          )}
          {mouthStyle === 3 && (
            <ellipse cx="32" cy="43" rx="4.5" ry="5.5" fill="#1F1F1F" />
          )}
          {mouthStyle === 4 && (
            <>
              <path d="M22 40 Q32 48 42 40" fill="none" stroke="#1F1F1F" strokeWidth="3.2" strokeLinecap="round" />
              <path d="M29 44 Q32 52 36 44" fill="#FF5A4F" stroke="#1F1F1F" strokeWidth="2.2" />
            </>
          )}
        </svg>
      </div>

      {isHost && (
        <span
          className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full border-[2.5px] border-ink bg-winner text-ink shadow-[2px_2px_0_#1F1F1F]"
          title="Host"
        >
          <Crown className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
        </span>
      )}

      {selected && (
        <span
          className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-[2.5px] border-white bg-ink text-white"
          aria-hidden="true"
        >
          <Check className="h-3.5 w-3.5 stroke-[3]" />
        </span>
      )}

      {disconnected && !onKick && (
        <span
          className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-[2.5px] border-white bg-ink text-white"
          title="Disconnected"
        >
          <WifiOff className="h-3 w-3 stroke-[2.5]" />
        </span>
      )}

      {onKick && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onKick();
          }}
          aria-label={`Remove ${name}`}
          className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full border-[2.5px] border-ink bg-surface text-ink shadow-[2px_2px_0_#1F1F1F] after:absolute after:-inset-3 after:content-[''] hover:bg-tomato-bg hover:text-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent transition-colors cursor-pointer"
        >
          <X className="h-3.5 w-3.5 stroke-[3]" />
        </button>
      )}
    </div>
  );
};
