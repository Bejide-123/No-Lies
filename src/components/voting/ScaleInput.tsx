import React from 'react';
import { triggerTap } from '../../utils/haptics';

interface ScaleInputProps {
  value: 1 | 2 | 3 | 4 | 5;
  locked: boolean;
  onChange: (value: 1 | 2 | 3 | 4 | 5) => void;
}

const SCALE_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  1: 'Absolute nonsense',
  2: 'Small cap',
  3: 'Depends on mood',
  4: 'Lowkey true',
  5: '100% pure facts',
};

export const ScaleInput: React.FC<ScaleInputProps> = ({
  value,
  locked,
  onChange,
}) => {
  const steps: (1 | 2 | 3 | 4 | 5)[] = [1, 2, 3, 4, 5];

  return (
    <div className="relative space-y-5 py-2">
      {/* Big active readout */}
      <div className="flex items-center justify-between rounded-[16px] border-[3px] border-ink bg-surface px-4 py-3 shadow-[4px_4px_0_#1F1F1F]">
        <span className="text-sm sm:text-base font-bold text-ink-muted">Your verdict</span>
        <div className="flex items-center gap-2.5">
          <span className="rounded-full border-2 border-ink bg-winner px-3 py-0.5 font-mono text-base font-extrabold text-ink">
            {value}/5
          </span>
          <span className="font-display font-extrabold text-base sm:text-lg text-ink">
            {SCALE_LABELS[value]}
          </span>
        </div>
      </div>

      {/* 5-point stepped buttons */}
      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {steps.map((pt) => {
          const isSelected = value === pt;
          return (
            <button
              key={pt}
              type="button"
              disabled={locked}
              onClick={() => {
                triggerTap();
                onChange(pt);
              }}
              className={`min-h-[58px] rounded-[16px] border-[3px] border-ink font-display font-extrabold text-2xl transition-all duration-[120ms] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent focus-visible:ring-offset-2 cursor-pointer disabled:cursor-default motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0 ${
                isSelected
                  ? 'bg-winner text-ink translate-x-[3px] translate-y-[3px] shadow-none'
                  : 'bg-surface text-ink shadow-[4px_4px_0_#1F1F1F] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#1F1F1F] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none'
              }`}
            >
              {pt}
            </button>
          );
        })}
      </div>

      {/* Range slider + emoji ends */}
      <div className="flex items-center gap-3 pt-1">
        <span className="text-2xl select-none" aria-label="Disagree">
          😤
        </span>
        <input
          type="range"
          min={1}
          max={5}
          step={1}
          value={value}
          disabled={locked}
          onChange={(e) => onChange(Number(e.target.value) as 1 | 2 | 3 | 4 | 5)}
          aria-label="Agree or disagree scale"
          className="w-full h-3 rounded-full accent-ink cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent focus-visible:ring-offset-2"
        />
        <span className="text-2xl select-none" aria-label="Agree">
          💯
        </span>
      </div>

      <div className="flex items-center justify-between font-marker text-base sm:text-lg text-ink px-1">
        <span>Hard pass</span>
        <span>Stand on business</span>
      </div>

      {locked && (
        <span className="animate-stamp-in pointer-events-none absolute -top-2 right-2 rounded-[10px] border-[2.5px] border-ink bg-tomato-bg px-2.5 py-0.5 font-mono text-xs font-extrabold uppercase tracking-wider text-white shadow-[2px_2px_0_#1F1F1F]">
          LOCKED IN
        </span>
      )}
    </div>
  );
};
