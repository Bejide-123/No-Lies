import React, { useState } from 'react';
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';
import { triggerTap } from '../../utils/haptics';

interface RankInputProps {
  options: string[];
  order: number[];
  locked: boolean;
  onReorder: (nextOrder: number[]) => void;
}

export const RankInput: React.FC<RankInputProps> = ({
  options,
  order,
  locked,
  onReorder,
}) => {
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const move = (fromPos: number, toPos: number) => {
    if (locked || toPos < 0 || toPos >= order.length || fromPos === toPos) return;
    triggerTap();
    const next = [...order];
    const [moved] = next.splice(fromPos, 1);
    next.splice(toPos, 0, moved);
    onReorder(next);
  };

  return (
    <div className="relative space-y-3">
      <p className="font-marker text-base sm:text-lg text-ink px-1">
        Drag or tap arrows — #1 is elite tier!
      </p>
      <ul className="space-y-3">
        {order.map((optionIndex, pos) => {
          const isTop = pos === 0;
          const isDragging = dragIdx === pos;
          return (
            <li
              key={optionIndex}
              draggable={!locked}
              onDragStart={() => setDragIdx(pos)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIdx !== null) {
                  move(dragIdx, pos);
                }
                setDragIdx(null);
              }}
              onDragEnd={() => setDragIdx(null)}
              className={`flex items-center justify-between gap-3 rounded-[18px] border-[3px] border-ink px-3.5 py-3 min-h-[64px] transition-all duration-150 ${
                isTop
                  ? 'bg-winner shadow-[4px_4px_0_#1F1F1F]'
                  : 'bg-surface shadow-[4px_4px_0_#1F1F1F]'
              } ${isDragging ? 'opacity-50 scale-[0.98]' : ''} ${
                !locked ? 'cursor-grab active:cursor-grabbing' : ''
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <GripVertical className="h-4 w-4 shrink-0 text-ink" aria-hidden="true" />
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-ink font-mono text-sm font-extrabold ${
                    isTop ? 'bg-ink text-winner' : 'bg-cream text-ink'
                  }`}
                >
                  #{pos + 1}
                </span>
                <span className="font-sans font-bold text-base text-ink leading-snug">
                  {options[optionIndex]}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={locked || pos === 0}
                  onClick={() => move(pos, pos - 1)}
                  aria-label={`Move ${options[optionIndex]} up`}
                  className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-cream border-2 border-ink text-ink shadow-[2px_2px_0_#1F1F1F] hover:-translate-y-0.5 active:translate-y-[2px] active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent disabled:opacity-30 cursor-pointer disabled:cursor-default motion-reduce:hover:translate-y-0"
                >
                  <ArrowUp className="h-4 w-4 stroke-[2.5]" />
                </button>
                <button
                  type="button"
                  disabled={locked || pos === order.length - 1}
                  onClick={() => move(pos, pos + 1)}
                  aria-label={`Move ${options[optionIndex]} down`}
                  className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-cream border-2 border-ink text-ink shadow-[2px_2px_0_#1F1F1F] hover:-translate-y-0.5 active:translate-y-[2px] active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent disabled:opacity-30 cursor-pointer disabled:cursor-default motion-reduce:hover:translate-y-0"
                >
                  <ArrowDown className="h-4 w-4 stroke-[2.5]" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {locked && (
        <span className="animate-stamp-in pointer-events-none absolute -top-2 right-2 rounded-[10px] border-[2.5px] border-ink bg-tomato-bg px-2.5 py-0.5 font-mono text-xs font-extrabold uppercase tracking-wider text-ink shadow-[2px_2px_0_#1F1F1F]">
          LOCKED IN
        </span>
      )}
    </div>
  );
};
