import React from 'react';

interface HighlightPillProps {
  children: React.ReactNode;
  className?: string;
  size?: 'md' | 'lg' | 'code';
  bg?: 'white' | 'lemon' | 'pink' | 'mint';
}

export const HighlightPill: React.FC<HighlightPillProps> = ({
  children,
  className = '',
  size = 'md',
  bg = 'lemon',
}) => {
  const sizeStyles =
    size === 'code'
      ? 'rounded-[22px] px-6 sm:px-8 py-3 text-4xl sm:text-5xl font-mono font-extrabold tracking-[0.22em] border-[3px] shadow-[6px_6px_0_#1F1F1F]'
      : size === 'lg'
        ? 'rounded-[18px] px-4 sm:px-5 py-1.5 border-[3px] shadow-[5px_5px_0_#1F1F1F]'
        : 'rounded-[16px] px-3.5 py-1 border-[3px] shadow-[4px_4px_0_#1F1F1F]';

  const bgClass =
    bg === 'white'
      ? 'bg-surface text-accent-text'
      : bg === 'pink'
        ? 'bg-pink-bg text-ink'
        : bg === 'mint'
          ? 'bg-mint-bg text-ink'
          : 'bg-winner text-ink';

  return (
    <span
      className={`inline-flex items-center justify-center border-ink font-extrabold leading-none transition-transform duration-150 hover:rotate-[1.5deg] motion-reduce:hover:rotate-0 ${bgClass} ${sizeStyles} ${className}`}
    >
      {children}
    </span>
  );
};
