import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { MODE_META } from '../lib/modeMeta';
import type { ModeId } from '../types';

interface HowToPlaySheetProps {
  modes: ModeId[];
  open: boolean;
  onClose: () => void;
}

export const HowToPlaySheet: React.FC<HowToPlaySheetProps> = ({
  modes,
  open,
  onClose,
}) => {
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;

      const dialog = dialogRef.current;
      if (!dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !dialog.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !dialog.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      previouslyFocused?.focus();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/55 p-3 lg:items-center"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="how-to-play-title"
        tabIndex={-1}
        className="animate-screen-in motion-reduce:animate-none max-h-[85dvh] w-full max-w-2xl overflow-y-auto rounded-t-[24px] border-[3px] border-ink bg-cream p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[6px_6px_0_#1F1F1F] focus:outline-none sm:p-7 lg:rounded-[24px]"
      >
        <div className="mb-5 flex items-start justify-between gap-4 border-b-2 border-ink/15 pb-4">
          <div>
            <h2
              id="how-to-play-title"
              className="font-display text-2xl font-extrabold text-ink"
            >
              How to play
            </h2>
            <p className="mt-1 text-sm font-semibold text-ink-muted">
              The modes at this table
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close how to play"
            className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full border-[3px] border-ink bg-surface text-ink shadow-[3px_3px_0_#1F1F1F] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent"
          >
            <X className="h-5 w-5 stroke-[3]" aria-hidden="true" />
          </button>
        </div>

        <ul className="space-y-3">
          {modes.map((modeId) => {
            const mode = MODE_META[modeId];
            return (
              <li
                key={modeId}
                className="rounded-[16px] border-[3px] border-ink bg-surface px-4 py-3 shadow-[3px_3px_0_#1F1F1F]"
              >
                <h3 className="break-words font-display font-extrabold text-ink">
                  <span className="mr-2" aria-hidden="true">{mode.emoji}</span>
                  {mode.label}
                </h3>
                <p className="mt-1 break-words text-sm font-semibold leading-relaxed text-ink">
                  {mode.howToPlay}
                </p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
};
