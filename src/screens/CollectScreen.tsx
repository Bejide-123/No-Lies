import React, { useEffect, useRef, useState } from 'react';
import { Check, Clock } from 'lucide-react';
import { ActionButton } from '../components/ActionButton';
import { Avatar } from '../components/Avatar';
import { GameCard } from '../components/GameCard';
import { Mascot } from '../components/stickers/Mascot';
import { ModePatternBg } from '../components/stickers/ModePatternBg';
import { TopNav } from '../components/TopNav';
import { MODE_META } from '../lib/modeMeta';
import type { CollectView, ScreenProps } from '../types';

type Statements = [string, string, string];

interface TouchedFields {
  confession: boolean;
  statements: [boolean, boolean, boolean];
  lieIndex: boolean;
}

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ');
}

function isLengthValid(value: string, minimum: number, maximum: number): boolean {
  const length = normalizeText(value).length;
  return length >= minimum && length <= maximum;
}

function readStatements(collect?: CollectView): Statements {
  const statements = collect?.mine.twoTruths?.statements ?? [];
  return [
    statements[0] ?? '',
    statements[1] ?? '',
    statements[2] ?? '',
  ];
}

export const CollectScreen: React.FC<ScreenProps> = ({ room, actions }) => {
  const collect = room.collect;
  const [confession, setConfession] = useState(collect?.mine.confession ?? '');
  const [statements, setStatements] = useState<Statements>(() =>
    readStatements(collect)
  );
  const [lieIndex, setLieIndex] = useState<number | undefined>(
    collect?.mine.twoTruths?.lieIndex
  );
  const [selectedIdea, setSelectedIdea] = useState('');
  const [now, setNow] = useState(Date.now());
  const touched = useRef<TouchedFields>({
    confession: false,
    statements: [false, false, false],
    lieIndex: false,
  });
  const confessionRef = useRef<HTMLTextAreaElement>(null);
  const focusAfterStarter = useRef(false);

  useEffect(() => {
    if (room.phaseEndsAt === undefined) return;
    const intervalId = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(intervalId);
  }, [room.phaseEndsAt]);

  useEffect(() => {
    const mine = collect?.mine;
    if (!mine) return;

    if (!touched.current.confession && mine.confession !== undefined) {
      setConfession(mine.confession);
    }

    const savedStatements = mine.twoTruths?.statements;
    if (savedStatements) {
      setStatements((current) => [
        touched.current.statements[0] ? current[0] : savedStatements[0] ?? '',
        touched.current.statements[1] ? current[1] : savedStatements[1] ?? '',
        touched.current.statements[2] ? current[2] : savedStatements[2] ?? '',
      ]);
    }
    if (!touched.current.lieIndex && mine.twoTruths) {
      setLieIndex(mine.twoTruths.lieIndex);
    }
  }, [
    collect?.mine.confession,
    collect?.mine.twoTruths?.lieIndex,
    collect?.mine.twoTruths?.statements,
  ]);

  useEffect(() => {
    if (!focusAfterStarter.current) return;
    const textarea = confessionRef.current;
    if (textarea) {
      textarea.focus();
      textarea.setSelectionRange(textarea.value.length, textarea.value.length);
    }
    focusAfterStarter.current = false;
  }, [confession]);

  const me = room.players.find((player) => player.id === room.meId);
  const isSpectator = !me || me.isSpectator;
  const needs = collect?.needs ?? [];
  const activePlayers = room.players.filter((player) => !player.isSpectator);
  const connectedPlayers = activePlayers.filter((player) => player.connected);
  const doneIds = collect?.doneIds ?? [];
  const connectedDoneCount = connectedPlayers.filter((player) =>
    doneIds.includes(player.id)
  ).length;
  const isMeDone = doneIds.includes(room.meId);
  const remainingSeconds =
    room.phaseEndsAt === undefined
      ? undefined
      : Math.max(0, Math.ceil((room.phaseEndsAt - now) / 1000));

  const normalizedConfession = normalizeText(confession);
  const confessionValid = normalizedConfession.length >= 3 && normalizedConfession.length <= 160;
  const savedConfession = collect?.mine.confession;
  const confessionUnchanged =
    savedConfession !== undefined &&
    normalizedConfession === normalizeText(savedConfession);

  const normalizedStatements: Statements = [
    normalizeText(statements[0]),
    normalizeText(statements[1]),
    normalizeText(statements[2]),
  ];
  const statementsValid = normalizedStatements.every(
    (statement) => statement.length >= 2 && statement.length <= 100
  );
  const savedTruths = collect?.mine.twoTruths;
  const truthsUnchanged =
    savedTruths !== undefined &&
    normalizedStatements.every(
      (statement, index) =>
        statement === normalizeText(savedTruths.statements[index] ?? '')
    ) &&
    lieIndex === savedTruths.lieIndex;

  const updateStatement = (index: number, value: string) => {
    touched.current.statements[index] = true;
    setStatements((current) => {
      const next: Statements = [...current];
      next[index] = value;
      return next;
    });
  };

  const submitConfession = () => {
    if (!confessionValid || confessionUnchanged) return;
    actions.onSubmitCollect({ confession: normalizedConfession });
  };

  const submitTruths = () => {
    if (!statementsValid || lieIndex === undefined || truthsUnchanged) return;
    actions.onSubmitCollect({
      twoTruths: { statements: normalizedStatements, lieIndex },
    });
  };

  const submitButtonClass =
    'w-full whitespace-normal text-center sm:w-auto';

  return (
    <div className="relative min-h-[100dvh] overflow-x-clip bg-sky-bg pb-[max(2rem,env(safe-area-inset-bottom))] text-ink">
      <ModePatternBg pattern="question" />
      <TopNav leftLabel="No Lies!" maxWidth="6xl" />

      <main className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-8 pt-3 sm:px-8 lg:px-10">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="font-mono text-xs font-extrabold uppercase tracking-wider text-ink">
              BEFORE THE GAME
            </p>
            <h1 className="mt-1 break-words font-display text-[clamp(2rem,4vw,3.25rem)] font-extrabold leading-tight">
              Drop your confession
            </h1>
            <p className="mt-2 font-semibold text-ink">
              Everyone drops something first. Then the game starts.
            </p>
            {needs.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {needs.map((modeId) => {
                  const meta = MODE_META[modeId];
                  return (
                    <span
                      key={modeId}
                      className="inline-flex min-h-10 items-center gap-2 rounded-full border-2 border-ink bg-surface px-3 py-1 font-extrabold shadow-[2px_2px_0_#1F1F1F]"
                    >
                      <span aria-hidden="true">{meta.emoji}</span>
                      <span>{meta.label}</span>
                    </span>
                  );
                })}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2 rounded-full border-[3px] border-ink bg-surface px-4 py-2 font-mono text-sm font-extrabold tabular-nums shadow-[3px_3px_0_#1F1F1F]">
            <Clock className="h-4 w-4" aria-hidden="true" />
            <span>
              {remainingSeconds === undefined ? '—' : `${remainingSeconds}s`}
            </span>
          </div>
        </header>

        <p className="mb-5 rounded-[14px] border-[3px] border-ink bg-lemon-bg px-4 py-3 text-sm font-extrabold text-ink shadow-[3px_3px_0_#1F1F1F]">
          Don&apos;t name or expose people who aren&apos;t here.
        </p>

        {!collect ? (
          <GameCard label="ONE MOMENT" isLive={false} padding="lg">
            <div className="flex flex-col items-center gap-3 text-center">
              <Mascot mood="thinking" size="md" />
              <p className="font-display text-xl font-extrabold">
                Getting the writing room ready…
              </p>
            </div>
          </GameCard>
        ) : (
          <>
            {isSpectator && (
              <div className="mb-5 flex items-center gap-3 rounded-[18px] border-[3px] border-ink bg-surface px-4 py-3 shadow-[4px_4px_0_#1F1F1F]">
                <Mascot mood="neutral" size="sm" />
                <p className="font-display font-extrabold">
                  You&apos;re watching this game.
                </p>
              </div>
            )}

            {!isSpectator && isMeDone && (
              <div
                role="status"
                aria-live="polite"
                className="mb-5 flex items-center gap-3 rounded-[18px] border-[3px] border-ink bg-mint-bg px-4 py-3 shadow-[4px_4px_0_#1F1F1F]"
              >
                <Mascot mood="smug" size="sm" color="#FFFFFF" />
                <p className="font-display font-extrabold">Waiting for the others…</p>
              </div>
            )}

            <section
              aria-label="Player submission progress"
              className="mb-6 rounded-[20px] border-[3px] border-ink bg-cream p-4 shadow-[4px_4px_0_#1F1F1F] sm:p-5"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-mono text-xs font-extrabold uppercase tracking-wider">
                  THE TABLE
                </h2>
                <p className="font-mono text-sm font-extrabold tabular-nums" aria-live="polite">
                  {connectedDoneCount} of {connectedPlayers.length} done
                </p>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-3">
                {activePlayers.map((player) => {
                  const done = doneIds.includes(player.id);
                  return (
                    <div
                      key={player.id}
                      className="relative flex min-w-14 flex-col items-center gap-1"
                      aria-label={`${player.name}${done ? ', done' : ', not done'}${player.connected ? '' : ', disconnected'}`}
                    >
                      <Avatar
                        name={player.name}
                        color={player.color}
                        size="sm"
                        isHost={player.isHost}
                        dimmed={!player.connected}
                        disconnected={!player.connected}
                      />
                      {done && (
                        <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-ink bg-winner text-ink">
                          <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                        </span>
                      )}
                      <span className="max-w-20 truncate text-xs font-bold">
                        {player.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {isSpectator && (
              <section
                aria-label="Writing modes"
                className={`grid grid-cols-1 gap-5 ${
                  needs.length > 1 ? 'lg:grid-cols-2' : ''
                }`}
              >
                {needs.map((modeId) => (
                  <GameCard
                    key={modeId}
                    label={`${MODE_META[modeId].emoji} ${MODE_META[modeId].label}`}
                    isLive={false}
                    padding="md"
                  >
                    <p className="break-words font-display font-extrabold">
                      The players are writing their stories. No peeking 🤫
                    </p>
                  </GameCard>
                ))}
              </section>
            )}

            {!isSpectator && (
              <section
                aria-label="Your submissions"
                className={`grid grid-cols-1 gap-5 ${
                  needs.length > 1 ? 'lg:grid-cols-2' : ''
                }`}
              >
                {needs.includes('WHO_SAID_IT') && (
                  <GameCard
                    label={`${MODE_META.WHO_SAID_IT.emoji} ${MODE_META.WHO_SAID_IT.label}`}
                    isLive={false}
                    padding="md"
                    className="min-w-0"
                  >
                    <div className="space-y-4">
                      <div>
                        <p className="mb-2 font-mono text-xs font-extrabold uppercase tracking-wide">
                          NEED A SPARK?
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {(collect.prompts.WHO_SAID_IT ?? []).map((prompt, index) => (
                            <button
                              key={`${index}-${prompt}`}
                              type="button"
                              onClick={() => {
                                if (confession !== '') return;
                                const starter = `${prompt.replace(/…\s*$/, '').replace(/\s+$/, '')} `;
                                touched.current.confession = true;
                                focusAfterStarter.current = true;
                                setConfession(starter);
                              }}
                              className="min-h-[52px] max-w-full break-words rounded-full border-2 border-ink bg-surface px-4 py-2 text-left text-sm font-bold text-ink shadow-[2px_2px_0_#1F1F1F] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent"
                            >
                              {prompt}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="collect-confession"
                          className="mb-2 block font-display font-extrabold"
                        >
                          Your anonymous confession
                        </label>
                        <textarea
                          ref={confessionRef}
                          id="collect-confession"
                          rows={4}
                          value={confession}
                          onChange={(event) => {
                            touched.current.confession = true;
                            setConfession(event.target.value);
                          }}
                          placeholder="Drop a confession the gang can guess…"
                          className="w-full resize-y rounded-[16px] border-[3px] border-ink bg-surface p-3.5 text-base font-semibold text-ink shadow-[3px_3px_0_#1F1F1F] placeholder:text-ink-muted focus:outline-none focus-visible:ring-[3px] focus-visible:ring-accent focus-visible:ring-offset-2"
                        />
                        <p
                          className={`mt-2 text-right font-mono text-xs font-extrabold ${
                            confessionValid ? 'text-ink' : 'text-tomato-bg'
                          }`}
                          aria-live="polite"
                        >
                          {normalizedConfession.length}/160
                        </p>
                      </div>

                      {savedConfession !== undefined ? (
                        <div className="rounded-[14px] border-2 border-ink bg-mint-bg p-3">
                          <p className="font-mono text-xs font-extrabold uppercase">
                            Locked in ✓
                          </p>
                          <p className="mt-1 break-words font-semibold">
                            &ldquo;{savedConfession}&rdquo;
                          </p>
                          <p className="mt-2 text-sm font-bold">
                            Locked in. You can still edit it until everyone&apos;s done.
                          </p>
                        </div>
                      ) : (
                        <p className="font-mono text-xs font-extrabold uppercase text-ink-muted">
                          Not submitted
                        </p>
                      )}

                      <ActionButton
                        variant="primary"
                        className={submitButtonClass}
                        disabled={!confessionValid || confessionUnchanged}
                        onClick={submitConfession}
                      >
                        {savedConfession === undefined ? 'Drop it 🤫' : 'Update'}
                      </ActionButton>
                    </div>
                  </GameCard>
                )}

                {needs.includes('TWO_TRUTHS') && (
                  <GameCard
                    label={`${MODE_META.TWO_TRUTHS.emoji} ${MODE_META.TWO_TRUTHS.label}`}
                    isLive={false}
                    padding="md"
                    className="min-w-0"
                  >
                    <div className="space-y-4">
                      <div>
                        <p className="mb-2 font-mono text-xs font-extrabold uppercase tracking-wide">
                          IDEA CARDS
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {(collect.prompts.TWO_TRUTHS ?? []).map((prompt, index) => (
                            <button
                              key={`${index}-${prompt}`}
                              type="button"
                              onClick={() => setSelectedIdea(prompt)}
                              className="min-h-[52px] max-w-full break-words rounded-full border-2 border-ink bg-surface px-4 py-2 text-left text-sm font-bold text-ink shadow-[2px_2px_0_#1F1F1F] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent"
                            >
                              {prompt}
                            </button>
                          ))}
                        </div>
                        {selectedIdea && (
                          <p className="mt-3 break-words rounded-[12px] border-2 border-ink bg-lemon-bg px-3 py-2 text-sm font-bold">
                            Idea: {selectedIdea}
                          </p>
                        )}
                      </div>

                      <fieldset className="space-y-3">
                        <legend className="mb-2 font-display font-extrabold">
                          Add three statements. Pick the lie.
                        </legend>
                        {statements.map((statement, index) => {
                          const valid = isLengthValid(statement, 2, 100);
                          const normalizedLength = normalizeText(statement).length;
                          const radioId = `collect-lie-${index + 1}`;
                          const inputId = `collect-truth-${index + 1}`;
                          return (
                            <div
                              key={index}
                              className="min-w-0 rounded-[14px] border-2 border-ink bg-surface p-3 shadow-[2px_2px_0_#1F1F1F]"
                            >
                              <label
                                htmlFor={inputId}
                                className="mb-2 block text-sm font-extrabold"
                              >
                                Statement {index + 1}
                              </label>
                              <input
                                id={inputId}
                                type="text"
                                value={statement}
                                onChange={(event) =>
                                  updateStatement(index, event.target.value)
                                }
                                placeholder={`Statement ${index + 1}`}
                                className="min-h-[52px] w-full min-w-0 rounded-[12px] border-2 border-ink bg-cream px-3 py-2 font-semibold text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-[3px] focus-visible:ring-accent focus-visible:ring-offset-2"
                              />
                              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                                <span
                                  className={`font-mono text-xs font-extrabold ${
                                    valid ? 'text-ink' : 'text-tomato-bg'
                                  }`}
                                  aria-live="polite"
                                >
                                  {normalizedLength}/100
                                </span>
                                <label
                                  htmlFor={radioId}
                                  className={`inline-flex min-h-[52px] cursor-pointer items-center gap-2 rounded-full border-2 border-ink px-3 py-2 text-sm font-extrabold focus-within:ring-[3px] focus-within:ring-accent ${
                                    lieIndex === index
                                      ? 'bg-winner shadow-[2px_2px_0_#1F1F1F]'
                                      : 'bg-cream'
                                  }`}
                                >
                                  <input
                                    id={radioId}
                                    type="radio"
                                    name="collect-lie-index"
                                    checked={lieIndex === index}
                                    onChange={() => {
                                      touched.current.lieIndex = true;
                                      setLieIndex(index);
                                    }}
                                    className="h-4 w-4 accent-ink"
                                  />
                                  <span>This one&apos;s the lie</span>
                                </label>
                              </div>
                            </div>
                          );
                        })}
                      </fieldset>

                      {savedTruths !== undefined ? (
                        <div className="rounded-[14px] border-2 border-ink bg-mint-bg p-3">
                          <p className="font-mono text-xs font-extrabold uppercase">
                            Locked in ✓
                          </p>
                          <ol className="mt-2 list-inside list-decimal space-y-1">
                            {savedTruths.statements.map((statement, index) => (
                              <li
                                key={index}
                                className="break-words font-semibold"
                              >
                                {statement}
                                {savedTruths.lieIndex === index ? ' — the lie' : ''}
                              </li>
                            ))}
                          </ol>
                          <p className="mt-2 text-sm font-bold">
                            Locked in. You can still edit it until everyone&apos;s done.
                          </p>
                        </div>
                      ) : (
                        <p className="font-mono text-xs font-extrabold uppercase text-ink-muted">
                          Not submitted
                        </p>
                      )}

                      <ActionButton
                        variant="primary"
                        className={submitButtonClass}
                        disabled={
                          !statementsValid || lieIndex === undefined || truthsUnchanged
                        }
                        onClick={submitTruths}
                      >
                        {savedTruths === undefined ? 'Lock in my three 🤥' : 'Update'}
                      </ActionButton>
                    </div>
                  </GameCard>
                )}
              </section>
            )}

            {me?.isHost && (
              <div className="mt-6 flex justify-center">
                {connectedPlayers.length > 0 &&
                connectedDoneCount < connectedPlayers.length / 2 ? (
                  <details className="w-full max-w-md rounded-[18px] border-[3px] border-ink bg-surface p-3 shadow-[4px_4px_0_#1F1F1F]">
                    <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-center rounded-full bg-ink px-6 py-3 text-center font-extrabold text-cream focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent focus-visible:ring-offset-2">
                      Start now
                    </summary>
                    <p className="py-3 text-center font-display font-extrabold">
                      Start without everyone?
                    </p>
                    <ActionButton
                      variant="primary"
                      fullWidth
                      onClick={actions.onNext}
                    >
                      Start now
                    </ActionButton>
                  </details>
                ) : (
                  <ActionButton variant="primary" onClick={actions.onNext}>
                    Start now
                  </ActionButton>
                )}
              </div>
            )}

            {isSpectator && (
              <p className="mt-5 text-center font-marker text-lg">
                Sit tight, the stories are coming…
              </p>
            )}
          </>
        )}
      </main>
    </div>
  );
};
