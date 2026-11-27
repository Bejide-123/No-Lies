import React from 'react';

interface TextInputProps {
  value: string;
  maxLength?: number;
  locked: boolean;
  onChange: (text: string) => void;
}

export const TextInput: React.FC<TextInputProps> = ({
  value,
  maxLength = 140,
  locked,
  onChange,
}) => {
  const remaining = maxLength - value.length;

  return (
    <div className="relative space-y-3">
      <div className="relative">
        <textarea
          value={value}
          disabled={locked}
          maxLength={maxLength}
          rows={4}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Spill the gist... nobody knows it's you yet."
          className="no-scrollbar w-full rounded-[18px] border-[3px] border-ink bg-surface p-4 sm:p-5 text-base sm:text-lg font-bold text-ink shadow-[4px_4px_0_#1F1F1F] placeholder:text-ink-muted/60 focus:bg-winner/15 focus:outline-none focus-visible:ring-[3px] focus-visible:ring-accent focus-visible:ring-offset-2 resize-none transition-colors disabled:opacity-80"
        />
      </div>
      <div className="flex items-center justify-between px-1 text-xs sm:text-sm font-mono font-extrabold text-ink-muted">
        <span className="font-marker text-base text-ink">psst, it&apos;s anonymous</span>
        <span className={`tabular-nums ${remaining <= 15 ? 'text-tomato-bg' : 'text-ink'}`}>
          {value.length}/{maxLength}
        </span>
      </div>

      {locked && (
        <span className="animate-stamp-in pointer-events-none absolute -top-3 right-3 rounded-[10px] border-[2.5px] border-ink bg-tomato-bg px-2.5 py-0.5 font-mono text-xs font-extrabold uppercase tracking-wider text-white shadow-[2px_2px_0_#1F1F1F]">
          LOCKED IN
        </span>
      )}
    </div>
  );
};
