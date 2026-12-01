import React, { useState } from 'react';
import { ArrowRight, SkipForward, Users } from 'lucide-react';
import { ActionButton } from '../components/ActionButton';
import { GameCard } from '../components/GameCard';
import { GameSidePanel } from '../components/GameSidePanel';
import { AuthorState } from '../components/states/AuthorState';
import { StepProgress } from '../components/states/StepProgress';
import { WaitingState } from '../components/states/WaitingState';
import { Mascot } from '../components/stickers/Mascot';
import { ModePatternBg } from '../components/stickers/ModePatternBg';
import { TimerBar } from '../components/TimerBar';
import { TopNav } from '../components/TopNav';
import { GuessJudge } from '../components/voting/GuessJudge';
import { MODE_META } from '../theme/modes';
import { stepRole } from '../lib/stepRole';
import { usePhaseHeadingFocus } from '../lib/usePhaseHeadingFocus';
import type { ScreenProps } from '../types';
import { triggerTap } from '../utils/haptics';

const normalizeText = (value: string) => value.trim().replace(/\s+/g, ' ');

const QuestionCard: React.FC<{ question: string }> = ({ question }) => (
  <div className="mb-5 rounded-[18px] border-[3px] border-ink bg-surface px-4 py-5 text-center shadow-[4px_4px_0_#1F1F1F]">
    <p className="break-words whitespace-pre-wrap font-display text-lg font-extrabold leading-relaxed text-ink">
      {question}
    </p>
  </div>
);

export const WhoKnowsWhoStepScreen: React.FC<ScreenProps> = ({ room, actions }) => {
  const headingRef = usePhaseHeadingFocus();
  const round = room.round;
  if (!round) return null;
  const step = round.steps[round.stepIndex];
  if (!step) return null;

  const role = stepRole(room);
  const meta = MODE_META.WHO_KNOWS_WHO;
  const targetId = step.targetPlayerId ?? round.targetId;
  const target = targetId
    ? room.players.find((player) => player.id === targetId)
    : undefined;
  const targetName = target?.name ?? 'The target player';
  const guessers = room.players.filter(
    (player) => player.connected && !player.isSpectator && player.id !== targetId
  );
  const isHost = room.meId === room.hostId;
  const roundNum = String(round.index + 1).padStart(2, '0');
  const isAnswerStep = step.input === 'TEXT' && step.who === 'TARGET';
  const isGuessStep = step.input === 'TEXT' && step.who === 'OTHERS';
  const isJudgeStep = step.input === 'PICK_MANY' && step.who === 'TARGET';

  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [textDraft, setTextDraft] = useState(
    round.mySubmission?.kind === 'TEXT' ? round.mySubmission.text : ''
  );
  const [selectedIndexes, setSelectedIndexes] = useState<number[]>(() =>
    round.mySubmission?.kind === 'MANY' ? round.mySubmission.indexes : []
  );
  const [submitting, setSubmitting] = useState(false);

  const normalizedText = normalizeText(textDraft);
  const validText = normalizedText.length >= 1 && normalizedText.length <= 60;
  const locked = role.locked || submitting;

  const submitText = () => {
    if (!validText || locked) return;
    setSubmitting(true);
    actions.onSubmit({ kind: 'TEXT', text: normalizedText });
  };

  const submitJudgement = (indexes: number[]) => {
    if (locked) return;
    setSubmitting(true);
    actions.onSubmit({ kind: 'MANY', indexes: [...indexes].sort((a, b) => a - b) });
  };

  const toggleIndex = (index: number) => {
    setSelectedIndexes((current) =>
      current.includes(index)
        ? current.filter((selected) => selected !== index)
        : [...current, index]
    );
  };

  const eligiblePlayers = isGuessStep
    ? guessers
    : step.who === 'TARGET' && target
      ? [target]
      : [];
  const displayedDoneIds =
    submitting && !round.submittedPlayerIds.includes(room.meId)
      ? [...round.submittedPlayerIds, room.meId]
      : round.submittedPlayerIds;

  return (
    <div
      className={`relative min-h-[100dvh] ${meta.bgClass} flex flex-col overflow-x-clip pb-[max(2.5rem,env(safe-area-inset-bottom))] text-ink`}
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
            <span className="rounded-full border-2 border-ink bg-surface px-3.5 py-2 font-mono text-xs font-extrabold uppercase tracking-wider shadow-[3px_3px_0_#1F1F1F]">
              {role.progress.done}/{role.progress.total} locked
            </span>
            <button
              type="button"
              onClick={() => {
                triggerTap();
                setMobileSheetOpen(true);
              }}
              aria-label={`Show ${room.players.length} players`}
              className="inline-flex min-h-[52px] cursor-pointer items-center gap-1.5 rounded-full border-2 border-ink bg-winner px-3.5 py-1.5 text-xs font-extrabold text-ink shadow-[3px_3px_0_#1F1F1F] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent lg:hidden"
            >
              <Users className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
              <span>{room.players.length}</span>
            </button>
          </>
        }
      />

      <main className="relative z-10 mx-auto w-full max-w-5xl flex-1 px-5 pt-3 sm:px-8 lg:px-10 2xl:px-16">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-5 lg:col-span-7">
            <TimerBar seconds={step.seconds} phaseEndsAt={room.phaseEndsAt} />
            <GameCard
              tilt="left"
              surface="cream"
              label={`ROUND ${roundNum}/${room.totalRounds} · ${meta.shortLabel}`}
              isLive
              padding="lg"
            >
              <div className="mb-4 flex items-start justify-between gap-4">
                <h1 ref={headingRef} tabIndex={-1} className="break-words font-display text-[clamp(1.65rem,2.6vw+0.8rem,2.65rem)] font-extrabold leading-[1.08] tracking-tight text-ink focus:outline-none">
                  {isAnswerStep
                    ? 'About you 🧠'
                    : isGuessStep
                      ? `Guess ${targetName}'s answer`
                      : 'Which guesses are right?'}
                </h1>
                <Mascot
                  mood={role.locked || submitting ? 'smug' : 'thinking'}
                  size="sm"
                  color="#FFFFFF"
                  className="hidden shrink-0 rotate-3 motion-reduce:rotate-0 sm:block"
                />
              </div>

              {(isAnswerStep || isGuessStep) && (
                <QuestionCard question={round.prompt} />
              )}

              {isAnswerStep &&
                (role.canAnswer ? (
                  <div className="space-y-4">
                    <p className="text-center font-bold text-ink">
                      Be honest. Your friends will try to guess.
                    </p>
                    <div>
                      <label
                        htmlFor="wkw-answer"
                        className="mb-2 block font-display text-sm font-extrabold text-ink"
                      >
                        Your real answer
                      </label>
                      <input
                        id="wkw-answer"
                        type="text"
                        value={textDraft}
                        onChange={(event) => setTextDraft(event.target.value)}
                        disabled={locked}
                        aria-describedby="wkw-answer-count"
                        className="min-h-[56px] w-full rounded-[16px] border-[3px] border-ink bg-surface px-4 py-3 font-display text-lg font-bold text-ink shadow-[3px_3px_0_#1F1F1F] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent disabled:opacity-70"
                      />
                      <p
                        id="wkw-answer-count"
                        aria-live="polite"
                        className={`mt-2 text-right font-mono text-sm font-extrabold ${
                          validText ? 'text-ink-muted' : 'text-ink'
                        }`}
                      >
                        {normalizedText.length}/60
                      </p>
                    </div>
                    {locked ? (
                      <div role="status" className="space-y-2">
                        <p className="text-center font-display font-extrabold text-ink">
                          Locked in. No take-backs.
                        </p>
                        <StepProgress
                          players={eligiblePlayers}
                          doneIds={displayedDoneIds}
                          countOnly
                          countLabel="answered"
                          progress={{
                            done: submitting ? 1 : role.progress.done,
                            total: 1,
                          }}
                        />
                      </div>
                    ) : (
                      <ActionButton
                        variant="primary"
                        disabled={!validText}
                        onClick={submitText}
                        className="w-full"
                      >
                        Lock it in
                      </ActionButton>
                    )}
                  </div>
                ) : (
                  <WaitingState
                    message={`Waiting for ${targetName} to answer…`}
                    players={[]}
                    doneIds={[]}
                    countOnly
                    countLabel="answered"
                    progress={role.progress}
                  />
                ))}

              {isGuessStep &&
                (role.canAnswer ? (
                  <div className="space-y-4">
                    {locked ? (
                      <div role="status" className="space-y-2">
                        <p className="text-center font-display font-extrabold text-ink">
                          Locked in. No take-backs.
                        </p>
                        <StepProgress
                          players={guessers}
                          doneIds={displayedDoneIds}
                          countLabel="guessed"
                        />
                      </div>
                    ) : (
                      <>
                        <div>
                          <label
                            htmlFor="wkw-guess"
                            className="mb-2 block font-display text-sm font-extrabold text-ink"
                          >
                            Your guess
                          </label>
                          <input
                            id="wkw-guess"
                            type="text"
                            value={textDraft}
                            onChange={(event) => setTextDraft(event.target.value)}
                            disabled={locked}
                            aria-describedby="wkw-guess-count"
                            className="min-h-[56px] w-full rounded-[16px] border-[3px] border-ink bg-surface px-4 py-3 font-display text-lg font-bold text-ink shadow-[3px_3px_0_#1F1F1F] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent disabled:opacity-70"
                          />
                          <p
                            id="wkw-guess-count"
                            aria-live="polite"
                            className={`mt-2 text-right font-mono text-sm font-extrabold ${
                              validText ? 'text-ink-muted' : 'text-ink'
                            }`}
                          >
                            {normalizedText.length}/60
                          </p>
                        </div>
                        <ActionButton
                          variant="primary"
                          disabled={!validText || locked}
                          onClick={submitText}
                          className="w-full"
                        >
                          Lock in my guess
                        </ActionButton>
                        <StepProgress
                          players={guessers}
                          doneIds={round.submittedPlayerIds}
                          countLabel="guessed"
                        />
                      </>
                    )}
                  </div>
                ) : role.isTarget && !role.me.isSpectator ? (
                  <AuthorState
                    message="They're guessing… poker face 😐"
                    players={guessers}
                    doneIds={round.submittedPlayerIds}
                    countLabel="guessed"
                  />
                ) : (
                  <WaitingState
                    message={`Watching the guesses for ${targetName}…`}
                    players={guessers}
                    doneIds={round.submittedPlayerIds}
                    countLabel="guessed"
                  />
                ))}

              {isJudgeStep && (
                <div className="space-y-4">
                  <p className="font-bold leading-relaxed text-ink">
                    Tap every guess that matches what you really answered.
                  </p>
                  <GuessJudge
                    options={step.options ?? []}
                    selectedIndexes={role.canAnswer ? selectedIndexes : []}
                    readOnly={!role.canAnswer}
                    locked={locked}
                    onToggle={toggleIndex}
                  />
                  {role.canAnswer ? (
                    locked ? (
                      <div role="status" className="space-y-3">
                        <p className="text-center font-display font-extrabold text-ink">
                          Locked in
                        </p>
                        <p aria-live="polite" className="text-center font-mono text-sm font-extrabold text-ink-muted">
                          {selectedIndexes.length} selected
                        </p>
                      </div>
                    ) : (
                      <>
                        <p aria-live="polite" className="text-center font-mono text-sm font-extrabold text-ink-muted">
                          {selectedIndexes.length} selected
                        </p>
                        <div className="flex flex-col gap-3 sm:flex-row">
                          <ActionButton
                            variant="primary"
                            disabled={locked || selectedIndexes.length === 0}
                            onClick={() => submitJudgement(selectedIndexes)}
                            className="min-h-[56px] flex-1"
                          >
                            Confirm
                          </ActionButton>
                          <ActionButton
                            variant="ghost"
                            disabled={locked}
                            onClick={() => submitJudgement([])}
                            className="min-h-[56px] flex-1"
                          >
                            None are right
                          </ActionButton>
                        </div>
                      </>
                    )
                  ) : (
                    <WaitingState
                      message={`Waiting for ${targetName} to judge…`}
                      players={[]}
                      doneIds={[]}
                      countOnly
                      countLabel="judged"
                      progress={role.progress}
                    />
                  )}
                </div>
              )}
            </GameCard>

            {isHost && (
              <ActionButton
                variant="ghost"
                onClick={actions.onNext}
                icon={<ArrowRight className="h-5 w-5 stroke-[2.5]" />}
              >
                Next question
              </ActionButton>
            )}
          </div>

          <div className="lg:col-span-5">
            <GameSidePanel
              room={room}
              actions={actions}
              showReactions
              mobileOpen={mobileSheetOpen}
              onMobileClose={() => setMobileSheetOpen(false)}
            />
          </div>
        </div>
      </main>
    </div>
  );
};
