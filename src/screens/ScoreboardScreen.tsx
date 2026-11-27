import React, { useState } from 'react';
import { Crown, ReceiptText, RotateCcw, Users } from 'lucide-react';
import { ActionButton } from '../components/ActionButton';
import { Avatar } from '../components/Avatar';
import { GameCard } from '../components/GameCard';
import { GameSidePanel } from '../components/GameSidePanel';
import { HighlightPill } from '../components/HighlightPill';
import { Mascot } from '../components/stickers/Mascot';
import { ModePatternBg } from '../components/stickers/ModePatternBg';
import { TopNav } from '../components/TopNav';
import type { RoomActions, RoomView } from '../types';
import { triggerTap } from '../utils/haptics';

interface ScoreboardScreenProps {
  room: RoomView;
  actions: RoomActions;
  onOpenShareCard: () => void;
}

const PLAYER_AWARDS = [
  { label: '🎯 Mind Reader', bg: 'bg-mint-bg' },
  { label: '👀 Main Character', bg: 'bg-sky-bg' },
  { label: '🌶️ Pure Chaos', bg: 'bg-winner' },
  { label: '🤐 Silent Menace', bg: 'bg-pink-bg' },
  { label: '⚡ Speed Demon', bg: 'bg-tangerine-bg' },
  { label: '🤥 Certified Capper', bg: 'bg-cream' },
];

export const ScoreboardScreen: React.FC<ScoreboardScreenProps> = ({
  room,
  actions,
  onOpenShareCard,
}) => {
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const ranked = [...room.players].sort(
    (a, b) => (room.scores[b.id] ?? 0) - (room.scores[a.id] ?? 0)
  );

  const first = ranked[0];
  const second = ranked[1];
  const third = ranked[2];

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
              className="lg:hidden inline-flex items-center gap-1.5 rounded-full bg-winner border-2 border-ink px-3.5 py-1.5 text-xs font-extrabold text-ink shadow-[3px_3px_0_#1F1F1F] min-h-[44px] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent cursor-pointer"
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
                <h1 className="font-display font-extrabold text-[clamp(2.25rem,4vw+0.75rem,3.5rem)] leading-tight text-ink">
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

            {/* Full Leaderboard with an Award Sticker per Player */}
            <GameCard surface="cream" label="LEADERBOARD & AWARDS" isLive={false} padding="lg">
              {ranked.length === 0 ? (
                <p className="text-center text-sm font-bold text-ink-muted py-4">
                  No scores recorded yet.
                </p>
              ) : (
                <ul className="space-y-3">
                  {ranked.map((player, idx) => {
                    const score = room.scores[player.id] ?? 0;
                    const award = PLAYER_AWARDS[idx % PLAYER_AWARDS.length];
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
                            <span
                              className={`mt-0.5 inline-block rounded-full border border-ink px-2.5 py-0.5 text-[11px] font-extrabold text-ink ${award.bg}`}
                            >
                              {award.label}
                            </span>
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
                onClick={actions.onRematch}
                icon={<RotateCcw className="h-4 w-4 stroke-[2.5]" />}
              >
                Oya, run it back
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
