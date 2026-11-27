import React, { useEffect, useState } from 'react';
import { ArrowRight, RotateCcw, Sparkles, Users } from 'lucide-react';
import { ActionButton } from '../components/ActionButton';
import { Avatar } from '../components/Avatar';
import { EmojiReactionTray } from '../components/EmojiReactionTray';
import { GameCard } from '../components/GameCard';
import { GameSidePanel } from '../components/GameSidePanel';
import { StarburstSticker } from '../components/stickers/DecorativeStickers';
import { Mascot } from '../components/stickers/Mascot';
import { ModePatternBg } from '../components/stickers/ModePatternBg';
import { TopNav } from '../components/TopNav';
import { MODE_META } from '../theme/modes';
import type { ScreenProps } from '../types';
import { triggerTap } from '../utils/haptics';

const CONFETTI_PIECES = [
  { left: '8%', delay: '0ms', color: '#FFD43B', shape: 'square' },
  { left: '18%', delay: '220ms', color: '#FF5A4F', shape: 'circle' },
  { left: '28%', delay: '90ms', color: '#7DE0B0', shape: 'square' },
  { left: '42%', delay: '340ms', color: '#FF8FC7', shape: 'circle' },
  { left: '58%', delay: '140ms', color: '#1FA3E0', shape: 'square' },
  { left: '72%', delay: '280ms', color: '#FF8A3D', shape: 'circle' },
  { left: '84%', delay: '60ms', color: '#FFD43B', shape: 'square' },
  { left: '92%', delay: '380ms', color: '#27B5A8', shape: 'circle' },
];

export const RevealScreen: React.FC<ScreenProps> = ({ room, actions }) => {
  const result = room.lastResult;
  if (!result) return null;

  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  // 3-beat reveal state machine: 1 = drumroll, 2 = bars slam, 3 = winner + confetti
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const [beat, setBeat] = useState<1 | 2 | 3>(prefersReducedMotion ? 3 : 1);
  const [replaySeed, setReplaySeed] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      setBeat(3);
      return;
    }
    setBeat(1);
    const t1 = setTimeout(() => setBeat(2), 850);
    const t2 = setTimeout(() => setBeat(3), 1750);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [result.roundIndex, replaySeed, prefersReducedMotion]);

  const meta = MODE_META[result.modeId];
  const isHost = room.meId === room.hostId;
  const roundNum = String(result.roundIndex + 1).padStart(2, '0');

  const findPlayer = (id: string) => room.players.find((p) => p.id === id);
  const sortedTally = Object.entries(result.tally).sort(([, a], [, b]) => b - a);
  const maxVotes = Math.max(1, ...sortedTally.map(([, count]) => count));

  const topKey = result.winnerKeys[0] ?? sortedTally[0]?.[0];
  const topPlayer = topKey ? findPlayer(topKey) : undefined;
  const topVotes = topKey ? result.tally[topKey] ?? 0 : 0;

  return (
    <div
      className={`relative min-h-[100dvh] ${meta.bgClass} text-ink flex flex-col overflow-x-clip pb-[max(2.5rem,env(safe-area-inset-bottom))]`}
    >
      <ModePatternBg pattern={meta.pattern} />
      <TopNav
        leftLabel="No Lies!"
        maxWidth="5xl"
        rightSlot={
          <>
            <button
              type="button"
              onClick={() => {
                triggerTap();
                setReplaySeed((s) => s + 1);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-surface border-2 border-ink px-3 py-1.5 text-xs font-extrabold text-ink shadow-[3px_3px_0_#1F1F1F] hover:bg-winner focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent min-h-[40px] cursor-pointer"
              title="Replay 3-beat reveal"
            >
              <RotateCcw className="h-3.5 w-3.5 stroke-[2.5]" />
              <span className="hidden sm:inline">Replay</span>
            </button>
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
          {/* Left Main Reveal Column */}
          <div className="lg:col-span-7 space-y-5">
            <GameCard
              tilt="right"
              surface="cream"
              label={`ROUND ${roundNum}/${room.totalRounds} · RECEIPTS OUT`}
              isLive={true}
              padding="lg"
              className={beat === 2 ? 'animate-screen-shake' : ''}
            >
              {/* Prompt */}
              <p className="font-display font-extrabold text-lg sm:text-xl text-ink mb-5 text-balance">
                {result.prompt}
              </p>

              {/* BEAT 1: Drumroll with nervous mascot */}
              {beat === 1 && (
                <div className="rounded-[20px] border-[3px] border-ink bg-surface p-8 text-center shadow-[4px_4px_0_#1F1F1F] flex flex-col items-center gap-4 my-4">
                  <Mascot mood="nervous" size="lg" color="#FFD43B" />
                  <p className="font-display font-extrabold text-2xl sm:text-3xl text-ink">
                    Counting the receipts
                    <span className="inline-flex items-center gap-1 ml-2" aria-hidden="true">
                      <span className="h-2.5 w-2.5 rounded-full bg-ink animate-bounce-dot" style={{ animationDelay: '0ms' }} />
                      <span className="h-2.5 w-2.5 rounded-full bg-ink animate-bounce-dot" style={{ animationDelay: '150ms' }} />
                      <span className="h-2.5 w-2.5 rounded-full bg-ink animate-bounce-dot" style={{ animationDelay: '300ms' }} />
                    </span>
                  </p>
                  <p className="font-marker text-lg text-ink-muted">
                    no take-backs now!
                  </p>
                </div>
              )}

              {/* BEAT 3: Winner Spotlight + Flat CSS Confetti */}
              {beat === 3 && (
                <div className="relative overflow-hidden flex flex-col items-center text-center py-6 px-5 rounded-[20px] bg-winner border-[3px] border-ink shadow-[5px_5px_0_#1F1F1F] mb-6">
                  {/* Flat solid CSS confetti */}
                  {!prefersReducedMotion && (
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-full overflow-hidden" aria-hidden="true">
                      {CONFETTI_PIECES.map((c, idx) => (
                        <span
                          key={idx}
                          style={{
                            left: c.left,
                            animationDelay: c.delay,
                            backgroundColor: c.color,
                          }}
                          className={`animate-confetti absolute -top-3 h-3 w-3 border-2 border-ink ${
                            c.shape === 'circle' ? 'rounded-full' : 'rounded-[2px]'
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  <div className="relative z-10 flex items-center justify-center gap-3">
                    {topPlayer && (
                      <div className="animate-winner-jump">
                        <Avatar
                          name={topPlayer.name}
                          color={topPlayer.color}
                          size="2xl"
                          isHost={topPlayer.isHost}
                        />
                      </div>
                    )}
                    <Mascot
                      mood="shocked"
                      size="sm"
                      color="#FFFFFF"
                      className="rotate-6 motion-reduce:rotate-0"
                    />
                  </div>

                  <div className="relative z-10 mt-4">
                    <StarburstSticker label="WINNER" bg="#FF5A4F" className="-rotate-2" />
                  </div>

                  <h1 className="relative z-10 mt-3 font-display font-extrabold text-[clamp(2rem,3.8vw+0.75rem,3rem)] leading-tight text-ink">
                    {topPlayer ? topPlayer.name : topKey},{' '}
                    <span className="inline-block rounded-full border-[3px] border-ink bg-surface px-4 py-0.5 text-ink shadow-[3px_3px_0_#1F1F1F] tabular-nums">
                      {topVotes} {topVotes === 1 ? 'vote' : 'votes'}
                    </span>
                  </h1>
                </div>
              )}

              {/* BEAT 2 & 3: Sequential Slamming Bar Chart */}
              {beat >= 2 && (
                <div className="space-y-3.5 mb-6">
                  {sortedTally.map(([key, count], idx) => {
                    const player = findPlayer(key);
                    const isWinner = result.winnerKeys.includes(key);
                    const widthPct = Math.max(10, Math.round((count / maxVotes) * 100));
                    const label = player ? player.name : `Option ${Number(key) + 1}`;

                    return (
                      <div key={key} className="space-y-1.5">
                        <div className="flex items-center justify-between gap-3 text-sm sm:text-base font-bold">
                          <div className="flex items-center gap-2.5 min-w-0">
                            {player && (
                              <Avatar name={player.name} color={player.color} size="xs" />
                            )}
                            <span className="truncate font-display font-extrabold text-ink">
                              {label}
                              {player?.id === room.meId ? ' · you' : ''}
                            </span>
                          </div>
                          <span className="font-mono text-sm font-extrabold tabular-nums text-ink shrink-0">
                            {count}
                          </span>
                        </div>

                        <div className="h-6 w-full rounded-full bg-surface border-[2.5px] border-ink overflow-hidden p-0.5">
                          <div
                            style={{
                              width: `${widthPct}%`,
                              animationDelay: `${idx * 130}ms`,
                            }}
                            className={`animate-bar-slam h-full rounded-full ${
                              isWinner ? 'bg-winner border-r-2 border-ink' : 'bg-sky-bg'
                            }`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Optional Scale / Texts extras */}
              {beat === 3 && result.scale && (
                <div className="mb-5 rounded-[16px] border-2 border-ink bg-surface px-4 py-3 flex items-center justify-between shadow-[3px_3px_0_#1F1F1F]">
                  <span className="text-sm sm:text-base font-bold text-ink">
                    Room average
                  </span>
                  <span className="font-mono text-lg font-extrabold text-ink tabular-nums">
                    {result.scale.average.toFixed(1)} / 5.0
                  </span>
                </div>
              )}

              {beat === 3 && result.texts && result.texts.length > 0 && (
                <div className="mb-5 space-y-2.5">
                  {result.texts.map((item, i) => {
                    const author = item.authorId ? findPlayer(item.authorId) : undefined;
                    return (
                      <div
                        key={i}
                        className="rounded-[16px] border-2 border-ink bg-surface px-4 py-3 text-base font-bold text-ink shadow-[3px_3px_0_#1F1F1F]"
                      >
                        <p>&ldquo;{item.text}&rdquo;</p>
                        {author && (
                          <p className="mt-1 font-mono text-xs font-extrabold text-accent-text">
                            — {author.name}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Personal "Who voted for you" sticker */}
              {beat === 3 && result.votesForMe !== undefined && (
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[18px] border-[3px] border-ink bg-pink-bg px-4 py-3 shadow-[4px_4px_0_#1F1F1F] -rotate-[0.5deg] motion-reduce:rotate-0">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-ink shrink-0 stroke-[2.5]" />
                    <span className="font-marker text-lg text-ink">
                      just for your eyes:
                    </span>
                  </div>
                  <span className="rounded-full border-2 border-ink bg-surface px-3.5 py-1 font-mono text-xs sm:text-sm font-extrabold text-ink">
                    {result.votesForMe} {result.votesForMe === 1 ? 'person' : 'people'} picked YOU 😳
                  </span>
                </div>
              )}

              {/* Mobile Reaction Tray */}
              <div className="lg:hidden">
                <EmojiReactionTray
                  reactions={room.reactions}
                  onReact={actions.onReact}
                />
              </div>
            </GameCard>

            {/* Host Next Question CTA */}
            <div className="pt-1 flex flex-col sm:flex-row sm:items-center">
              {isHost ? (
                <ActionButton
                  variant="primary"
                  onClick={actions.onNext}
                  icon={<ArrowRight className="h-5 w-5 stroke-[2.5]" />}
                >
                  Oya, next question
                </ActionButton>
              ) : (
                <div className="w-full sm:w-auto inline-flex items-center justify-center gap-3 rounded-full border-[3px] border-ink bg-surface px-6 py-3.5 shadow-[4px_4px_0_#1F1F1F]">
                  <span className="font-display font-extrabold text-sm sm:text-base text-ink">
                    Waiting for host…
                  </span>
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-ink animate-bounce-dot" style={{ animationDelay: '0ms' }} />
                    <span className="h-2 w-2 rounded-full bg-ink animate-bounce-dot" style={{ animationDelay: '160ms' }} />
                    <span className="h-2 w-2 rounded-full bg-ink animate-bounce-dot" style={{ animationDelay: '320ms' }} />
                  </span>
                </div>
              )}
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
