import React, { useEffect, useState } from 'react';
import { Check, Lock, SkipForward, Users } from 'lucide-react';
import { ActionButton } from '../components/ActionButton';
import { GameCard } from '../components/GameCard';
import { GameSidePanel } from '../components/GameSidePanel';
import { MarkerAnnotation, StarburstSticker } from '../components/stickers/DecorativeStickers';
import { Mascot } from '../components/stickers/Mascot';
import { ModePatternBg } from '../components/stickers/ModePatternBg';
import { StepProgress } from '../components/states/StepProgress';
import { TimerBar } from '../components/TimerBar';
import { TopNav } from '../components/TopNav';
import { PickOptionInput } from '../components/voting/PickOptionInput';
import { PickPlayerInput } from '../components/voting/PickPlayerInput';
import { RankInput } from '../components/voting/RankInput';
import { ScaleInput } from '../components/voting/ScaleInput';
import { TextInput } from '../components/voting/TextInput';
import { StatementCards } from '../components/voting/StatementCards';
import { WhoKnowsWhoStepScreen } from './WhoKnowsWhoStepScreen';
import { AuthorState } from '../components/states/AuthorState';
import { WaitingState } from '../components/states/WaitingState';
import { MODE_META } from '../theme/modes';
import { stepRole } from '../lib/stepRole';
import { usePhaseHeadingFocus } from '../lib/usePhaseHeadingFocus';
import type { ScreenProps, Submission } from '../types';
import { triggerTap } from '../utils/haptics';

export const VotingScreen: React.FC<ScreenProps> = ({ room, actions }) => {
  const headingRef = usePhaseHeadingFocus();
  const round = room.round;
  if (!round) return null;

  const step = round.steps[round.stepIndex];
  if (!step) return null;

  const role = stepRole(room);
  const meta = MODE_META[round.modeId];
  const isHost = room.meId === room.hostId;
  const roundNum = String(round.index + 1).padStart(2, '0');
  const locked = role.locked;
  const isLieDetector = round.modeId === 'LIE_DETECTOR';
  const isWhoSaidIt = round.modeId === 'WHO_SAID_IT';
  const isTwoTruths = round.modeId === 'TWO_TRUTHS';

  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const activePlayers = room.players.filter((p) => !p.isSpectator);
  const targetId = isWhoSaidIt ? undefined : step.targetPlayerId;
  const targetPlayer = isWhoSaidIt ? undefined : role.target;
  const isMyTurn = role.canAnswer;
  const stepProgress =
    isWhoSaidIt && !role.isTarget
      ? {
          done: role.progress.done,
          total: Math.max(0, role.progress.total - 1),
        }
      : role.progress;
  const eligiblePlayers = activePlayers.filter((player) => {
    if (!player.connected) return false;
    if (step.who === 'TARGET') return player.id === targetId;
    if (step.who === 'OTHERS') return player.id !== targetId;
    return true;
  });
  const waitingCount = Math.max(0, role.progress.total - role.progress.done);

  const [draftPlayerId, setDraftPlayerId] = useState<string | undefined>(
    round.mySubmission?.kind === 'PLAYER' ? round.mySubmission.playerId : undefined
  );
  const [draftOptionIdx, setDraftOptionIdx] = useState<number | undefined>(
    round.mySubmission?.kind === 'OPTION' ? round.mySubmission.index : undefined
  );
  const [draftManyIndexes, setDraftManyIndexes] = useState<number[]>(() =>
    round.mySubmission?.kind === 'MANY' ? round.mySubmission.indexes : []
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
    setDraftManyIndexes(
      round.mySubmission?.kind === 'MANY' ? round.mySubmission.indexes : []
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
      case 'PICK_MANY':
        return { kind: 'MANY', indexes: draftManyIndexes };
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

  const pendingSubmission = isMyTurn ? buildSubmission() : null;

  if (round.modeId === 'WHO_KNOWS_WHO') {
    return (
      <WhoKnowsWhoStepScreen
        key={`${round.index}-${round.stepIndex}`}
        room={room}
        actions={actions}
      />
    );
  }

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
            {isHost && (
              <button
                type="button"
                onClick={() => {
                  triggerTap();
                  actions.onSkip();
                }}
                aria-label="Skip question"
                title="Skip question"
                className="inline-flex min-h-[52px] min-w-[52px] items-center justify-center gap-1.5 rounded-full border-2 border-ink bg-surface px-3 text-xs font-extrabold text-ink shadow-[3px_3px_0_#1F1F1F] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent sm:px-4"
              >
                <SkipForward className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Skip question</span>
              </button>
            )}
            <span className="font-mono text-xs font-extrabold uppercase tracking-wider bg-surface rounded-full px-3.5 py-2 border-2 border-ink shadow-[3px_3px_0_#1F1F1F]">
              {stepProgress.done}/{stepProgress.total} locked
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
                <h1 ref={headingRef} tabIndex={-1} className="font-display font-extrabold text-[clamp(1.65rem,2.6vw+0.8rem,2.65rem)] leading-[1.08] tracking-tight text-ink text-balance focus:outline-none">
                  {isWhoSaidIt
                    ? 'Who wrote this?'
                    : isTwoTruths
                      ? `${targetPlayer?.name ?? 'A player'}'s three statements`
                      : step.prompt}
                </h1>
                <Mascot
                  mood={locked ? 'smug' : 'thinking'}
                  size="sm"
                  color="#FFFFFF"
                  className="hidden sm:block rotate-3 motion-reduce:rotate-0"
                />
              </div>

              {isWhoSaidIt && (
                <div className="mb-5 rounded-[18px] border-[3px] border-ink bg-surface px-4 py-5 text-center shadow-[4px_4px_0_#1F1F1F]">
                  {!isMyTurn && role.isTarget && (
                    <div className="mb-3">
                      <StarburstSticker label="yours 😏" bg="#FFD43B" textColor="#1F1F1F" />
                    </div>
                  )}
                  <p className="break-words whitespace-pre-wrap font-display text-lg font-extrabold leading-relaxed text-ink">
                    &ldquo;{round.prompt}&rdquo;
                  </p>
                </div>
              )}

              {isTwoTruths && (
                <p className="mb-4 text-center font-marker text-lg font-bold text-ink">
                  Which one is the lie?
                </p>
              )}

              {isTwoTruths && (
                <div className="mb-5">
                  <StatementCards
                    statements={step.options ?? []}
                    selectedIndex={draftOptionIdx}
                    locked={locked}
                    selectable={isMyTurn}
                    onSelect={setDraftOptionIdx}
                  />
                </div>
              )}

              <div className="mb-5">
                <MarkerAnnotation
                  text={
                    locked
                      ? 'locked in. no take-backs.'
                      : !isMyTurn
                        ? 'wait for your turn.'
                      : step.input === 'PICK_MANY'
                        ? 'tap every guess that matches.'
                        : isTwoTruths
                          ? 'pick the one you think is the lie.'
                        : 'pick one. your friends will know.'
                  }
                  arrowDirection="down-left"
                />
              </div>

              {!isMyTurn ? (
                !role.me.isSpectator && role.isTarget && step.who === 'OTHERS' ? (
                  <AuthorState
                    message={
                      isWhoSaidIt
                        ? "This one's yours. Poker face 😐"
                        : isTwoTruths
                          ? 'Your three. Poker face 😐'
                          : isLieDetector
                            ? 'Poker face on 😐'
                            : undefined
                    }
                    players={eligiblePlayers}
                    doneIds={round.submittedPlayerIds}
                    countOnly={isWhoSaidIt}
                    countLabel="locked in"
                    progress={stepProgress}
                  />
                ) : (
                  <WaitingState
                    message={
                      step.who === 'TARGET'
                        ? isLieDetector
                          ? `🕵️ ${targetPlayer?.name ?? 'The target player'} is cooking up an alibi…`
                          : `Waiting for ${targetPlayer?.name ?? 'the target player'} to answer…`
                        : targetPlayer
                          ? `Watching ${targetPlayer.name} and the table…`
                          : "You're watching this round…"
                    }
                    players={eligiblePlayers}
                    doneIds={round.submittedPlayerIds}
                    countOnly={isWhoSaidIt}
                    countLabel="locked in"
                    progress={stepProgress}
                  />
                )
              ) : (
                <>
                  {isWhoSaidIt && (
                    <StepProgress
                      players={[]}
                      doneIds={[]}
                      countOnly
                      countLabel="locked in"
                      progress={stepProgress}
                    />
                  )}

                  {step.input === 'PICK_PLAYER' && (
                    <PickPlayerInput
                      players={
                        isWhoSaidIt
                          ? activePlayers.filter((player) => player.id !== role.me.id)
                          : activePlayers
                      }
                      selectedPlayerId={draftPlayerId}
                      locked={locked}
                      onSelect={(pid) => setDraftPlayerId(pid)}
                    />
                  )}

                  {step.input === 'PICK_OPTION' && !isTwoTruths && (
                    isLieDetector && step.who === 'TARGET' ? (
                      <div className="space-y-3">
                        <p className="rounded-xl border-2 border-ink bg-winner px-3 py-2 text-center font-mono text-xs font-extrabold uppercase tracking-wide text-ink">
                          Only you can see this
                        </p>
                        <div className="grid grid-cols-[auto_minmax(0,1fr)_minmax(0,1fr)] items-stretch gap-2 text-center">
                          <span aria-hidden="true" />
                          <span className="font-mono text-xs font-extrabold uppercase">YES</span>
                          <span className="font-mono text-xs font-extrabold uppercase">NO</span>
                          {[
                            { label: 'TRUE', indexes: [0, 2] },
                            { label: 'LYING', indexes: [1, 3] },
                          ].map(({ label, indexes }) => (
                            <React.Fragment key={label}>
                              <span className="self-center font-mono text-[10px] font-extrabold uppercase">
                                {label}
                              </span>
                              {indexes.map((index) => {
                                const option = step.options?.[index];
                                if (option === undefined) return null;
                                const selected = draftOptionIdx === index;
                                return (
                                  <button
                                    key={index}
                                    type="button"
                                    disabled={locked}
                                    aria-pressed={selected}
                                    onClick={() => {
                                      triggerTap();
                                      setDraftOptionIdx(index);
                                    }}
                                    className={`min-h-[76px] rounded-[16px] border-[3px] border-ink p-3 text-left font-bold text-ink shadow-[3px_3px_0_#1F1F1F] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent disabled:cursor-default ${
                                      selected ? 'bg-winner' : 'bg-surface'
                                    }`}
                                  >
                                    {option}
                                  </button>
                                );
                              })}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>
                    ) : isLieDetector && step.who === 'OTHERS' ? (
                      <div className="space-y-4">
                        <div className="rounded-[18px] border-[3px] border-ink bg-winner px-4 py-4 text-center shadow-[4px_4px_0_#1F1F1F]">
                          <span className="inline-block -rotate-2 rounded-[12px] border-[3px] border-ink bg-surface px-5 py-1 font-display text-4xl font-extrabold shadow-[3px_3px_0_#1F1F1F]">
                            {step.prompt.match(/\b(YES|NO)\b/i)?.[1]?.toUpperCase() ?? 'CLAIM'}
                          </span>
                          <p className="mt-3 break-words font-display text-lg font-extrabold text-ink">
                            {step.prompt}
                          </p>
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {(step.options ?? []).map((option, index) => {
                            const selected = draftOptionIdx === index;
                            return (
                              <button
                                key={`${index}-${option}`}
                                type="button"
                                disabled={locked}
                                aria-pressed={selected}
                                onClick={() => {
                                  triggerTap();
                                  setDraftOptionIdx(index);
                                }}
                                className={`min-h-[76px] rounded-[18px] border-[3px] border-ink px-4 py-4 font-display text-lg font-extrabold text-ink shadow-[4px_4px_0_#1F1F1F] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent disabled:cursor-default ${
                                  selected ? 'bg-winner' : 'bg-surface'
                                }`}
                              >
                                {option}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <PickOptionInput
                        options={step.options ?? []}
                        selectedIndex={draftOptionIdx}
                        locked={locked}
                        onSelect={(idx) => setDraftOptionIdx(idx)}
                      />
                    )
                  )}

                  {step.input === 'PICK_MANY' && (
                    <div className="flex flex-col gap-3.5">
                      <p className="font-marker text-base text-ink">
                        Select every guess that matches the real answer.
                      </p>
                      {(step.options ?? []).map((option, index) => {
                        const selected = draftManyIndexes.includes(index);
                        return (
                          <button
                            key={`${index}-${option}`}
                            type="button"
                            disabled={locked}
                            aria-pressed={selected}
                            onClick={() => {
                              triggerTap();
                              setDraftManyIndexes((current) =>
                                selected
                                  ? current.filter((value) => value !== index)
                                  : [...current, index]
                              );
                            }}
                            className={`flex min-h-[64px] w-full items-center justify-between gap-4 rounded-[18px] border-[3px] border-ink px-4 py-3 text-left transition-all focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent disabled:cursor-default ${
                              selected
                                ? 'translate-x-[3px] translate-y-[3px] bg-winner shadow-none'
                                : 'bg-surface shadow-[4px_4px_0_#1F1F1F] hover:-translate-y-0.5'
                            }`}
                          >
                            <span className="font-sans text-base font-bold text-ink">
                              {option}
                            </span>
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-ink ${
                                selected ? 'bg-ink text-white' : 'bg-cream text-ink'
                              }`}
                            >
                              {selected && <Check className="h-4 w-4 stroke-[3]" />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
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
                </>
              )}
            </GameCard>

            {/* Bottom Submit or Locked-In Status */}
            <div className="pt-1 flex flex-col sm:flex-row sm:items-center">
              {!isMyTurn ? null : locked ? (
                <div className="animate-sticker-slap w-full min-h-[56px] rounded-full bg-winner border-[3px] border-ink shadow-[4px_4px_0_#1F1F1F] px-6 py-3 flex items-center justify-center gap-2.5">
                  <Check className="h-5 w-5 text-ink stroke-[3] shrink-0" />
                  <span className="font-display font-extrabold text-base sm:text-lg text-ink text-center">
                    {isWhoSaidIt || isTwoTruths
                      ? 'Locked in. No take-backs.'
                      : `Locked in. Waiting for ${waitingCount} slow ${
                          waitingCount === 1 ? 'one' : 'ones'
                        }…`}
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
