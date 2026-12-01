import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { triggerTap } from '../utils/haptics';

interface TopNavProps {
  leftLabel?: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
  maxWidth?: '5xl' | '6xl';
}

export const TopNav: React.FC<TopNavProps> = ({
  leftLabel = 'No Lies!',
  onBack,
  rightSlot,
  maxWidth = '5xl',
}) => {
  const widthClass = maxWidth === '6xl' ? 'max-w-6xl' : 'max-w-5xl';

  return (
    <header
      className={`relative z-10 w-full ${widthClass} mx-auto px-5 sm:px-8 lg:px-10 2xl:px-16 pt-[max(1.25rem,env(safe-area-inset-top))] pb-3 flex items-center justify-between gap-2`}
    >
      {onBack ? (
        <button
          type="button"
          onClick={() => {
            triggerTap();
            onBack();
          }}
          className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-surface px-3.5 py-1.5 text-sm font-extrabold text-ink shadow-[3px_3px_0_#1F1F1F] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent transition-all duration-[120ms] min-h-[52px] cursor-pointer whitespace-nowrap shrink-0 motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0"
        >
          <ChevronLeft className="h-4 w-4 stroke-[3]" aria-hidden="true" />
          <span>{leftLabel}</span>
        </button>
      ) : (
        <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-surface px-2.5 py-1.5 font-display font-extrabold text-base sm:px-4 sm:text-lg tracking-tight text-ink shadow-[3px_3px_0_#1F1F1F] whitespace-nowrap shrink-0">
          {leftLabel}
        </span>
      )}

      {rightSlot ? <div className="flex min-w-0 shrink-0 items-center gap-1 sm:gap-2">{rightSlot}</div> : null}
    </header>
  );
};
