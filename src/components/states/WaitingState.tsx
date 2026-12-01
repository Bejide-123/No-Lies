import React from 'react';
import type { Player } from '../../types';
import { Mascot } from '../stickers/Mascot';
import { StepProgress } from './StepProgress';

interface WaitingStateProps {
  message: string;
  players: Player[];
  doneIds: string[];
  countOnly?: boolean;
  countLabel?: string;
  progress?: { done: number; total: number };
}

export const WaitingState: React.FC<WaitingStateProps> = ({
  message,
  players,
  doneIds,
  countOnly,
  countLabel,
  progress,
}) => (
  <div
    role="status"
    aria-live="polite"
    className="rounded-[18px] border-[3px] border-ink bg-surface px-5 py-5 text-center shadow-[4px_4px_0_#1F1F1F]"
  >
    <Mascot mood="thinking" size="sm" color="#FFD43B" className="mx-auto mb-2" />
    <p className="font-display text-lg font-extrabold text-ink">{message}</p>
    <span className="mt-2 inline-flex items-center gap-1" aria-hidden="true">
      {[0, 160, 320].map((delay) => (
        <span
          key={delay}
          className="h-2 w-2 animate-bounce-dot rounded-full bg-ink motion-reduce:animate-none"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
    <StepProgress
      players={players}
      doneIds={doneIds}
      countOnly={countOnly}
      countLabel={countLabel}
      progress={progress}
    />
  </div>
);
