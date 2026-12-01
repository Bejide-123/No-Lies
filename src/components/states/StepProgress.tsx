import React from 'react';
import { Check } from 'lucide-react';
import type { Player } from '../../types';
import { Avatar } from '../Avatar';

interface StepProgressProps {
  players: Player[];
  doneIds: string[];
}

export const StepProgress: React.FC<StepProgressProps> = ({
  players,
  doneIds,
}) => (
  <div className="mt-4 border-t-2 border-ink/15 pt-4">
    <p
      className="mb-3 text-center font-mono text-xs font-extrabold uppercase tracking-wide text-ink"
      aria-live="polite"
    >
      {doneIds.filter((id) => players.some((player) => player.id === id)).length} of{' '}
      {players.length} answered
    </p>
    <div className="flex flex-wrap justify-center gap-2">
      {players.map((player) => {
        const done = doneIds.includes(player.id);
        return (
          <div
            key={player.id}
            className="relative flex flex-col items-center gap-1"
            aria-label={`${player.name}${done ? ', answered' : ', waiting'}`}
          >
            <Avatar
              name={player.name}
              color={player.color}
              size="xs"
              dimmed={!player.connected}
              disconnected={!player.connected}
            />
            {done && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-ink bg-winner text-ink">
                <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
              </span>
            )}
            <span className="max-w-16 truncate text-[10px] font-bold text-ink">
              {player.name}
            </span>
          </div>
        );
      })}
    </div>
  </div>
);
