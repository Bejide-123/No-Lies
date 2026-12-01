import React from 'react';
import { triggerTap } from '../../utils/haptics';

interface StatementCardsProps {
  statements: string[];
  selectedIndex?: number;
  locked?: boolean;
  selectable?: boolean;
  onSelect?: (index: number) => void;
}

export const StatementCards: React.FC<StatementCardsProps> = ({
  statements,
  selectedIndex,
  locked = false,
  selectable = false,
  onSelect,
}) => (
  <div className="space-y-3">
    {statements.map((statement, index) => {
      const selected = selectedIndex === index;
      const className = `flex min-h-[76px] w-full items-start gap-3 rounded-[18px] border-[3px] border-ink px-4 py-4 text-left shadow-[4px_4px_0_#1F1F1F] ${
        selected ? 'bg-winner' : 'bg-surface'
      }`;
      const content = (
        <>
          <span className="flex h-9 w-9 shrink-0 -rotate-2 items-center justify-center rounded-[10px] border-[2px] border-ink bg-lemon-bg font-mono text-sm font-extrabold shadow-[2px_2px_0_#1F1F1F]">
            {index + 1}
          </span>
          <span className="min-w-0 flex-1 break-words font-sans text-base font-bold text-ink">
            {statement}
          </span>
        </>
      );

      return selectable && onSelect ? (
        <button
          key={index}
          type="button"
          disabled={locked}
          aria-pressed={selected}
          onClick={() => {
            if (locked) return;
            triggerTap();
            onSelect(index);
          }}
          className={`${className} cursor-pointer transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent disabled:cursor-default`}
        >
          {content}
        </button>
      ) : (
        <div key={index} className={className}>
          {content}
        </div>
      );
    })}
  </div>
);
