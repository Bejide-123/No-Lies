import React from 'react';
import { WifiOff } from 'lucide-react';
import type { Player } from '../../types';
import { triggerTap } from '../../utils/haptics';
import { Avatar } from '../Avatar';
import { Mascot } from '../stickers/Mascot';

interface PickPlayerInputProps {
  players: Player[];
  selectedPlayerId?: string;
  locked: boolean;
  onSelect: (playerId: string) => void;
}

export const PickPlayerInput: React.FC<PickPlayerInputProps> = ({
  players,
  selectedPlayerId,
  locked,
  onSelect,
}) => {
  if (players.length === 0) {
    return (
      <div className="rounded-[18px] border-[3px] border-dashed border-ink/35 bg-surface p-6 text-center flex flex-col items-center gap-3">
        <Mascot mood="nervous" size="sm" />
        <div className="space-y-1">
          <p className="font-display font-extrabold text-base text-ink">
            Where did everybody go?
          </p>
          <p className="text-sm font-semibold text-ink-muted">
            Waiting for players to reconnect to the table.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
      {players.map((player, idx) => {
        const isSelected = selectedPlayerId === player.id;
        const tilt = idx % 2 === 0 ? '-rotate-[1deg]' : 'rotate-[1deg]';
        return (
          <button
            key={player.id}
            type="button"
            disabled={locked}
            onClick={() => {
              triggerTap();
              onSelect(player.id);
            }}
            className={`relative group w-full max-w-[180px] mx-auto flex flex-col items-center justify-center gap-2.5 rounded-[18px] p-4 min-h-[132px] border-[3px] border-ink transition-all duration-[120ms] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent focus-visible:ring-offset-2 cursor-pointer disabled:cursor-default motion-reduce:rotate-0 motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 ${
              isSelected
                ? 'bg-winner translate-x-[3px] translate-y-[3px] shadow-none'
                : `bg-surface ${tilt} shadow-[4px_4px_0_#1F1F1F] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#1F1F1F] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none`
            }`}
          >
            <Avatar
              name={player.name}
              color={player.color}
              size="lg"
              selected={isSelected && !locked}
              disconnected={!player.connected}
            />
            <div className="w-full text-center min-w-0">
              <span className="block font-display font-extrabold text-sm sm:text-base text-ink truncate">
                {player.name}
              </span>
              {!player.connected && (
                <span className="inline-flex items-center justify-center gap-1 text-[11px] font-bold text-ink-muted">
                  <WifiOff className="h-3 w-3" aria-hidden="true" />
                  <span>Offline</span>
                </span>
              )}
            </div>

            {isSelected && locked && (
              <span
                className="animate-stamp-in pointer-events-none absolute -top-2.5 -right-2 rounded-[10px] border-[2.5px] border-ink bg-tomato-bg px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider text-white shadow-[2px_2px_0_#1F1F1F]"
              >
                LOCKED IN
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
