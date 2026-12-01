import React from 'react';
import { Check } from 'lucide-react';
import { triggerTap } from '../../utils/haptics';

interface GuessJudgeProps {
  options: string[];
  selectedIndexes: number[];
  readOnly?: boolean;
  locked?: boolean;
  onToggle?: (index: number) => void;
}

export const GuessJudge: React.FC<GuessJudgeProps> = ({
  options,
  selectedIndexes,
  readOnly = false,
  locked = false,
  onToggle,
}) => (
  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
    {options.map((guess, index) => {
      const selected = selectedIndexes.includes(index);
      const className = `flex min-h-[60px] w-full items-center justify-between gap-3 rounded-[18px] border-[3px] border-ink px-4 py-3 text-left shadow-[4px_4px_0_#1F1F1F] ${
        selected ? 'translate-x-[3px] translate-y-[3px] bg-winner shadow-none' : 'bg-surface'
      }`;
      const content = (
        <>
          <span className="min-w-0 flex-1 break-words font-sans text-base font-bold text-ink">
            {guess}
          </span>
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink ${
              selected ? 'bg-ink text-white' : 'bg-cream text-ink'
            }`}
            aria-hidden="true"
          >
            {selected && <Check className="h-4 w-4 stroke-[3]" />}
          </span>
        </>
      );

      return readOnly || !onToggle ? (
        <div key={index} className={`${className} bg-surface`}>
          {content}
        </div>
      ) : (
        <button
          key={index}
          type="button"
          disabled={locked}
          aria-pressed={selected}
          onClick={() => {
            if (locked) return;
            triggerTap();
            onToggle(index);
          }}
          className={`${className} cursor-pointer transition-all motion-reduce:transition-none motion-reduce:transform-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent disabled:cursor-default`}
        >
          {content}
        </button>
      );
    })}
  </div>
);
