import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Layers, UserCheck } from 'lucide-react';
import { triggerTap } from '../utils/haptics';

export type PreviewRoute =
  | 'LANDING'
  | 'CREATE_ROOM'
  | 'JOIN_ROOM'
  | 'LOBBY'
  | 'LOBBY_UNDER_MIN'
  | 'WHO_SAID_IT_VOTER'
  | 'WHO_SAID_IT_INTRO'
  | 'WHO_SAID_IT_VOTER_LOCKED'
  | 'WHO_SAID_IT_AUTHOR'
  | 'WHO_SAID_IT_SPECTATOR'
  | 'WHO_SAID_IT_LONG_CONFESSION'
  | 'WHO_SAID_IT_REVEAL_MIXED'
  | 'WHO_SAID_IT_REVEAL_NONE_FOOLED'
  | 'WHO_SAID_IT_REVEAL_EVERYONE_FOOLED'
  | 'WHO_SAID_IT_REVEAL_NO_VOTES'
  | 'TWO_TRUTHS_VOTER'
  | 'TWO_TRUTHS_INTRO'
  | 'TWO_TRUTHS_VOTER_LOCKED'
  | 'TWO_TRUTHS_AUTHOR'
  | 'TWO_TRUTHS_SPECTATOR'
  | 'TWO_TRUTHS_LONG_STATEMENTS'
  | 'TWO_TRUTHS_REVEAL_MIXED'
  | 'TWO_TRUTHS_REVEAL_NONE_FOOLED'
  | 'TWO_TRUTHS_REVEAL_EVERYONE_FOOLED'
  | 'TWO_TRUTHS_REVEAL_NO_VOTES'
  | 'COLLECT_WHO_SAID_IT'
  | 'COLLECT_WHO_SAID_IT_SUBMITTED'
  | 'COLLECT_TWO_TRUTHS'
  | 'COLLECT_TWO_TRUTHS_SUBMITTED'
  | 'COLLECT_BOTH'
  | 'COLLECT_BOTH_PARTIAL'
  | 'COLLECT_HOST_CONFIRM'
  | 'COLLECT_SPECTATOR'
  | 'COLLECT_DISCONNECTED'
  | 'COLLECT_LONG_TEXT'
  | 'ROUND_INTRO'
  | 'STEP_PICK_PLAYER'
  | 'STEP_PICK_OPTION'
  | 'STEP_SCALE'
  | 'STEP_TEXT'
  | 'STEP_RANK'
  | 'LIE_DETECTOR_TARGET'
  | 'LIE_DETECTOR_WATCHER'
  | 'LIE_DETECTOR_VOTER'
  | 'LIE_DETECTOR_HOT_SEAT'
  | 'LIE_DETECTOR_REVEAL_TRUTH'
  | 'LIE_DETECTOR_REVEAL_LIE'
  | 'LIE_DETECTOR_REVEAL_VOIDED'
  | 'REVEAL'
  | 'SUMMARY'
  | 'SHARE_CARD';

export const ROUTE_LABELS: {
  id: PreviewRoute;
  label: string;
  group: 'Pre-Game' | 'In-Game' | 'End' | 'Who Said It' | 'Two Truths';
}[] = [
  { id: 'LANDING', label: 'Landing', group: 'Pre-Game' },
  { id: 'CREATE_ROOM', label: 'Create Room', group: 'Pre-Game' },
  { id: 'JOIN_ROOM', label: 'Join Room', group: 'Pre-Game' },
  { id: 'LOBBY', label: 'Lobby (6 players)', group: 'In-Game' },
  { id: 'LOBBY_UNDER_MIN', label: 'Lobby (<3 players)', group: 'In-Game' },
  { id: 'WHO_SAID_IT_VOTER', label: 'Voter', group: 'Who Said It' },
  { id: 'WHO_SAID_IT_INTRO', label: 'Round intro', group: 'Who Said It' },
  { id: 'WHO_SAID_IT_VOTER_LOCKED', label: 'Voter · Locked', group: 'Who Said It' },
  { id: 'WHO_SAID_IT_AUTHOR', label: 'Author', group: 'Who Said It' },
  { id: 'WHO_SAID_IT_SPECTATOR', label: 'Spectator', group: 'Who Said It' },
  { id: 'WHO_SAID_IT_LONG_CONFESSION', label: 'Long confession', group: 'Who Said It' },
  { id: 'WHO_SAID_IT_REVEAL_MIXED', label: 'Reveal · Some fooled', group: 'Who Said It' },
  { id: 'WHO_SAID_IT_REVEAL_NONE_FOOLED', label: 'Reveal · Nobody fooled', group: 'Who Said It' },
  { id: 'WHO_SAID_IT_REVEAL_EVERYONE_FOOLED', label: 'Reveal · Everyone fooled', group: 'Who Said It' },
  { id: 'WHO_SAID_IT_REVEAL_NO_VOTES', label: 'Reveal · No votes', group: 'Who Said It' },
  { id: 'TWO_TRUTHS_VOTER', label: 'Voter', group: 'Two Truths' },
  { id: 'TWO_TRUTHS_INTRO', label: 'Round intro', group: 'Two Truths' },
  { id: 'TWO_TRUTHS_VOTER_LOCKED', label: 'Voter · Locked', group: 'Two Truths' },
  { id: 'TWO_TRUTHS_AUTHOR', label: 'Author', group: 'Two Truths' },
  { id: 'TWO_TRUTHS_SPECTATOR', label: 'Spectator', group: 'Two Truths' },
  { id: 'TWO_TRUTHS_LONG_STATEMENTS', label: 'Long statements', group: 'Two Truths' },
  { id: 'TWO_TRUTHS_REVEAL_MIXED', label: 'Reveal · Some fooled', group: 'Two Truths' },
  { id: 'TWO_TRUTHS_REVEAL_NONE_FOOLED', label: 'Reveal · Nobody fooled', group: 'Two Truths' },
  { id: 'TWO_TRUTHS_REVEAL_EVERYONE_FOOLED', label: 'Reveal · Everyone fooled', group: 'Two Truths' },
  { id: 'TWO_TRUTHS_REVEAL_NO_VOTES', label: 'Reveal · No votes', group: 'Two Truths' },
  { id: 'COLLECT_WHO_SAID_IT', label: 'Collect · Who Said It', group: 'In-Game' },
  { id: 'COLLECT_WHO_SAID_IT_SUBMITTED', label: 'Collect · Who Said It saved', group: 'In-Game' },
  { id: 'COLLECT_TWO_TRUTHS', label: 'Collect · Two Truths', group: 'In-Game' },
  { id: 'COLLECT_TWO_TRUTHS_SUBMITTED', label: 'Collect · Two Truths saved', group: 'In-Game' },
  { id: 'COLLECT_BOTH', label: 'Collect · Both modes', group: 'In-Game' },
  { id: 'COLLECT_BOTH_PARTIAL', label: 'Collect · One saved', group: 'In-Game' },
  { id: 'COLLECT_HOST_CONFIRM', label: 'Collect · Host confirm', group: 'In-Game' },
  { id: 'COLLECT_SPECTATOR', label: 'Collect · Spectator', group: 'In-Game' },
  { id: 'COLLECT_DISCONNECTED', label: 'Collect · Disconnected player', group: 'In-Game' },
  { id: 'COLLECT_LONG_TEXT', label: 'Collect · Long text', group: 'In-Game' },
  { id: 'ROUND_INTRO', label: 'Round Intro', group: 'In-Game' },
  { id: 'STEP_PICK_PLAYER', label: 'Vote · Pick Player', group: 'In-Game' },
  { id: 'STEP_PICK_OPTION', label: 'Vote · Pick Option', group: 'In-Game' },
  { id: 'STEP_SCALE', label: 'Vote · Scale', group: 'In-Game' },
  { id: 'STEP_TEXT', label: 'Vote · Text', group: 'In-Game' },
  { id: 'STEP_RANK', label: 'Vote · Rank', group: 'In-Game' },
  { id: 'LIE_DETECTOR_TARGET', label: 'Lie Detector · Hot seat', group: 'In-Game' },
  { id: 'LIE_DETECTOR_WATCHER', label: 'Lie Detector · Watcher', group: 'In-Game' },
  { id: 'LIE_DETECTOR_VOTER', label: 'Lie Detector · Voter', group: 'In-Game' },
  { id: 'LIE_DETECTOR_HOT_SEAT', label: 'Lie Detector · Poker face', group: 'In-Game' },
  { id: 'LIE_DETECTOR_REVEAL_TRUTH', label: 'Lie Detector · Truth reveal', group: 'End' },
  { id: 'LIE_DETECTOR_REVEAL_LIE', label: 'Lie Detector · Lie reveal', group: 'End' },
  { id: 'LIE_DETECTOR_REVEAL_VOIDED', label: 'Lie Detector · Voided', group: 'End' },
  { id: 'REVEAL', label: 'Reveal', group: 'End' },
  { id: 'SUMMARY', label: 'Summary (Scoreboard)', group: 'End' },
  { id: 'SHARE_CARD', label: 'Share Card (9:16)', group: 'End' },
];

interface DevSwitcherProps {
  activeRoute: PreviewRoute;
  onSelectRoute: (route: PreviewRoute) => void;
  viewAsHost: boolean;
  onToggleHost: () => void;
}

export const DevSwitcher: React.FC<DevSwitcherProps> = ({
  activeRoute,
  onSelectRoute,
  viewAsHost,
  onToggleHost,
}) => {
  const [open, setOpen] = useState(false);

  const currentLabel =
    ROUTE_LABELS.find((r) => r.id === activeRoute)?.label ?? activeRoute;

  return (
    <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-50 flex flex-col items-end gap-2">
      {open && (
        <div className="no-scrollbar animate-screen-in w-[300px] sm:w-[328px] max-h-[72dvh] overflow-y-auto rounded-[24px] border-[3px] border-ink bg-cream p-4 shadow-[6px_6px_0_#1F1F1F] space-y-4">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b-2 border-ink/15">
            <span className="font-mono text-[11px] font-extrabold uppercase tracking-wider text-ink">
              DEV SWITCHER
            </span>
            <button
              type="button"
              onClick={() => {
                triggerTap();
                onToggleHost();
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold border-2 border-ink transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent cursor-pointer ${
                viewAsHost
                  ? 'bg-winner text-ink shadow-[2px_2px_0_#1F1F1F]'
                  : 'bg-surface text-ink shadow-[2px_2px_0_#1F1F1F]'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>{viewAsHost ? 'Host' : 'Player'}</span>
            </button>
          </div>

          {(['Pre-Game', 'In-Game', 'Who Said It', 'Two Truths', 'End'] as const).map((group) => (
            <div key={group} className="space-y-1.5">
              <p className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-ink-muted">
                {group}
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {ROUTE_LABELS.filter((r) => r.group === group).map((item) => {
                  const isActive = item.id === activeRoute;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        triggerTap();
                        onSelectRoute(item.id);
                        setOpen(false);
                      }}
                      className={`text-left rounded-[12px] border-2 px-2.5 py-2 min-h-[38px] text-xs font-extrabold transition-all focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent cursor-pointer truncate ${
                        isActive
                          ? 'bg-ink border-ink text-winner'
                          : 'bg-surface border-ink/20 text-ink hover:border-ink'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => {
          triggerTap();
          setOpen((prev) => !prev);
        }}
        className="inline-flex items-center gap-2 rounded-full border-[3px] border-ink bg-surface px-4 py-2.5 min-h-[44px] text-xs font-extrabold text-ink shadow-[4px_4px_0_#1F1F1F] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0_#1F1F1F] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent transition-all duration-[120ms] cursor-pointer motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0"
      >
        <Layers className="h-3.5 w-3.5 text-ink" />
        <span className="font-mono">{currentLabel}</span>
        {open ? (
          <ChevronDown className="h-3.5 w-3.5" />
        ) : (
          <ChevronUp className="h-3.5 w-3.5" />
        )}
      </button>
    </div>
  );
};
