import React from 'react';
import type { Player } from '../../types';
import { Mascot } from '../stickers/Mascot';
import { StepProgress } from './StepProgress';

interface AuthorStateProps {
  message?: string;
  players: Player[];
  doneIds: string[];
  countOnly?: boolean;
  countLabel?: string;
  progress?: { done: number; total: number };
}

export const AuthorState: React.FC<AuthorStateProps> = ({
  message = "This one's yours 😏 Sit tight while they guess",
  players,
  doneIds,
  countOnly,
  countLabel,
  progress,
}) => (
  <div className="rounded-[18px] border-[3px] border-ink bg-winner px-5 py-5 text-center shadow-[4px_4px_0_#1F1F1F]">
    <Mascot mood="smug" size="sm" color="#FFFFFF" className="mx-auto mb-2" />
    <p className="font-display text-lg font-extrabold text-ink">{message}</p>
    <StepProgress
      players={players}
      doneIds={doneIds}
      countOnly={countOnly}
      countLabel={countLabel}
      progress={progress}
    />
  </div>
);
