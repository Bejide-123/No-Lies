import React, { useEffect, useState } from 'react';
import { Check, Lock, Users } from 'lucide-react';
import { ActionButton } from '../components/ActionButton';
import { GameCard } from '../components/GameCard';
import { GameSidePanel } from '../components/GameSidePanel';
import { MarkerAnnotation } from '../components/stickers/DecorativeStickers';
import { Mascot } from '../components/stickers/Mascot';
import { ModePatternBg } from '../components/stickers/ModePatternBg';
import { TimerBar } from '../components/TimerBar';
import { TopNav } from '../components/TopNav';
import { PickOptionInput } from '../components/voting/PickOptionInput';
import { PickPlayerInput } from '../components/voting/PickPlayerInput';
import { RankInput } from '../components/voting/RankInput';
import { ScaleInput } from '../components/voting/ScaleInput';
import { TextInput } from '../components/voting/TextInput';
import { MODE_META } from '../theme/modes';
import type { ScreenProps, Submission } from '../types';
import { triggerTap } from '../utils/haptics';

export const VotingScreen: React.FC<ScreenProps> = ({ room, actions }) => {
  const round = room.round;
  if (!round) return null;

  const step = round.steps[round.stepIndex];
  if (!step) return null;

  const meta = MODE_META[round.modeId];
  const isHost = room.meId === room.hostId;
  const roundNum = String(round.index + 1).padStart(2, '0');
  const locked = Boolean(round.mySubmission);

  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const activePlayers = room.players.filter((p) => !p.isSpectator);
  const waitingCount = Math.max(
    0,
    activePlayers.length - round.submittedPlayerIds.length
  );

  const [draftPlayerId, setDraftPlayerId] = useState<string | undefined>(
    round.mySubmission?.kind === 'PLAYER' ? round.mySubmission.playerId : undefined
  );
  const [draftOptionIdx, setDraftOptionIdx] = useState<number | undefined>(
    round.mySubmission?.kind === 'OPTION' ? round.mySubmission.index : undefined
  );
  const [draftScale, setDraftScale] = useState<1 | 2 | 3 | 4 | 5>(
    round.mySubmission?.kind === 'SCALE' ? round.mySubmission.value : 3
  );
  const [draftText, setDraftText] = useState<string>(
    round.mySubmission?.kind === 'TEXT' ? round.mySubmission.text : ''
  );
  const [draftRank, setDraftRank] = useState<number[]>(() =>
    round.mySubmission?.kind === 'RANK'
      ? round.mySubmission.order
      : (step.options ?? []).map((_, i) => i)
  );

  useEffect(() => {
    setDraftPlayerId(
      round.mySubmission?.kind === 'PLAYER' ? round.mySubmission.playerId : undefined
    );
    setDraftOptionIdx(
      round.mySubmission?.kind === 'OPTION' ? round.mySubmission.index : undefined
    );
    setDraftScale(
      round.mySubmission?.kind === 'SCALE' ? round.mySubmission.value : 3
    );
    setDraftText(
      round.mySubmission?.kind === 'TEXT' ? round.mySubmission.text : ''
    );
    setDraftRank(
      round.mySubmission?.kind === 'RANK'
        ? round.mySubmission.order
        : (step.options ?? []).map((_, i) => i)
    );
  }, [round.index, round.stepIndex, round.mySubmission, step.input, step.options]);

  const buildSubmission = (): Submission | null => {
    switch (step.input) {
      case 'PICK_PLAYER':
        return draftPlayerId ? { kind: 'PLAYER', playerId: draftPlayerId } : null;
      case 'PICK_OPTION':
        return draftOptionIdx !== undefined
          ? { kind: 'OPTION', index: draftOptionIdx }
          : null;
      case 'SCALE':
        return { kind: 'SCALE', value: draftScale };
      case 'TEXT':
        return draftText.trim().length > 0
          ? { kind: 'TEXT', text: draftText.trim() }
          : null;
      case 'RANK':
        return draftRank.length > 0 ? { kind: 'RANK', order: draftRank } : null;
      default:
        return null;
    }
  };

  const pendingSubmission = buildSubmission();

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
            <span className="font-mono text-xs font-extrabold uppercase tracking-wider bg-surface rounded-full px-3.5 py-2 border-2 border-ink shadow-[3px_3px_0_#1F1F1F]">
              {round.submittedPlayerIds.length}/{activePlayers.length} locked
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
              <span>{activePlayers.length}</span>
            </button>
          </>
        }
      />

      <main className="relative z-10 animate-screen-in flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 2xl:px-16 pt-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Main Voting Column */}
          <div className="lg:col-span-7 space-y-5">
            {/* Chunky shaking timer bar */}
            <TimerBar seconds={step.seconds} phaseEndsAt={room.phaseEndsAt} />

            {/* Main Sticker Card */}
            <GameCard
              tilt="left"
              surface="cream"
              label={`ROUND ${roundNum}/${room.totalRounds} · ${meta.shortLabel}`}
              isLive={true}
              padding="lg"
            >
              <div className="flex items-start justify-between gap-4 mb-3">
                <h1 className="font-display font-extrabold text-[clamp(1.65rem,2.6vw+0.8rem,2.65rem)] leading-[1.08] tracking-tight text-ink text-balance">
                  {step.prompt}
                </h1>
                <Mascot
                  mood={locked ? 'smug' : 'thinking'}
                  size="sm"
                  color="#FFFFFF"
                  className="hidden sm:block rotate-3 motion-reduce:rotate-0"
                />
              </div>

              <div className="mb-5">
                <MarkerAnnotation
                  text={locked ? 'locked in. no take-backs.' : 'pick one. your friends will know.'}
                  arrowDirection="down-left"
                />
              </div>

              {step.input === 'PICK_PLAYER' && (
                <PickPlayerInput
                  players={activePlayers}
                  selectedPlayerId={draftPlayerId}
                  locked={locked}
                  onSelect={(pid) => setDraftPlayerId(pid)}
                />
              )}

              {step.input === 'PICK_OPTION' && (
                <PickOptionInput
                  options={step.options ?? []}
                  selectedIndex={draftOptionIdx}
                  locked={locked}
                  onSelect={(idx) => setDraftOptionIdx(idx)}
                />
              )}

              {step.input === 'SCALE' && (
                <ScaleInput
                  value={draftScale}
                  locked={locked}
                  onChange={(val) => setDraftScale(val)}
                />
              )}

              {step.input === 'TEXT' && (
                <TextInput
                  value={draftText}
                  locked={locked}
                  onChange={(txt) => setDraftText(txt)}
                />
              )}

              {step.input === 'RANK' && (
                <RankInput
                  options={step.options ?? []}
                  order={draftRank}
                  locked={locked}
                  onReorder={(nextOrder) => setDraftRank(nextOrder)}
                />
              )}
            </GameCard>

            {/* Bottom Submit or Locked-In Status */}
            <div className="pt-1 flex flex-col sm:flex-row sm:items-center">
              {locked ? (
                <div className="animate-sticker-slap w-full min-h-[56px] rounded-full bg-winner border-[3px] border-ink shadow-[4px_4px_0_#1F1F1F] px-6 py-3 flex items-center justify-center gap-2.5">
                  <Check className="h-5 w-5 text-ink stroke-[3] shrink-0" />
                  <span className="font-display font-extrabold text-base sm:text-lg text-ink text-center">
                    Locked in. Waiting for {waitingCount} slow{' '}
                    {waitingCount === 1 ? 'one' : 'ones'}…
                  </span>
                </div>
              ) : (
                <ActionButton
                  variant="primary"
                  disabled={!pendingSubmission}
                  onClick={() => {
                    if (pendingSubmission) {
                      actions.onSubmit(pendingSubmission);
                    }
                  }}
                  icon={<Lock className="h-4 w-4 stroke-[2.5]" />}
                >
                  Lock in. No take-backs.
                </ActionButton>
              )}
              {isHost && (
                <ActionButton
                  variant="secondary"
                  onClick={actions.onNext}
                  className="sm:ml-3"
                >
                  Next question
                </ActionButton>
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
