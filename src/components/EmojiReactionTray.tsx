import React, { useState } from 'react';
import { REACTION_EMOJIS } from '../theme/modes';
import { triggerTap } from '../utils/haptics';

interface FloatingEmoji {
  uid: number;
  emoji: string;
  offsetX: number;
}

interface EmojiReactionTrayProps {
  reactions?: { id: string; emoji: string; playerId: string }[];
  onReact: (emoji: string) => void;
  className?: string;
}

export const EmojiReactionTray: React.FC<EmojiReactionTrayProps> = ({
  reactions = [],
  onReact,
  className = '',
}) => {
  const [localExtra, setLocalExtra] = useState<Record<string, number>>({});
  const [floating, setFloating] = useState<FloatingEmoji[]>([]);

  const countFor = (emoji: string) => {
    const base = reactions.filter((r) => r.emoji === emoji).length;
    return base + (localExtra[emoji] ?? 0);
  };

  const handleTap = (emoji: string) => {
    triggerTap();
    const uid = Date.now() + Math.random();
    const offsetX = Math.round((Math.random() - 0.5) * 60);
    setLocalExtra((prev) => ({ ...prev, [emoji]: (prev[emoji] ?? 0) + 1 }));
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReducedMotion) {
      setFloating((prev) => [...prev.slice(-12), { uid, emoji, offsetX }]);
    }
    onReact(emoji);
  };

  return (
    <div className={`relative ${className}`}>
      {/* Floating emoji burst */}
      <div className="pointer-events-none absolute inset-x-0 -top-6 flex justify-center overflow-visible z-20">
        {floating.map((item) => (
          <span
            key={item.uid}
            onAnimationEnd={() =>
              setFloating((prev) => prev.filter((f) => f.uid !== item.uid))
            }
            style={{ left: `calc(50% + ${item.offsetX}px)` }}
            className="animate-float-emoji absolute text-2xl sm:text-3xl select-none"
            aria-hidden="true"
          >
            {item.emoji}
          </span>
        ))}
      </div>

      <div className="bg-surface border-[3px] border-ink shadow-[4px_4px_0_#1F1F1F] rounded-[18px] p-2 sm:p-2.5 flex flex-wrap items-center justify-center gap-2">
        {REACTION_EMOJIS.map((emoji) => {
          const count = countFor(emoji);
          return (
            <button
              key={emoji}
              type="button"
              onClick={() => handleTap(emoji)}
              className="inline-flex min-h-[52px] items-center gap-1.5 rounded-full border-2 border-ink bg-cream px-3 py-1.5 text-sm font-extrabold text-ink shadow-[2px_2px_0_#1F1F1F] hover:-translate-y-0.5 hover:rotate-[3deg] hover:bg-winner active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent transition-all duration-[120ms] cursor-pointer motion-reduce:hover:translate-y-0 motion-reduce:hover:rotate-0"
              aria-label={`React with ${emoji}`}
            >
              <span className="text-base leading-none">{emoji}</span>
              <span className="font-mono text-xs tabular-nums text-ink">
                {count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
