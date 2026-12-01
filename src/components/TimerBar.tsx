import React from 'react';
import { Clock } from 'lucide-react';
import { MOCK_REFERENCE_NOW } from '../lib/mockTime';

interface TimerBarProps {
  seconds: number;
  phaseEndsAt?: number;
  referenceNow?: number;
}

export const TimerBar: React.FC<TimerBarProps> = ({
  seconds,
  phaseEndsAt,
  referenceNow =
    typeof import.meta.env === 'object' && import.meta.env.DEV
      ? MOCK_REFERENCE_NOW
      : Date.now(),
}) => {
  const totalMs = Math.max(1, seconds) * 1000;
  const remainingMs = phaseEndsAt ? Math.max(0, phaseEndsAt - referenceNow) : totalMs;
  const remainingSec = Math.ceil(remainingMs / 1000);
  const pct = Math.max(6, Math.min(100, Math.round((remainingMs / totalMs) * 100)));
  const isUrgent = remainingSec <= 5;

  return (
    <div
      className={`w-full flex items-center gap-3 ${
        isUrgent ? 'animate-timer-shake' : ''
      }`}
    >
      <div
        className="flex-1 h-4 rounded-full bg-surface border-[3px] border-ink shadow-[3px_3px_0_#1F1F1F] overflow-hidden p-0.5"
        role="progressbar"
        aria-valuenow={remainingSec}
        aria-valuemin={0}
        aria-valuemax={seconds}
        aria-valuetext={`${remainingSec} seconds remaining`}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-300 ${
            isUrgent ? 'bg-tomato-bg' : 'bg-winner'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div
        className={`inline-flex items-center gap-1.5 rounded-full border-[3px] border-ink px-3 py-1 font-mono text-sm font-extrabold tabular-nums shadow-[3px_3px_0_#1F1F1F] shrink-0 ${
          isUrgent ? 'bg-tomato-bg text-ink' : 'bg-surface text-ink'
        }`}
      >
        <Clock className="h-3.5 w-3.5 stroke-[2.5]" />
        <span>{remainingSec}s</span>
      </div>
    </div>
  );
};
