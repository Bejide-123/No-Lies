import React, { useState } from 'react';
import { ArrowLeft, Crown, ReceiptText, Users } from 'lucide-react';
import { ActionButton } from '../components/ActionButton';
import { Avatar } from '../components/Avatar';
import { GameCard } from '../components/GameCard';
import { GameSidePanel } from '../components/GameSidePanel';
import { HighlightPill } from '../components/HighlightPill';
import { Mascot } from '../components/stickers/Mascot';
import { ModePatternBg } from '../components/stickers/ModePatternBg';
import { TopNav } from '../components/TopNav';
import { computeSummaryAwards } from '../lib/awards';
import { usePhaseHeadingFocus } from '../lib/usePhaseHeadingFocus';
import type { RoomActions, RoomView } from '../types';
import { triggerTap } from '../utils/haptics';

interface ScoreboardScreenProps {
  room: RoomView;
  actions: RoomActions;
  onOpenShareCard: () => void;
}

const AWARD_CARD_BACKGROUNDS = ['bg-winner', 'bg-mint-bg', 'bg-sky-bg', 'bg-pink-bg'] as const;

export const ScoreboardScreen: React.FC<ScoreboardScreenProps> = ({
  room,
  actions,
  onOpenShareCard,
}) => {
  const headingRef = usePhaseHeadingFocus();
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const ranked = [...room.players].sort(
    (a, b) => (room.scores[b.id] ?? 0) - (room.scores[a.id] ?? 0)
  );

  const first = ranked[0];
  const second = ranked[1];
  const third = ranked[2];
  const awards = computeSummaryAwards(room.history, room.scores, room.players);

  return (
    <div className="relative min-h-[100dvh] bg-tangerine-bg text-ink flex flex-col overflow-x-clip pb-[max(3rem,env(safe-area-inset-bottom))]">
      <ModePatternBg pattern="star" />
      <TopNav
        leftLabel="No Lies!"
        maxWidth="5xl"
        rightSlot={
          <>
            <span className="font-mono text-xs font-extrabold uppercase tracking-wider bg-surface rounded-full px-3.5 py-2 border-2 border-ink shadow-[3px_3px_0_#1F1F1F]">
              Final Scores
            </span>
            <button
              type="button"
              onClick={() => {
                triggerTap();
                setMobileSheetOpen(true);
              }}
              className="lg:hidden inline-flex min-h-[52px] items-center gap-1.5 rounded-full border-2 border-ink bg-winner px-3.5 py-1.5 text-xs font-extrabold text-ink shadow-[3px_3px_0_#1F1F1F] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent cursor-pointer"
            >
              <Users className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>{room.players.length}</span>
            </button>
          </>
        }
      />

      <main className="relative z-10 animate-screen-in flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 2xl:px-16 pt-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Main Scoreboard Column */}
          <div className="lg:col-span-7 space-y-6">
            {/* Title + Smug Mascot */}
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-2">
                <h1 ref={headingRef} tabIndex={-1} className="font-display font-extrabold text-[clamp(2.25rem,4vw+0.75rem,3.5rem)] leading-tight text-ink focus:outline-none">
                  Final{' '}
                  <span className="inline-block -rotate-2 motion-reduce:rotate-0">
                    <HighlightPill bg="lemon">receipts</HighlightPill>
                  </span>
                </h1>
                <p className="text-base sm:text-lg font-bold text-ink">
                  Room {room.code} · {room.totalRounds} rounds survived
                </p>
              </div>
              <Mascot mood="smug" size="md" color="#FFFFFF" className="-rotate-3 motion-reduce:rotate-0" />
            </div>

            {/* Flat Coloured Block Podium */}
            {ranked.length >= 3 && first && second && third && (
              <section
                aria-label="Top 3 Podium"
                className="grid grid-cols-3 items-end gap-2.5 sm:gap-4 pt-2 px-1"
              >
                {/* 2nd Place */}
                <div className="flex flex-col items-center text-center">
                  <Avatar name={second.name} color={second.color} size="md" />
                  <p className="mt-2 font-display font-extrabold text-sm sm:text-base text-ink truncate max-w-full">
                    {second.name}
                  </p>
                  <span className="font-mono text-xs font-extrabold tabular-nums text-ink mb-2">
                    {room.scores[second.id] ?? 0}
                  </span>
                  <div className="w-full h-24 rounded-t-[18px] bg-sky-bg border-[3px] border-ink shadow-[4px_4px_0_#1F1F1F] flex flex-col items-center justify-center">
                    <span className="font-display font-extrabold text-3xl text-ink">2</span>
                  </div>
                </div>

                {/* 1st Place */}
                <div className="flex flex-col items-center text-center">
                  <div className="mb-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-winner border-[2.5px] border-ink shadow-[2px_2px_0_#1F1F1F]">
                    <Crown className="h-4 w-4 text-ink stroke-[2.5]" />
                  </div>
                  <Avatar name={first.name} color={first.color} size="lg" />
                  <p className="mt-2 font-display font-extrabold text-base sm:text-lg text-ink truncate max-w-full">
                    {first.name}
                  </p>
                  <span className="font-mono text-sm font-extrabold tabular-nums text-ink mb-2">
                    {room.scores[first.id] ?? 0}
                  </span>
                  <div className="w-full h-32 rounded-t-[18px] bg-winner border-[3px] border-ink shadow-[5px_5px_0_#1F1F1F] flex flex-col items-center justify-center">
                    <span className="font-display font-extrabold text-4xl text-ink">1</span>
                  </div>
                </div>

                {/* 3rd Place */}
                <div className="flex flex-col items-center text-center">
                  <Avatar name={third.name} color={third.color} size="md" />
                  <p className="mt-2 font-display font-extrabold text-sm sm:text-base text-ink truncate max-w-full">
                    {third.name}
                  </p>
                  <span className="font-mono text-xs font-extrabold tabular-nums text-ink mb-2">
                    {room.scores[third.id] ?? 0}
                  </span>
                  <div className="w-full h-20 rounded-t-[18px] bg-pink-bg border-[3px] border-ink shadow-[4px_4px_0_#1F1F1F] flex flex-col items-center justify-center">
                    <span className="font-display font-extrabold text-3xl text-ink">3</span>
                  </div>
                </div>
              </section>
            )}

            {awards.length > 0 && (
              <section aria-labelledby="summary-awards-title" className="space-y-3">
                <h2
                  id="summary-awards-title"
                  className="font-display text-2xl font-extrabold text-ink"
                >
                  Awards
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {awards.map((award, index) => (
                    <article
                      key={award.id}
                      className={`min-w-0 rounded-[18px] border-[3px] border-ink p-4 shadow-[4px_4px_0_#1F1F1F] ${
                        AWARD_CARD_BACKGROUNDS[index]
                      } ${index % 2 === 0 ? '-rotate-1' : 'rotate-1'} motion-reduce:rotate-0`}
                    >
                      <div className="mb-3 flex items-center gap-2">
                        <span aria-hidden="true" className="text-2xl">
                          {award.emoji}
                        </span>
                        <h3 className="min-w-0 break-words font-display text-lg font-extrabold text-ink">
                          {award.title}
                        </h3>
                      </div>
                      <ul className="mb-3 flex min-w-0 flex-wrap items-center gap-2">
                        {award.playerIds.slice(0, 3).map((playerId) => {
                          const winner = room.players.find((player) => player.id === playerId);
                          if (!winner) return null;
                          return (
                            <li
                              key={winner.id}
                              className="inline-flex min-w-0 max-w-full items-center gap-2 rounded-full border-2 border-ink bg-surface px-2 py-1"
                            >
                              <Avatar name={winner.name} color={winner.color} size="xs" />
                              <span className="min-w-0 break-words text-sm font-extrabold text-ink">
                                {winner.name}
                              </span>
                            </li>
                          );
                        })}
                        {award.playerIds.length > 3 && (
                          <li className="rounded-full border-2 border-ink bg-surface px-3 py-2 text-sm font-extrabold text-ink">
                            +{award.playerIds.length - 3} more
                          </li>
                        )}
                      </ul>
                      <p className="break-words font-mono text-sm font-extrabold text-ink">
                        {award.description}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {/* Full leaderboard */}
            <GameCard surface="cream" label="LEADERBOARD" isLive={false} padding="lg">
              {ranked.length === 0 ? (
                <p className="text-center text-sm font-bold text-ink-muted py-4">
                  No scores recorded yet.
                </p>
              ) : (
                <ul className="space-y-3">
                  {ranked.map((player, idx) => {
                    const score = room.scores[player.id] ?? 0;
                    const isLeader = idx === 0;
                    return (
                      <li
                        key={player.id}
                        className={`rounded-[16px] border-2 border-ink p-3 flex flex-wrap items-center justify-between gap-3 shadow-[3px_3px_0_#1F1F1F] ${
                          isLeader ? 'bg-winner' : 'bg-surface'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-cream font-mono text-xs font-extrabold text-ink">
                            #{idx + 1}
                          </span>
                          <Avatar name={player.name} color={player.color} size="sm" />
                          <div className="min-w-0">
                            <p className="font-display font-extrabold text-base text-ink truncate">
                              {player.name}
                              {player.id === room.meId ? ' · you' : ''}
                            </p>
                          </div>
                        </div>
                        <span className="font-display font-extrabold text-2xl tabular-nums text-ink shrink-0">
                          {score}
                          <span className="font-mono text-xs font-bold ml-1">pts</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </GameCard>

            {/* Bottom Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <ActionButton
                variant="primary"
                onClick={actions.onReturnToLobby}
                icon={<ArrowLeft className="h-4 w-4 stroke-[2.5]" />}
              >
                Back to lobby
              </ActionButton>
              <ActionButton
                variant="secondary"
                onClick={onOpenShareCard}
                icon={<ReceiptText className="h-4 w-4 stroke-[2.5]" />}
              >
                Print party receipt
              </ActionButton>
            </div>
          </div>

          {/* Right Persistent Side Panel */}
          <div className="lg:col-span-5">
            <GameSidePanel
              room={room}
              actions={actions}
              showReactions={true}
              mobileOpen={mobileSheetOpen}
              onMobileClose={() => setMobileSheetOpen(false)}
            />
          </div>
        </div>
      </main>
    </div>
  );
};
