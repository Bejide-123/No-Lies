import React, { useEffect, useState } from 'react';
import { ArrowRight, RotateCcw, Sparkles, Users } from 'lucide-react';
import { ActionButton } from '../components/ActionButton';
import { Avatar } from '../components/Avatar';
import { EmojiReactionTray } from '../components/EmojiReactionTray';
import { GameCard } from '../components/GameCard';
import { GameSidePanel } from '../components/GameSidePanel';
import { TwoTruthsReveal } from '../components/reveals/TwoTruthsReveal';
import { WhoSaidItReveal } from '../components/reveals/WhoSaidItReveal';
import { VoidedReveal } from '../components/states/VoidedReveal';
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
  const isWhoSaidIt = result.modeId === 'WHO_SAID_IT';
  const isTwoTruths = result.modeId === 'TWO_TRUTHS';
  const hasFourBeatReveal = isWhoSaidIt || isTwoTruths;
  const finalBeat: 3 | 4 = hasFourBeatReveal ? 4 : 3;

  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  // New modes use four beats; existing modes keep the original three-beat reveal.
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const [beat, setBeat] = useState<1 | 2 | 3 | 4>(
    prefersReducedMotion ? finalBeat : 1
  );
  const [replaySeed, setReplaySeed] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      setBeat(finalBeat);
      return;
    }
    setBeat(1);
    const t1 = setTimeout(() => setBeat(2), hasFourBeatReveal ? 650 : 850);
    const t2 = setTimeout(
      () => setBeat(3),
      hasFourBeatReveal ? 1350 : 1750
    );
    const t3 = hasFourBeatReveal
      ? setTimeout(() => setBeat(4), 2250)
      : undefined;
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      if (t3) clearTimeout(t3);
    };
  }, [
    result.roundIndex,
    replaySeed,
    prefersReducedMotion,
    hasFourBeatReveal,
    finalBeat,
  ]);

  const meta = MODE_META[result.modeId];
  const isHost = room.meId === room.hostId;
  const isPredictTheGroup = result.modeId === 'PREDICT_THE_GROUP';
  const isThinkAlike = result.modeId === 'THINK_ALIKE';
  const isRankIt = result.modeId === 'RANK_IT';
  const isWhoKnowsWho = result.modeId === 'WHO_KNOWS_WHO';
  const isLieDetector = result.modeId === 'LIE_DETECTOR';
  const roundNum = String(result.roundIndex + 1).padStart(2, '0');

  const findPlayer = (id: string) => room.players.find((p) => p.id === id);
  const sortedTally = Object.entries(result.tally).sort(([, a], [, b]) => b - a);
  const maxVotes = Math.max(1, ...sortedTally.map(([, count]) => count));
  const groups = [...(result.groups ?? [])].sort(
    (a, b) => b.playerIds.length - a.playerIds.length
  );
  const resultTargetId =
    result.targetId ??
    room.round?.targetId ??
    room.round?.steps.find((step) => step.targetPlayerId)?.targetPlayerId;
  const answerTarget = resultTargetId ? findPlayer(resultTargetId) : undefined;
  const resultOptions =
    room.round?.steps[room.round.stepIndex]?.options ??
    room.round?.steps[0]?.options ??
    [];

  const topKey = result.winnerKeys[0] ?? sortedTally[0]?.[0];
  const topPlayer = topKey ? findPlayer(topKey) : undefined;
  const topVotes = topKey ? result.tally[topKey] ?? 0 : 0;
  const topLabel =
    topPlayer?.name ??
    (topKey === undefined ? undefined : resultOptions[Number(topKey)]) ??
    topKey;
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
              title={hasFourBeatReveal ? 'Replay 4-beat reveal' : 'Replay 3-beat reveal'}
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
              {!isWhoSaidIt && (
                <p className="font-display font-extrabold text-lg sm:text-xl text-ink mb-5 text-balance">
                  {result.prompt}
                </p>
              )}

              {/* BEAT 1: Drumroll with nervous mascot */}
              {beat === 1 && !hasFourBeatReveal && (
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

              {beat >= 2 && result.voided && (
                <VoidedReveal name={answerTarget?.name ?? 'The player'} />
              )}

              {/* BEAT 3: Winner Spotlight + Flat CSS Confetti */}
              {beat === 3 &&
                !isThinkAlike &&
                !isRankIt &&
                !isWhoKnowsWho &&
                !isLieDetector &&
                !isWhoSaidIt &&
                !isTwoTruths &&
                !result.voided && (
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
                    {topLabel},{' '}
                    <span className="inline-block rounded-full border-[3px] border-ink bg-surface px-4 py-0.5 text-ink shadow-[3px_3px_0_#1F1F1F] tabular-nums">
                      {topVotes} {topVotes === 1 ? 'vote' : 'votes'}
                    </span>
                  </h1>
                </div>
              )}

              {/* BEAT 2 & 3: Sequential Slamming Bar Chart */}
              {beat >= 2 &&
                !isThinkAlike &&
                !isRankIt &&
                !isWhoKnowsWho &&
                !isLieDetector &&
                !isWhoSaidIt &&
                !isTwoTruths &&
                !result.voided && (
                <div className="space-y-3.5 mb-6">
                  {sortedTally.map(([key, count], idx) => {
                    const player = findPlayer(key);
                    const isWinner = result.winnerKeys.includes(key);
                    const widthPct = Math.max(10, Math.round((count / maxVotes) * 100));
                    const label = player
                      ? player.name
                      : resultOptions[Number(key)] ?? `Option ${Number(key) + 1}`;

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

              {beat >= 2 &&
                isPredictTheGroup &&
                !result.voided &&
                (result.predictionHits?.length ?? 0) > 0 && (
                  <div className="mb-6 rounded-[18px] border-[3px] border-ink bg-mint-bg p-4 shadow-[4px_4px_0_#1F1F1F]">
                    <p className="mb-3 font-marker text-lg font-bold text-ink">
                      Read the room right:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {result.predictionHits?.map((playerId) => {
                        const player = findPlayer(playerId);
                        return (
                          <div
                            key={playerId}
                            className="flex flex-wrap items-center gap-2 rounded-full border-2 border-ink bg-surface px-2.5 py-1.5"
                          >
                            {player && (
                              <Avatar
                                name={player.name}
                                color={player.color}
                                size="xs"
                              />
                            )}
                            <span className="font-bold text-ink">
                              {player?.name ?? playerId}
                            </span>
                            <span className="rounded-full border-2 border-ink bg-winner px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wide text-ink">
                              Predicted it 🔮
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

              {beat >= 2 && isThinkAlike && !result.voided && (
                <div className="mb-6 space-y-3">
                  {groups.length === 0 && (
                    <div className="rounded-[18px] border-[3px] border-ink bg-pink-bg px-5 py-4 text-center font-display text-xl font-extrabold text-ink shadow-[4px_4px_0_#1F1F1F]">
                      No matches 😭
                    </div>
                  )}
                  {groups.map((group, index) => {
                    const matched = group.playerIds.length >= 2;
                    return (
                      <div
                        key={`${group.answer}-${index}`}
                        className={`rounded-[18px] border-[3px] border-ink px-4 py-3 shadow-[4px_4px_0_#1F1F1F] ${
                          matched ? 'bg-winner' : 'bg-surface'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <p className="font-display text-lg font-extrabold text-ink">
                            &ldquo;{group.answer}&rdquo;
                          </p>
                          <span className="shrink-0 rounded-full border-2 border-ink bg-surface px-2.5 py-1 font-mono text-xs font-extrabold text-ink">
                            {group.playerIds.length}{' '}
                            {group.playerIds.length === 1 ? 'player' : 'players'}
                          </span>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {group.playerIds.map((playerId) => {
                            const player = findPlayer(playerId);
                            return (
                              <span
                                key={playerId}
                                className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-surface px-2.5 py-1.5 text-sm font-bold text-ink"
                              >
                                {player && (
                                  <Avatar
                                    name={player.name}
                                    color={player.color}
                                    size="xs"
                                  />
                                )}
                                {player?.name ?? playerId}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                  {groups.length > 0 &&
                    !groups.some((group) => group.playerIds.length >= 2) && (
                      <div className="rounded-[18px] border-[3px] border-ink bg-pink-bg px-5 py-3 text-center font-display text-lg font-extrabold text-ink shadow-[4px_4px_0_#1F1F1F]">
                        No matches 😭
                      </div>
                    )}
                </div>
              )}

              {beat >= 2 && isRankIt && !result.voided && (
                <ol className="mb-6 space-y-3">
                  {result.winnerKeys.map((optionKey, position) => {
                    const optionIndex = Number(optionKey);
                    const average = result.rankAverages?.[optionKey];
                    return (
                      <li
                        key={optionKey}
                        className={`flex items-center justify-between gap-3 rounded-[18px] border-[3px] border-ink px-4 py-3 shadow-[4px_4px_0_#1F1F1F] ${
                          position === 0 ? 'bg-winner' : 'bg-surface'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-cream font-mono text-sm font-extrabold text-ink">
                            #{position + 1}
                          </span>
                          <span className="font-display font-extrabold text-ink">
                            {resultOptions[optionIndex] ?? `Option ${optionIndex + 1}`}
                          </span>
                        </div>
                        <span className="shrink-0 rounded-full border-2 border-ink bg-surface px-2.5 py-1 font-mono text-xs font-extrabold text-ink">
                          Avg. {typeof average === 'number' ? average.toFixed(1) : '—'}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              )}

              {beat >= 2 && isWhoKnowsWho && !result.voided && (
                <div className="mb-6 space-y-3">
                  {result.targetAnswer !== undefined && (
                    <div className="rounded-[18px] border-[3px] border-ink bg-winner px-4 py-3 shadow-[4px_4px_0_#1F1F1F]">
                      <p className="font-marker text-base text-ink">
                        The real answer{answerTarget ? ` from ${answerTarget.name}` : ''}
                      </p>
                      <p className="mt-1 font-display text-xl font-extrabold text-ink">
                        &ldquo;{result.targetAnswer}&rdquo;
                      </p>
                    </div>
                  )}
                  {(result.guesses ?? []).map((guess, index) => {
                    const player = findPlayer(guess.playerId);
                    return (
                      <div
                        key={`${guess.playerId}-${index}`}
                        className={`flex items-center justify-between gap-3 rounded-[18px] border-[3px] border-ink px-4 py-3 shadow-[4px_4px_0_#1F1F1F] ${
                          guess.correct ? 'bg-mint-bg' : 'bg-surface'
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          {player && (
                            <Avatar
                              name={player.name}
                              color={player.color}
                              size="xs"
                            />
                          )}
                          <span className="font-bold text-ink">
                            {player?.name ?? guess.playerId}
                          </span>
                          <span className="truncate font-display font-extrabold text-ink">
                            &ldquo;{guess.text}&rdquo;
                          </span>
                        </div>
                        <span className="shrink-0 rounded-full border-2 border-ink bg-surface px-2.5 py-1 font-mono text-xs font-extrabold text-ink">
                          {guess.correct ? '+2' : 'Miss'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {beat >= 2 && isLieDetector && result.liar && !result.voided && (
                <div className="mb-6 space-y-3">
                  <div className="rounded-[18px] border-[3px] border-ink bg-winner px-4 py-5 text-center shadow-[4px_4px_0_#1F1F1F]">
                    <p className="font-marker text-base text-ink">
                      {answerTarget
                        ? `${answerTarget.name} claimed`
                        : 'The hot-seat player claimed'}
                    </p>
                    <p className="mt-2 break-words font-display text-xl font-extrabold text-ink">
                      &ldquo;{result.liar.claim}&rdquo;
                    </p>
                    <span
                      className={`mt-4 inline-block -rotate-3 rounded-[12px] border-[4px] border-ink px-5 py-1 font-display text-3xl font-extrabold tracking-wider shadow-[3px_3px_0_#1F1F1F] ${
                        result.liar.honest ? 'bg-mint-bg' : 'bg-tomato-bg text-white'
                      }`}
                    >
                      {result.liar.honest ? 'TRUTH' : 'LIE'}
                    </span>
                    <p className="mt-2 font-bold text-ink">
                      {answerTarget?.name ?? 'The hot-seat player'} was{' '}
                      {result.liar.honest ? 'telling the truth' : 'lying'}.
                    </p>
                  </div>
                  <div className="rounded-[18px] border-[3px] border-ink bg-surface px-4 py-3 shadow-[4px_4px_0_#1F1F1F]">
                    <p className="mb-3 font-marker text-lg font-bold text-ink">
                      The table&apos;s verdict
                    </p>
                    {[
                      { key: '0', label: 'Truth votes', count: result.tally['0'] ?? 0 },
                      { key: '1', label: 'Lie votes', count: result.tally['1'] ?? 0 },
                    ].map(({ key, label, count }) => {
                      const total = (result.tally['0'] ?? 0) + (result.tally['1'] ?? 0);
                      const width = total === 0 ? 0 : Math.round((count / total) * 100);
                      return (
                        <div key={key} className="mb-3 last:mb-0">
                          <div className="mb-1 flex justify-between gap-3 text-sm font-extrabold text-ink">
                            <span>{label}</span>
                            <span className="font-mono">{count}</span>
                          </div>
                          <div className="h-5 overflow-hidden rounded-full border-2 border-ink bg-cream">
                            <div
                              className={`h-full ${key === '0' ? 'bg-mint-bg' : 'bg-tomato-bg'}`}
                              style={{ width: `${width}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {[
                    { label: 'Smelled it 👃', playerIds: result.liar.correctIds },
                    { label: 'Fooled 🤡', playerIds: result.liar.fooledIds },
                  ].map(({ label, playerIds }) => (
                    <div
                      key={label}
                      className="rounded-[18px] border-[3px] border-ink bg-surface px-4 py-3 shadow-[4px_4px_0_#1F1F1F]"
                    >
                      <p className="mb-2 font-marker text-base text-ink">
                        {label}
                      </p>
                      {playerIds.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {playerIds.map((playerId) => {
                            const player = findPlayer(playerId);
                            return (
                              <span
                                key={playerId}
                                className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-cream px-2.5 py-1.5 text-sm font-bold text-ink"
                              >
                                {player && (
                                  <Avatar
                                    name={player.name}
                                    color={player.color}
                                    size="xs"
                                  />
                                )}
                                {player?.name ?? playerId}
                              </span>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-sm font-bold text-ink-muted">Nobody</p>
                      )}
                    </div>
                  ))}
                  {answerTarget && (
                    <div className="flex items-center justify-between rounded-[16px] border-2 border-ink bg-cream px-4 py-3 shadow-[3px_3px_0_#1F1F1F]">
                      <span className="font-bold text-ink">
                        {answerTarget.name}&apos;s points
                      </span>
                      <span className="rounded-full border-2 border-ink bg-winner px-3 py-1 font-mono font-extrabold text-ink">
                        +{result.scoreDelta[answerTarget.id] ?? 0}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {isWhoSaidIt && !result.voided && (
                <WhoSaidItReveal room={room} result={result} beat={beat} />
              )}

              {isTwoTruths && !result.voided && (
                <TwoTruthsReveal
                  room={room}
                  result={result}
                  statements={resultOptions}
                  beat={beat}
                />
              )}

              {/* Optional Scale / Texts extras */}
              {beat === 3 && result.scale && !result.voided && (
                <div className="mb-5 rounded-[16px] border-2 border-ink bg-surface px-4 py-3 flex items-center justify-between shadow-[3px_3px_0_#1F1F1F]">
                  <span className="text-sm sm:text-base font-bold text-ink">
                    Room average
                  </span>
                  <span className="font-mono text-lg font-extrabold text-ink tabular-nums">
                    {result.scale.average.toFixed(1)} / 5.0
                  </span>
                </div>
              )}

              {beat === 3 &&
                result.texts &&
                result.texts.length > 0 &&
                !hasFourBeatReveal &&
                !result.voided && (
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
              {beat === finalBeat &&
                result.votesForMe !== undefined &&
                !result.voided && (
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

              {beat === finalBeat && !result.voided && (
                <div className="mb-5 flex items-center justify-between rounded-[16px] border-[3px] border-ink bg-mint-bg px-4 py-3 shadow-[3px_3px_0_#1F1F1F]">
                  <span className="font-display font-extrabold text-ink">Your points this round</span>
                  <span className="rounded-full border-2 border-ink bg-surface px-3 py-1 font-mono text-lg font-extrabold text-ink">
                    +{result.scoreDelta[room.meId] ?? 0}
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
