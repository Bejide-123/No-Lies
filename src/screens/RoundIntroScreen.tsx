import React from 'react';
import { ArrowRight, SkipForward } from 'lucide-react';
import { ActionButton } from '../components/ActionButton';
import { GameCard } from '../components/GameCard';
import { HighlightPill } from '../components/HighlightPill';
import { MarkerAnnotation, SparkleSticker } from '../components/stickers/DecorativeStickers';
import { Mascot } from '../components/stickers/Mascot';
import { ModePatternBg } from '../components/stickers/ModePatternBg';
import { TopNav } from '../components/TopNav';
import { MODE_META } from '../theme/modes';
import { MODE_META as MODE_INFO } from '../lib/modeMeta';
import { usePhaseHeadingFocus } from '../lib/usePhaseHeadingFocus';
import type { ScreenProps } from '../types';

export const RoundIntroScreen: React.FC<ScreenProps> = ({ room, actions }) => {
  const headingRef = usePhaseHeadingFocus();
  const round = room.round;
  if (!round) return null;

  const meta = MODE_META[round.modeId];
  const modeInfo = MODE_INFO[round.modeId];
  const isHotSeatMode =
    round.modeId === 'LIE_DETECTOR' || round.modeId === 'WHO_KNOWS_WHO';
  const publicTargetId =
    round.modeId === 'TWO_TRUTHS'
      ? round.targetId ?? round.steps[0]?.targetPlayerId
      : undefined;
  const hotSeatPlayer = isHotSeatMode && round.targetId
    ? room.players.find((player) => player.id === round.targetId)
    : undefined;
  const twoTruthsAuthor = publicTargetId
    ? room.players.find((player) => player.id === publicTargetId)
    : undefined;
  const firstAppearance = !room.history.some(
    (result) => result.modeId === round.modeId
  );
  const isHost = room.meId === room.hostId;
  const roundNum = String(round.index + 1).padStart(2, '0');

  return (
    <div
      className={`relative min-h-[100dvh] ${meta.bgClass} text-ink flex flex-col overflow-x-clip pb-[max(2.5rem,env(safe-area-inset-bottom))]`}
    >
      <ModePatternBg pattern={meta.pattern} />
      <TopNav
        leftLabel="No Lies!"
        maxWidth="5xl"
        rightSlot={
          <span className="rounded-full border-2 border-ink bg-surface px-3.5 py-1.5 font-mono text-xs font-extrabold uppercase tracking-wider shadow-[3px_3px_0_#1F1F1F]">
            Room {room.code}
          </span>
        }
      />

      <main className="relative z-10 animate-screen-in flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 2xl:px-16 flex flex-col items-center justify-center py-6">
        <div className="relative w-full max-w-2xl">
          <SparkleSticker
            color="#FFFFFF"
            size={44}
            className="hidden sm:block absolute -top-5 -right-4 z-20 rotate-12"
          />

          <GameCard
            tilt="left"
            surface="cream"
            label={`ROUND ${roundNum} OF ${room.totalRounds}`}
            isLive={true}
            padding="lg"
            className="w-full text-center"
          >
            <div className="py-3 sm:py-5 space-y-6">
              {/* Oversized round numeral + Mascot */}
              <div className="flex items-center justify-center gap-4">
                <span className="font-display font-extrabold text-[clamp(3.25rem,6vw,4.5rem)] leading-none tracking-tighter text-ink tabular-nums">
                  #{roundNum}
                </span>
                <Mascot mood="thinking" size="md" color="#FFFFFF" className="rotate-3 motion-reduce:rotate-0" />
              </div>

              <div className="space-y-3">
                <div aria-hidden="true" className="text-5xl leading-none select-none">{modeInfo.emoji}</div>
                <h1 ref={headingRef} tabIndex={-1} className="font-display font-extrabold text-[clamp(2rem,4vw+0.75rem,3.25rem)] leading-tight text-ink focus:outline-none">
                  <HighlightPill size="lg" bg="lemon">
                    {modeInfo.label}
                  </HighlightPill>
                </h1>
              </div>

              <div className="space-y-1">
                <p className="text-base sm:text-lg font-bold text-ink max-w-md mx-auto leading-relaxed">
                  {round.modeId === 'WHO_SAID_IT'
                    ? '💬 A confession is coming…'
                    : round.modeId === 'TWO_TRUTHS'
                      ? `🤥 ${twoTruthsAuthor?.name ?? 'A player'}'s three statements are up`
                      : modeInfo.tagline}
                </p>
                {firstAppearance && (
                  <p className={`mx-auto max-w-lg break-words text-sm font-semibold leading-relaxed ${
                    round.modeId === 'RED_GREEN_FLAG' ? 'text-ink' : 'text-ink-muted'
                  }`}>
                    {modeInfo.howToPlay}
                  </p>
                )}
                {isHotSeatMode && round.targetId && (
                  <p className="break-words font-display font-extrabold text-ink">
                    {round.modeId === 'WHO_KNOWS_WHO'
                      ? `🧠 ${hotSeatPlayer?.name ?? 'A player'} is under the microscope`
                      : `🕵️ ${hotSeatPlayer?.name ?? 'A player'} is in the hot seat`}
                  </p>
                )}
                {round.modeId !== 'WHO_SAID_IT' && (
                  <MarkerAnnotation
                    text="no hiding!"
                    arrowDirection="down-left"
                    className="justify-center"
                  />
                )}
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                {isHost ? (
                  <>
                    <ActionButton
                      variant="primary"
                      onClick={actions.onNext}
                      icon={<ArrowRight className="h-5 w-5 stroke-[2.5]" />}
                    >
                      Next question
                    </ActionButton>
                    <ActionButton
                      variant="ghost"
                      onClick={actions.onSkip}
                      icon={<SkipForward className="h-4 w-4" />}
                    >
                      Skip
                    </ActionButton>
                  </>
                ) : (
                  <div className="inline-flex items-center justify-center gap-3 rounded-full border-[3px] border-ink bg-surface px-6 py-3 shadow-[4px_4px_0_#1F1F1F]">
                    <span className="font-display font-extrabold text-sm sm:text-base text-ink">
                      Brace yourself…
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
            </div>
          </GameCard>
        </div>
      </main>
    </div>
  );
};
