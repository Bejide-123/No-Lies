import React, { useEffect, useRef, useState } from 'react';
import { Check, Crown } from 'lucide-react';
import { ActionButton } from '../components/ActionButton';
import { HighlightPill } from '../components/HighlightPill';
import { MarkerAnnotation, SparkleSticker } from '../components/stickers/DecorativeStickers';
import { ModePatternBg } from '../components/stickers/ModePatternBg';
import { TopNav } from '../components/TopNav';
import { ALL_MODES } from '../theme/modes';
import { PACKS, PLAYABLE_MODES } from '../lib/gameConfig';
import { MODE_META as MODE_INFO } from '../lib/modeMeta';
import { usePhaseHeadingFocus } from '../lib/usePhaseHeadingFocus';
import type { ModeId, RoomActions, RoomConfig } from '../types';
import { triggerTap } from '../utils/haptics';

interface CreateRoomScreenProps {
  initialConfig?: RoomConfig;
  actions: RoomActions;
  onBack: () => void;
}

const ROUND_OPTIONS = [5, 10, 15] as const;
const TIMER_OPTIONS = [15, 30, 45] as const;

export const CreateRoomScreen: React.FC<CreateRoomScreenProps> = ({
  initialConfig,
  actions,
  onBack,
}) => {
  const headingRef = usePhaseHeadingFocus();
  const [nickname, setNickname] = useState('Ada');
  const [modes, setModes] = useState<ModeId[]>(
    initialConfig?.modes.filter((mode) => PLAYABLE_MODES.includes(mode)) ??
      ['MOST_LIKELY_TO', 'HOT_TAKES', 'WOULD_YOU_RATHER']
  );
  const [rounds, setRounds] = useState<number>(initialConfig?.rounds ?? 10);
  const [stepSeconds, setStepSeconds] = useState<number>(initialConfig?.stepSeconds ?? 30);
  const [packs, setPacks] = useState<string[]>(
    initialConfig?.packs ?? []
  );
  const [contentLevel, setContentLevel] = useState<'GENERAL' | 'MIXED'>(
    initialConfig?.contentLevel ?? 'GENERAL'
  );
  const [showContentWarning, setShowContentWarning] = useState(false);
  const [expandedMode, setExpandedMode] = useState<ModeId | null>(null);
  const contentWarningDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = contentWarningDialogRef.current;
    if (!dialog) return;

    if (showContentWarning && !dialog.open) {
      dialog.showModal();
    } else if (!showContentWarning && dialog.open) {
      dialog.close();
    }
  }, [showContentWarning]);

  const toggleMode = (modeId: ModeId) => {
    triggerTap();
    setModes((prev) => {
      if (prev.includes(modeId)) {
        return prev.length > 1 ? prev.filter((m) => m !== modeId) : prev;
      }
      return [...prev, modeId];
    });
  };

  const togglePack = (packId: string) => {
    triggerTap();
    setPacks((prev) => {
      if (prev.includes(packId)) {
        return prev.length > 1 ? prev.filter((p) => p !== packId) : prev;
      }
      return [...prev, packId];
    });
  };

  const canCreate = nickname.trim().length > 0 && modes.length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canCreate) return;
    actions.onCreateRoom(nickname.trim(), {
      modes,
      rounds,
      stepSeconds,
      packs,
      contentLevel,
    });
  };

  return (
    <div className="relative min-h-[100dvh] bg-sky-bg text-ink overflow-x-clip pb-[max(3rem,env(safe-area-inset-bottom))]">
      <ModePatternBg pattern="star" />
      <TopNav leftLabel="Back" onBack={onBack} maxWidth="5xl" />

      <main className="relative z-10 animate-screen-in w-full max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 2xl:px-16 pt-4">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 ref={headingRef} tabIndex={-1} className="font-display font-extrabold text-[clamp(2.25rem,4vw+0.75rem,3.75rem)] leading-[1.02] tracking-tight text-ink focus:outline-none">
              Set the{' '}
              <span className="inline-block -rotate-2 motion-reduce:rotate-0">
                <HighlightPill bg="lemon">chaos</HighlightPill>
              </span>
            </h1>
            <p className="mt-3 text-base sm:text-lg font-semibold text-ink max-w-2xl">
              Pick your modes, set the pace, and open the table.
            </p>
          </div>
          <SparkleSticker color="#FF8FC7" size={40} className="hidden sm:block rotate-12" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">
          {/* Nickname Card */}
          <section className="bg-cream rounded-[24px] border-[3px] border-ink p-6 sm:p-8 shadow-[6px_6px_0_#1F1F1F]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <label
                htmlFor="host-nickname"
                className="font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-ink"
              >
                YOUR NICKNAME
              </label>
              <MarkerAnnotation text="host wears the crown" arrowDirection="down-left" />
            </div>
            <input
              id="host-nickname"
              type="text"
              maxLength={18}
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="e.g. Ada, Tunde, Chief..."
              className="w-full max-w-md rounded-[16px] border-[3px] border-ink bg-surface px-4 py-3.5 text-lg font-display font-extrabold text-ink shadow-[4px_4px_0_#1F1F1F] placeholder:text-ink-muted focus:bg-winner/15 focus:outline-none focus-visible:ring-[3px] focus-visible:ring-accent focus-visible:ring-offset-2 transition-colors"
            />
          </section>

          {/* Modes Sticker Grid */}
          <section className="bg-cream rounded-[24px] border-[3px] border-ink p-6 sm:p-8 shadow-[6px_6px_0_#1F1F1F]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <span className="font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-ink">
                GAME MODES · {modes.length} PICKED
              </span>
              <span className="font-marker text-base sm:text-lg text-ink">
                mix &amp; match the vibes
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
              {ALL_MODES.map((mode, idx) => {
                const selected = modes.includes(mode.id);
                const playable = PLAYABLE_MODES.includes(mode.id);
                const tilt = idx % 2 === 0 ? '-rotate-[0.75deg]' : 'rotate-[0.75deg]';
                const modeInfo = MODE_INFO[mode.id];
                const helpOpen = expandedMode === mode.id;
                const helpId = `mode-how-to-${mode.id}`;
                return (
                  <div
                    key={mode.id}
                    className={`relative rounded-[18px] border-[3px] border-ink transition-all duration-[120ms] ${
                      playable
                        ? 'motion-reduce:rotate-0 motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0'
                        : 'opacity-45 grayscale'
                    } ${
                      mode.tileBgClass
                    } ${tilt} ${
                      playable && selected
                        ? 'shadow-[4px_4px_0_#1F1F1F] opacity-100'
                        : playable
                          ? 'opacity-65 shadow-[2px_2px_0_#1F1F1F] hover:opacity-100 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#1F1F1F]'
                          : 'shadow-[2px_2px_0_#1F1F1F]'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={!playable}
                      aria-pressed={selected}
                      onClick={() => {
                        if (playable) toggleMode(mode.id);
                      }}
                      className="w-full rounded-[15px] p-4 text-left focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent focus-visible:ring-offset-2 disabled:cursor-not-allowed"
                    >
                      <div className="mb-2 flex items-start justify-between gap-2 pr-12">
                        <span aria-hidden="true" className="text-2xl leading-none">{modeInfo.emoji}</span>
                        {playable ? (
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-full border-2 border-ink transition-colors ${
                              selected
                                ? 'bg-ink text-winner'
                                : 'bg-surface text-transparent'
                            }`}
                          >
                            <Check className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
                          </span>
                        ) : (
                          <span className="rounded-full border-2 border-ink bg-surface px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider text-ink">
                            Coming soon
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-base font-extrabold leading-snug text-ink sm:text-lg">
                        {modeInfo.label}
                      </h3>
                      <p className="mt-1 break-words text-xs font-semibold leading-relaxed text-ink/90 sm:text-sm">
                        {modeInfo.tagline}
                      </p>
                      {modeInfo.needsWriting && (
                        <span className="mt-2 inline-flex rounded-full border-2 border-ink bg-winner px-2.5 py-1 font-mono text-[10px] font-extrabold uppercase tracking-wide text-ink">
                          <span aria-hidden="true">✍️</span> everyone writes something first
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      aria-label={`How to play ${modeInfo.label}`}
                      aria-expanded={helpOpen}
                      aria-controls={helpId}
                      onClick={() =>
                        setExpandedMode((current) =>
                          current === mode.id ? null : mode.id
                        )
                      }
                      className="absolute right-2 top-2 flex h-[52px] w-[52px] items-center justify-center rounded-full border-2 border-ink bg-surface font-display text-xl font-extrabold text-ink shadow-[2px_2px_0_#1F1F1F] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent"
                    >
                      <span aria-hidden="true">?</span>
                    </button>
                    {helpOpen && (
                      <p
                        id={helpId}
                        className="mx-4 mb-4 break-words rounded-[12px] border-2 border-ink bg-surface px-3 py-2 text-sm font-semibold leading-relaxed text-ink"
                      >
                        {modeInfo.howToPlay}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Settings Row: Rounds, Timer, Packs */}
          <section className="bg-cream rounded-[24px] border-[3px] border-ink p-6 sm:p-8 shadow-[6px_6px_0_#1F1F1F] space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <span className="block font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-ink mb-3">
                  ROUNDS
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {ROUND_OPTIONS.map((count) => {
                    const active = rounds === count;
                    return (
                      <button
                        key={count}
                        type="button"
                        onClick={() => {
                          triggerTap();
                          setRounds(count);
                        }}
                        className={`min-h-[52px] rounded-full border-[3px] border-ink font-display font-extrabold text-xl transition-all duration-[120ms] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent focus-visible:ring-offset-2 cursor-pointer motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 ${
                          active
                            ? 'bg-winner text-ink translate-x-[2px] translate-y-[2px] shadow-none'
                            : 'bg-surface text-ink shadow-[4px_4px_0_#1F1F1F] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0_#1F1F1F]'
                        }`}
                      >
                        {count}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <span className="block font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-ink mb-3">
                  TIMER
                </span>
                <div className="grid grid-cols-3 gap-2.5">
                  {TIMER_OPTIONS.map((sec) => {
                    const active = stepSeconds === sec;
                    return (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => {
                          triggerTap();
                          setStepSeconds(sec);
                        }}
                        className={`min-h-[52px] rounded-full border-[3px] border-ink font-display font-extrabold text-lg transition-all duration-[120ms] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent focus-visible:ring-offset-2 cursor-pointer motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 ${
                          active
                            ? 'bg-winner text-ink translate-x-[2px] translate-y-[2px] shadow-none'
                            : 'bg-surface text-ink shadow-[4px_4px_0_#1F1F1F] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0_#1F1F1F]'
                        }`}
                      >
                        {sec}s
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <span className="block font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-ink mb-3">
                QUESTION PACKS
              </span>
              <p className="mb-3 text-sm font-semibold text-ink-muted">
                No packs selected means the server will use all categories.
              </p>
              <div className="flex flex-wrap gap-2.5">
                {PACKS.map((pack) => {
                  const active = packs.includes(pack.id);
                  return (
                    <button
                      key={pack.id}
                      type="button"
                      onClick={() => togglePack(pack.id)}
                      className={`inline-flex min-h-[52px] items-center gap-2 rounded-full border-[3px] border-ink px-4 py-2 text-sm font-extrabold transition-all duration-[120ms] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent focus-visible:ring-offset-2 cursor-pointer motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 ${
                        active
                          ? 'bg-ink text-winner translate-x-[2px] translate-y-[2px] shadow-none'
                          : 'bg-surface text-ink shadow-[4px_4px_0_#1F1F1F] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:rotate-[1.5deg]'
                      }`}
                    >
                      <span>{pack.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-[16px] border-[3px] border-ink bg-surface p-4">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <span className="block font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-ink">
                    18+ QUESTIONS
                  </span>
                  <p className="mt-1 text-sm font-semibold text-ink-muted">
                    Include personal, mature questions.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-label="18+ questions"
                  aria-checked={contentLevel === 'MIXED'}
                  onClick={() => {
                    triggerTap();
                    if (contentLevel === 'MIXED') {
                      setContentLevel('GENERAL');
                      return;
                    }
                    setShowContentWarning(true);
                  }}
                  className={`relative h-[52px] w-[84px] shrink-0 rounded-full border-[3px] border-ink transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent ${
                    contentLevel === 'MIXED' ? 'bg-tomato-bg' : 'bg-cream'
                  }`}
                >
                  <span
                    className={`absolute left-1 top-1/2 h-5 w-5 rounded-full border-2 border-ink bg-surface shadow-sm transition-transform ${
                      contentLevel === 'MIXED'
                        ? '-translate-y-1/2 translate-x-[44px]'
                        : '-translate-y-1/2'
                    }`}
                  />
                </button>
              </div>
            </div>
          </section>

          <div className="flex justify-end pt-1">
            <ActionButton
              type="submit"
              variant="primary"
              disabled={!canCreate}
              icon={<Crown className="h-5 w-5 stroke-[2.5]" />}
            >
              Oya, create room
            </ActionButton>
          </div>
        </form>
      </main>
      <dialog
        ref={contentWarningDialogRef}
        aria-labelledby="content-warning-title"
        onCancel={(event) => {
          event.preventDefault();
          setShowContentWarning(false);
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            setShowContentWarning(false);
          }
        }}
        className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none border-0 bg-transparent p-0 text-ink backdrop:bg-ink/60"
      >
        <div className="flex min-h-full items-end justify-center p-3 sm:items-center">
          <section className="w-full max-w-lg rounded-t-[24px] border-[3px] border-ink bg-cream p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-[6px_6px_0_#1F1F1F] sm:p-8 lg:rounded-[24px]">
            <h2
              id="content-warning-title"
              className="font-display text-2xl font-extrabold text-ink"
            >
              Turn on 18+ questions?
            </h2>
            <p className="mt-3 text-base font-semibold leading-relaxed text-ink">
              These prompts can get personal or mature. Everyone in the room will be told that 18+ is on.
            </p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <ActionButton
                variant="secondary"
                onClick={() => setShowContentWarning(false)}
              >
                Not now
              </ActionButton>
              <ActionButton
                variant="primary"
                onClick={() => {
                  setContentLevel('MIXED');
                  setShowContentWarning(false);
                }}
              >
                Enable 18+
              </ActionButton>
            </div>
          </section>
        </div>
      </dialog>
    </div>
  );
};
