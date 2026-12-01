import React, { useRef, useState } from 'react';
import { ArrowRight, ClipboardPaste } from 'lucide-react';
import { ActionButton } from '../components/ActionButton';
import { GameCard } from '../components/GameCard';
import { HighlightPill } from '../components/HighlightPill';
import { MarkerAnnotation } from '../components/stickers/DecorativeStickers';
import { Mascot } from '../components/stickers/Mascot';
import { ModePatternBg } from '../components/stickers/ModePatternBg';
import { TopNav } from '../components/TopNav';
import { usePhaseHeadingFocus } from '../lib/usePhaseHeadingFocus';
import type { RoomActions } from '../types';
import { triggerTap } from '../utils/haptics';

interface JoinRoomScreenProps {
  actions: RoomActions;
  onBack: () => void;
}

export const JoinRoomScreen: React.FC<JoinRoomScreenProps> = ({
  actions,
  onBack,
}) => {
  const headingRef = usePhaseHeadingFocus();
  const [digits, setDigits] = useState<string[]>(['', '', '', '']);
  const [nickname, setNickname] = useState('');
  const [pasteNotice, setPasteNotice] = useState<string | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const code = digits.join('');
  const canJoin = code.length === 4 && nickname.trim().length > 0;

  const applyCodeString = (raw: string) => {
    const cleaned = raw.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(-4);
    if (!cleaned) return;
    const next = ['', '', '', ''];
    for (let i = 0; i < cleaned.length; i++) {
      next[i] = cleaned[i];
    }
    setDigits(next);
    const focusIdx = Math.min(cleaned.length, 3);
    inputRefs.current[focusIdx]?.focus();
  };

  const handleDigitChange = (idx: number, val: string) => {
    const upper = val.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    if (upper.length > 1) {
      applyCodeString(upper);
      return;
    }
    const next = [...digits];
    next[idx] = upper;
    setDigits(next);
    if (upper && idx < 3) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handlePasteFromLink = async () => {
    triggerTap();
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.readText) {
        const text = await navigator.clipboard.readText();
        const match = text.match(/([A-Za-z0-9]{4})\s*$/);
        if (match) {
          applyCodeString(match[1]);
          setPasteNotice(`Filled code ${match[1].toUpperCase()}`);
          return;
        }
      }
    } catch {
      // Clipboard blocked in sandboxed preview
    }
    applyCodeString('XK7P');
    setPasteNotice('Sample invite code XK7P pasted');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canJoin) return;
    actions.onJoinRoom(code, nickname.trim());
  };

  return (
    <div className="relative min-h-[100dvh] bg-sky-bg text-ink flex flex-col overflow-x-clip pb-[max(2rem,env(safe-area-inset-bottom))]">
      <ModePatternBg pattern="question" />
      <TopNav leftLabel="Back" onBack={onBack} maxWidth="5xl" />

      <main className="relative z-10 animate-screen-in flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 2xl:px-16 py-6 sm:py-10 flex flex-col items-center justify-center">
        <div className="w-full max-w-lg">
          <div className="mb-7 flex flex-col items-center text-center gap-3">
            <Mascot mood="thinking" size="sm" color="#7DE0B0" className="rotate-3 motion-reduce:rotate-0" />
            <h1 ref={headingRef} tabIndex={-1} className="font-display font-extrabold text-[clamp(2.25rem,4vw+0.75rem,3.5rem)] leading-tight tracking-tight text-ink focus:outline-none">
              Pull up to the{' '}
              <span className="inline-block rotate-1 motion-reduce:rotate-0">
                <HighlightPill bg="pink">table</HighlightPill>
              </span>
            </h1>
            <p className="text-base sm:text-lg font-semibold text-ink">
              Drop the 4-letter code from your host.
            </p>
          </div>

          <GameCard label="ENTER ROOM CODE" isLive={false} surface="cream" padding="lg">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <div className="grid grid-cols-4 gap-3">
                  {digits.map((char, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        inputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="text"
                      autoCapitalize="characters"
                      maxLength={4}
                      value={char}
                      onChange={(e) => handleDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(idx, e)}
                      aria-label={`Room code character ${idx + 1}`}
                      placeholder="•"
                      className={`h-20 sm:h-24 w-full rounded-[16px] border-[3px] border-ink text-center font-mono text-3xl sm:text-4xl font-extrabold uppercase text-ink placeholder:text-ink-muted focus:outline-none focus-visible:ring-[3px] focus-visible:ring-accent focus-visible:ring-offset-2 transition-all ${
                        char
                          ? 'bg-winner shadow-[4px_4px_0_#1F1F1F]'
                          : 'bg-surface shadow-[3px_3px_0_#1F1F1F] focus:bg-mint-bg/40'
                      }`}
                    />
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handlePasteFromLink}
                    className="inline-flex min-h-[52px] items-center gap-1.5 rounded-full px-2 py-1 text-xs font-extrabold text-ink hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent sm:text-sm cursor-pointer"
                  >
                    <ClipboardPaste className="h-4 w-4" />
                    <span>Paste from invite link</span>
                  </button>
                  {pasteNotice ? (
                    <span className="font-mono text-xs font-bold text-ink">
                      {pasteNotice}
                    </span>
                  ) : (
                    <MarkerAnnotation text="from WhatsApp" arrowDirection="down-left" />
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="join-nickname"
                  className="block font-mono text-xs font-extrabold uppercase tracking-[0.08em] text-ink mb-2"
                >
                  YOUR NICKNAME
                </label>
                <input
                  id="join-nickname"
                  type="text"
                  maxLength={18}
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="What should the gang call you?"
                  className="w-full rounded-[16px] border-[3px] border-ink bg-surface px-4 py-3.5 text-lg font-display font-extrabold text-ink shadow-[4px_4px_0_#1F1F1F] placeholder:text-ink-muted focus:bg-winner/15 focus:outline-none focus-visible:ring-[3px] focus-visible:ring-accent focus-visible:ring-offset-2 transition-colors"
                />
              </div>

              <ActionButton
                type="submit"
                variant="primary"
                fullWidth
                disabled={!canJoin}
                icon={<ArrowRight className="h-5 w-5 stroke-[2.5]" />}
              >
                Join room
              </ActionButton>
            </form>
          </GameCard>
        </div>
      </main>
    </div>
  );
};
