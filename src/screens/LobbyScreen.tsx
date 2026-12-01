import React, { useState } from 'react';
import { Check, Copy, LogOut, Play, Share2, Users, WifiOff } from 'lucide-react';
import { ActionButton } from '../components/ActionButton';
import { Avatar } from '../components/Avatar';
import { GameCard } from '../components/GameCard';
import { GameSidePanel } from '../components/GameSidePanel';
import { HowToPlaySheet } from '../components/HowToPlaySheet';
import {
  MarkerAnnotation,
  StarburstSticker,
  TicketStub,
} from '../components/stickers/DecorativeStickers';
import { Mascot } from '../components/stickers/Mascot';
import { ModePatternBg } from '../components/stickers/ModePatternBg';
import { TopNav } from '../components/TopNav';
import { MODE_META } from '../theme/modes';
import { usePhaseHeadingFocus } from '../lib/usePhaseHeadingFocus';
import type { ScreenProps } from '../types';
import { triggerTap } from '../utils/haptics';

export const LobbyScreen: React.FC<ScreenProps> = ({ room, actions }) => {
  const headingRef = usePhaseHeadingFocus();
  const [copied, setCopied] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [howToPlayOpen, setHowToPlayOpen] = useState(false);

  const isHost = room.meId === room.hostId;
  const activePlayers = room.players.filter((p) => !p.isSpectator);
  const canStart = activePlayers.length >= 3;
  const slotsNeeded = Math.max(0, 3 - activePlayers.length);

  const handleCopy = () => {
    triggerTap();
    setCopied(true);
    actions.onCopyCode();
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      data-share-capture
      className="relative min-h-[100dvh] bg-sky-bg text-ink flex flex-col overflow-x-clip pb-[max(2.5rem,env(safe-area-inset-bottom))]"
    >
      <ModePatternBg pattern="dots" />
      <TopNav
        leftLabel="No Lies!"
        maxWidth="5xl"
        rightSlot={
          <>
            <button
              type="button"
              onClick={() => {
                triggerTap();
                setMobileSheetOpen(true);
              }}
              className="lg:hidden inline-flex min-h-[52px] items-center gap-1.5 rounded-full border-[2.5px] border-ink bg-winner px-3.5 py-1.5 text-xs font-extrabold text-ink shadow-[3px_3px_0_#1F1F1F] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent cursor-pointer"
            >
              <Users className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Table ({activePlayers.length})</span>
            </button>
            <div className="hidden lg:block">
              <ActionButton
                variant="ghost"
                onClick={() => setHowToPlayOpen(true)}
                className="w-auto px-3 text-sm"
              >
                How to play
              </ActionButton>
            </div>
            <button
              type="button"
              onClick={() => {
                triggerTap();
                actions.onLeave();
              }}
              className="inline-flex min-h-[52px] items-center gap-1.5 rounded-full border-[2.5px] border-ink bg-surface px-3.5 py-2 text-xs font-extrabold text-ink shadow-[3px_3px_0_#1F1F1F] hover:bg-tomato-bg hover:text-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent transition-colors sm:text-sm cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Leave</span>
            </button>
          </>
        }
      />

      <main className="relative z-10 animate-screen-in flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 2xl:px-16 pt-4">
        <h1 ref={headingRef} tabIndex={-1} className="sr-only focus:outline-none">
          Room lobby
        </h1>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Main Content */}
          <div className="lg:col-span-7 space-y-6">
            {/* Giant Ticket-Stub Room Code */}
            <section className="text-center lg:text-left space-y-4">
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                <StarburstSticker label="TICKET TO PLAY" bg="#FFD43B" textColor="#1F1F1F" />
                <MarkerAnnotation text="drop in the group chat" arrowDirection="down-left" />
                {room.config.contentLevel === 'MIXED' && (
                  <span className="inline-flex items-center rounded-full border-[3px] border-ink bg-tomato-bg px-3 py-1.5 font-mono text-xs font-extrabold uppercase tracking-wider text-ink shadow-[3px_3px_0_#1F1F1F]">
                    18+ ON
                  </span>
                )}
              </div>

              <div>
                <TicketStub className="-rotate-1 motion-reduce:rotate-0">
                  <span className="font-mono text-4xl sm:text-5xl font-extrabold tracking-[0.22em] text-ink">
                    {room.code}
                  </span>
                </TicketStub>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center lg:justify-start gap-3 pt-2">
                <ActionButton
                  variant="secondary"
                  onClick={handleCopy}
                  icon={
                    copied ? (
                      <Check className="h-4 w-4 stroke-[3]" />
                    ) : (
                      <Copy className="h-4 w-4 stroke-[2.5]" />
                    )
                  }
                >
                  {copied ? 'Copied!' : 'Copy code'}
                </ActionButton>
                <ActionButton
                  variant="primary"
                  onClick={() => actions.onShareInviteWhatsApp(room.code)}
                  icon={<Share2 className="h-4 w-4 stroke-[2.5]" />}
                >
                  Share on WhatsApp
                </ActionButton>
                <div className="lg:hidden">
                  <ActionButton
                    variant="ghost"
                    onClick={() => setHowToPlayOpen(true)}
                  >
                    How to play
                  </ActionButton>
                </div>
              </div>
            </section>

            {/* Players Sticker Slap Grid */}
            <GameCard
              surface="cream"
              label={`PLAYERS · ${activePlayers.length}/12`}
              isLive={true}
              padding="lg"
            >
              {room.players.length === 0 ? (
                <div className="rounded-[18px] border-[3px] border-dashed border-ink/35 bg-surface p-8 text-center flex flex-col items-center gap-3">
                  <Mascot mood="neutral" size="md" color="#FFD43B" />
                  <div className="space-y-1">
                    <p className="font-display font-extrabold text-lg text-ink">
                      Waiting for the slow ones…
                    </p>
                    <p className="text-sm font-semibold text-ink-muted">
                      Share code <span className="font-mono font-extrabold text-ink">{room.code}</span> so friends can join.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                  {room.players.map((player, idx) => {
                    const isMe = player.id === room.meId;
                    const tilt =
                      idx % 3 === 0
                        ? '-rotate-[2deg]'
                        : idx % 3 === 1
                          ? 'rotate-[1.5deg]'
                          : '-rotate-[0.5deg]';
                    return (
                      <div
                        key={player.id}
                        style={{ animationDelay: `${idx * 65}ms` }}
                        className={`animate-sticker-slap w-full max-w-[160px] mx-auto rounded-[18px] border-[3px] border-ink bg-surface p-3 shadow-[4px_4px_0_#1F1F1F] flex flex-col items-center text-center gap-2 ${tilt} motion-reduce:rotate-0`}
                      >
                        <Avatar
                          name={player.name}
                          color={player.color}
                          size="lg"
                          isHost={player.isHost}
                          disconnected={!player.connected}
                          onKick={
                            isHost && !isMe ? () => actions.onKick(player.id) : undefined
                          }
                        />
                        <div className="min-w-0 max-w-full">
                          <p className="font-display font-extrabold text-sm sm:text-base text-ink truncate">
                            {player.name}
                          </p>
                          {isMe ? (
                            <span className="inline-block rounded-full border border-ink bg-winner px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider text-ink">
                              you
                            </span>
                          ) : !player.connected ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-ink">
                              <WifiOff className="h-3 w-3" aria-hidden="true" />
                              <span>Offline</span>
                            </span>
                          ) : null}
                        </div>
                      </div>
                    );
                  })}

                  {/* Empty waiting sticker slots when under 3 players */}
                  {Array.from({ length: slotsNeeded }).map((_, slotIdx) => (
                    <div
                      key={`waiting-slot-${slotIdx}`}
                      className="w-full max-w-[160px] mx-auto rounded-[18px] border-[3px] border-dashed border-ink/35 bg-surface/70 p-3 min-h-[126px] flex flex-col items-center justify-center text-center gap-2"
                    >
                      <div className="h-12 w-12 rounded-full border-2 border-dashed border-ink/40 bg-cream flex items-center justify-center font-mono text-lg font-extrabold text-ink-muted">
                        ?
                      </div>
                      <span className="font-marker text-sm text-ink-muted">
                        waiting…
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Host mode chips + Start / Player waiting footer */}
              <div className="mt-6 pt-6 border-t-[3px] border-ink/15 space-y-5">
                {isHost ? (
                  <>
                    <div>
                      <span className="block font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-ink mb-2.5">
                        MENU · {room.config.rounds} ROUNDS · {room.config.stepSeconds}S CLOCK
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {room.config.modes.map((mId) => {
                          const meta = MODE_META[mId];
                          return (
                            <span
                              key={mId}
                              className={`inline-flex items-center gap-1.5 rounded-full border-2 border-ink px-3.5 py-1 text-xs font-extrabold text-ink shadow-[2px_2px_0_#1F1F1F] hover:rotate-2 transition-transform motion-reduce:hover:rotate-0 ${meta.tileBgClass}`}
                            >
                              <span>{meta.emoji}</span>
                              <span>{meta.name}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-2 flex flex-col sm:items-start">
                      <ActionButton
                        variant="primary"
                        disabled={!canStart}
                        onClick={actions.onStart}
                        icon={<Play className="h-5 w-5 fill-current" />}
                      >
                        Oya, start game
                      </ActionButton>
                      {!canStart && (
                        <p className="font-marker text-base text-ink">
                          Need at least 3 players to start.
                        </p>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-center gap-3 rounded-[16px] border-[3px] border-ink bg-surface px-5 py-4 shadow-[4px_4px_0_#1F1F1F]">
                    <Mascot mood="neutral" size="sm" color="#FFD43B" />
                    <span className="font-display font-extrabold text-base text-ink">
                      Waiting for the host…
                    </span>
                    <span className="inline-flex items-center gap-1" aria-hidden="true">
                      <span
                        className="h-2 w-2 rounded-full bg-ink animate-bounce-dot"
                        style={{ animationDelay: '0ms' }}
                      />
                      <span
                        className="h-2 w-2 rounded-full bg-ink animate-bounce-dot"
                        style={{ animationDelay: '160ms' }}
                      />
                      <span
                        className="h-2 w-2 rounded-full bg-ink animate-bounce-dot"
                        style={{ animationDelay: '320ms' }}
                      />
                    </span>
                  </div>
                )}
              </div>
            </GameCard>
          </div>

          {/* Right Persistent Side Panel */}
          <div className="lg:col-span-5">
            <GameSidePanel
              room={room}
              actions={actions}
              mobileOpen={mobileSheetOpen}
              onMobileClose={() => setMobileSheetOpen(false)}
            />
          </div>
        </div>
      </main>
      <HowToPlaySheet
        modes={room.config.modes}
        open={howToPlayOpen}
        onClose={() => setHowToPlayOpen(false)}
      />
    </div>
  );
};
