import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Users, Wifi, WifiOff, X } from 'lucide-react';
import type { RoomActions, RoomView } from '../types';
import { triggerTap } from '../utils/haptics';
import { Avatar } from './Avatar';
import { EmojiReactionTray } from './EmojiReactionTray';

interface GameSidePanelProps {
  room: RoomView;
  actions: RoomActions;
  showReactions?: boolean;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export const GameSidePanelContent: React.FC<{
  room: RoomView;
  actions: RoomActions;
  showReactions?: boolean;
}> = ({ room, actions, showReactions = false }) => {
  const [copied, setCopied] = useState(false);

  const isHost = room.meId === room.hostId;
  const activePlayers = room.players.filter((p) => !p.isSpectator);
  const currentRound = room.round
    ? room.round.index + 1
    : room.lastResult
      ? room.lastResult.roundIndex + 1
      : room.phase === 'SUMMARY'
        ? room.totalRounds
        : 0;
  const progressPct = Math.min(
    100,
    Math.round((currentRound / Math.max(1, room.totalRounds)) * 100)
  );

  const handleCopy = () => {
    triggerTap();
    setCopied(true);
    actions.onCopyCode();
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="space-y-5">
      {/* Room Code + Oversized Round Counter */}
      <div className="rounded-[18px] border-[3px] border-ink bg-surface p-4 shadow-[4px_4px_0_#1F1F1F] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-ink-muted">
              ROOM CODE
            </p>
            <p className="font-mono text-2xl font-extrabold tracking-[0.16em] text-ink">
              {room.code}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[52px] items-center gap-1.5 rounded-full border-[2.5px] border-ink bg-winner px-3.5 py-2 text-xs font-extrabold text-ink shadow-[3px_3px_0_#1F1F1F] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#1F1F1F] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent transition-all duration-[120ms] cursor-pointer motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 stroke-[3]" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 stroke-[2.5]" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        <div className="space-y-1.5 pt-1 border-t-2 border-ink/10">
          <div className="flex items-baseline justify-between text-xs font-bold text-ink-muted">
            <span className="uppercase font-mono">Round</span>
            <span className="font-display font-extrabold text-2xl tabular-nums text-ink leading-none">
              {String(currentRound).padStart(2, '0')}
              <span className="text-sm text-ink-muted">/{room.totalRounds}</span>
            </span>
          </div>
          <div className="h-3 w-full rounded-full bg-cream border-2 border-ink overflow-hidden">
            <div
              className="h-full rounded-full bg-mint-bg transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Players List with Connection Status */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-ink">
            THE TABLE · {activePlayers.length}
          </span>
          <span className="text-xs font-bold text-ink-muted">
            {room.players.filter((p) => p.connected).length} online
          </span>
        </div>

        {room.players.length === 0 ? (
          <div className="rounded-[18px] border-[3px] border-dashed border-ink/35 bg-surface p-5 text-center space-y-1">
            <p className="font-display font-extrabold text-sm text-ink">
              Nobody at the table yet!
            </p>
            <p className="text-xs font-semibold text-ink-muted">
              Drop code {room.code} in the group chat.
            </p>
          </div>
        ) : (
          <ul className="no-scrollbar max-h-[280px] overflow-y-auto space-y-2.5 pr-0.5">
            {room.players.map((player, idx) => {
              const isMe = player.id === room.meId;
              const score = room.scores[player.id] ?? 0;
              return (
                <li
                  key={player.id}
                  style={{ animationDelay: `${idx * 40}ms` }}
                  className="animate-sticker-slap flex items-center justify-between gap-3 rounded-[16px] border-2 border-ink bg-surface px-3 py-2.5 shadow-[3px_3px_0_#1F1F1F]"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar
                      name={player.name}
                      color={player.color}
                      size="sm"
                      isHost={player.isHost}
                      disconnected={!player.connected}
                      onKick={
                        isHost && !isMe && room.phase === 'LOBBY'
                          ? () => actions.onKick(player.id)
                          : undefined
                      }
                    />
                    <div className="min-w-0">
                      <p className="font-display font-extrabold text-sm text-ink truncate">
                        {player.name}
                        {isMe ? ' (you)' : ''}
                      </p>
                      <p className="flex items-center gap-1 text-[11px] font-bold text-ink-muted">
                        {player.connected ? (
                          <>
                            <Wifi className="h-3 w-3 text-teal-bg" aria-hidden="true" />
                            <span>Ready</span>
                          </>
                        ) : (
                          <>
                            <WifiOff className="h-3 w-3 text-tomato-bg" aria-hidden="true" />
                            <span className="text-ink">Offline</span>
                          </>
                        )}
                      </p>
                    </div>
                  </div>

                  {room.phase !== 'LOBBY' && (
                    <span className="rounded-full border-2 border-ink bg-winner px-2.5 py-0.5 font-mono text-xs font-extrabold tabular-nums text-ink shrink-0">
                      {score}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {showReactions && (
        <div className="pt-2 border-t-2 border-ink/15">
          <p className="font-mono text-[11px] font-extrabold uppercase tracking-[0.08em] text-ink mb-2.5">
            REACTIONS
          </p>
          <EmojiReactionTray reactions={room.reactions} onReact={actions.onReact} />
        </div>
      )}
    </div>
  );
};

export const GameSidePanel: React.FC<GameSidePanelProps> = ({
  room,
  actions,
  showReactions = false,
  mobileOpen = false,
  onMobileClose,
}) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onMobileCloseRef = useRef(onMobileClose);
  onMobileCloseRef.current = onMobileClose;

  useEffect(() => {
    if (!mobileOpen) return;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onMobileCloseRef.current?.();
        return;
      }
      if (event.key !== 'Tab') return;

      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus();
    };
  }, [mobileOpen]);

  return (
    <>
      {/* Persistent Desktop / Laptop Side Panel */}
      <aside className="hidden lg:block bg-cream rounded-[24px] border-[3px] border-ink p-6 shadow-[6px_6px_0_#1F1F1F] sticky top-6">
        <GameSidePanelContent
          room={room}
          actions={actions}
          showReactions={showReactions}
        />
      </aside>

      {/* Mobile Bottom Sheet (flat solid scrim, zero blur) */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end bg-ink/55"
          role="dialog"
          aria-modal="true"
          aria-labelledby="room-details-title"
          onClick={onMobileClose}
        >
          <div
            ref={dialogRef}
            tabIndex={-1}
            className="animate-screen-in no-scrollbar max-h-[82dvh] overflow-y-auto rounded-t-[24px] border-t-[3px] border-x-[3px] border-ink bg-cream p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <div className="inline-flex items-center gap-2">
                <Users className="h-5 w-5 text-ink stroke-[2.5]" aria-hidden="true" />
                <h2 id="room-details-title" className="font-display font-extrabold text-xl text-ink">
                  Who&apos;s at the table
                </h2>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onMobileClose}
                aria-label="Close room details"
                className="flex h-[52px] w-[52px] items-center justify-center rounded-full border-2 border-ink bg-surface text-ink shadow-[2px_2px_0_#1F1F1F] hover:bg-winner focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent transition-colors cursor-pointer"
              >
                <X className="h-5 w-5 stroke-[2.5]" aria-hidden="true" />
              </button>
            </div>

            <GameSidePanelContent
              room={room}
              actions={actions}
              showReactions={showReactions}
            />
          </div>
        </div>
      )}
    </>
  );
};
