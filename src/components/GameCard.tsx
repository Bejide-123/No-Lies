import React from 'react';

interface GameCardProps {
  children: React.ReactNode;
  label?: string;
  isLive?: boolean;
  tilt?: 'none' | 'left' | 'right';
  surface?: 'white' | 'cream';
  className?: string;
  padding?: 'sm' | 'md' | 'lg';
}

export const GameCard: React.FC<GameCardProps> = ({
  children,
  label,
  isLive = true,
  tilt = 'none',
  surface = 'cream',
  className = '',
  padding = 'md',
}) => {
  const tiltClass =
    tilt === 'right'
      ? 'lg:rotate-[2deg] motion-reduce:lg:rotate-0'
      : tilt === 'left'
        ? 'lg:-rotate-[1.5deg] motion-reduce:lg:rotate-0'
        : '';

  const paddingClass =
    padding === 'lg'
      ? 'p-6 sm:p-8'
      : padding === 'sm'
        ? 'p-4 sm:p-6'
        : 'p-6 sm:p-7';

  const bgClass = surface === 'white' ? 'bg-surface' : 'bg-cream';

  return (
    <div
      className={`${bgClass} rounded-[24px] border-[3px] border-ink shadow-[6px_6px_0_#1F1F1F] transition-transform duration-150 ${paddingClass} ${tiltClass} ${className}`}
    >
      {(label || isLive) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {label ? (
            <span className="inline-block rounded-full border-2 border-ink bg-surface px-3 py-0.5 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-ink">
              {label}
            </span>
          ) : (
            <span />
          )}
          {isLive && (
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-mint-bg px-2.5 py-0.5 font-mono text-[11px] font-extrabold uppercase text-ink shrink-0">
              <span className="h-2 w-2 rounded-full bg-tomato-bg border border-ink" aria-hidden="true" />
              live
            </span>
          )}
        </div>
      )}
      {children}
    </div>
  );
};
