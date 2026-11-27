import React from 'react';
import { Check } from 'lucide-react';
import { triggerTap } from '../../utils/haptics';

interface PickOptionInputProps {
  options: string[];
  selectedIndex?: number;
  locked: boolean;
  onSelect: (index: number) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const PickOptionInput: React.FC<PickOptionInputProps> = ({
  options,
  selectedIndex,
  locked,
  onSelect,
}) => {
  return (
    <div className="flex flex-col gap-3.5">
      {options.map((opt, idx) => {
        const isSelected = selectedIndex === idx;
        return (
          <button
            key={`${idx}-${opt}`}
            type="button"
            disabled={locked}
            onClick={() => {
              triggerTap();
              onSelect(idx);
            }}
            className={`relative w-full flex items-center justify-between gap-4 text-left rounded-[18px] px-4 sm:px-5 py-4 min-h-[68px] border-[3px] border-ink transition-all duration-[120ms] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent focus-visible:ring-offset-2 cursor-pointer disabled:cursor-default motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 ${
              isSelected
                ? 'bg-winner translate-x-[3px] translate-y-[3px] shadow-none'
                : 'bg-surface shadow-[4px_4px_0_#1F1F1F] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#1F1F1F] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none'
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-ink font-mono text-sm font-extrabold ${
                  isSelected ? 'bg-ink text-winner' : 'bg-cream text-ink'
                }`}
              >
                {OPTION_LETTERS[idx] ?? idx + 1}
              </span>
              <span className="font-sans font-bold text-base sm:text-lg text-ink leading-snug">
                {opt}
              </span>
            </div>

            {isSelected && !locked && (
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-ink text-white">
                <Check className="h-4 w-4 stroke-[3]" />
              </span>
            )}

            {isSelected && locked && (
              <span className="animate-stamp-in shrink-0 rounded-[10px] border-[2.5px] border-ink bg-tomato-bg px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase tracking-wider text-white shadow-[2px_2px_0_#1F1F1F]">
                LOCKED IN
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
