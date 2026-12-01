import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Layers, UserCheck } from 'lucide-react';
import type { ModeId } from '../types';
import { MODE_META } from '../lib/modeMeta';
import { MODE_FIXTURE_STAGES, type ModeFixtureRoute, type ModeFixtureStage } from '../data/mockFixtureRoutes';
import { triggerTap } from '../utils/haptics';

export type PreviewRoute =
  | ModeFixtureRoute
  | 'LANDING'
  | 'CREATE_ROOM'
  | 'JOIN_ROOM'
  | 'LOBBY'
  | 'LOBBY_MIXED'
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
  | 'WHO_KNOWS_WHO_INTRO'
  | 'WHO_KNOWS_WHO_STEP0_TARGET'
  | 'WHO_KNOWS_WHO_STEP0_WATCHER'
  | 'WHO_KNOWS_WHO_STEP1_GUESSER'
  | 'WHO_KNOWS_WHO_STEP1_GUESSER_LOCKED'
  | 'WHO_KNOWS_WHO_STEP1_TARGET'
  | 'WHO_KNOWS_WHO_STEP2_TARGET'
  | 'WHO_KNOWS_WHO_STEP2_TARGET_SELECTED'
  | 'WHO_KNOWS_WHO_STEP2_WATCHER'
  | 'WHO_KNOWS_WHO_STEP2_LONG_GUESSES'
  | 'WHO_KNOWS_WHO_REVEAL_MIXED'
  | 'WHO_KNOWS_WHO_REVEAL_ALL_CORRECT'
  | 'WHO_KNOWS_WHO_REVEAL_NONE_CORRECT'
  | 'WHO_KNOWS_WHO_REVEAL_NO_GUESSES'
  | 'WHO_KNOWS_WHO_REVEAL_VOIDED'
  | 'THINK_ALIKE_REVEAL_MATCHED'
  | 'THINK_ALIKE_REVEAL_NO_MATCHES'
  | 'RANK_IT_REVEAL'
  | 'RANK_IT_REVEAL_ONE_ANSWER'
  | 'PREDICT_THE_GROUP_REVEAL_HITS'
  | 'PREDICT_THE_GROUP_REVEAL_NO_HITS'
  | 'HOT_TAKES_REVEAL'
  | 'MOST_LIKELY_TO_REVEAL_NO_ANSWERS'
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
  | 'SUMMARY_AWARDS'
  | 'SUMMARY_NO_AWARDS'
  | 'SUMMARY_AWARDS_TIE'
  | 'SUMMARY'
  | 'SHARE_CARD';

const MODE_GROUP_LABELS: Record<ModeId, string> = {
  MOST_LIKELY_TO: 'Most Likely To',
  PREDICT_THE_GROUP: 'Predict the Group',
  WHO_KNOWS_WHO: 'Who Knows Who',
  HOT_TAKES: 'Hot Takes',
  WOULD_YOU_RATHER: 'Would You Rather',
  NEVER_HAVE_I_EVER: 'Never Have I Ever',
  RED_GREEN_FLAG: 'Red or Green Flag',
  RANK_IT: 'Rank It',
  TWO_TRUTHS: 'Two Truths',
  LIE_DETECTOR: 'Lie Detector',
  WHO_SAID_IT: 'Who Said It',
  THINK_ALIKE: 'Think Alike',
};

const MODE_FIXTURE_STAGE_LABELS: Record<ModeFixtureStage, string> = {
  WATCHER: 'Watcher',
  ANSWERER: 'Answerer',
  LOCKED: 'Locked in',
  REVEAL: 'Reveal',
  EDGE: 'Edge case',
};

const MODE_FIXTURE_LABELS: {
  id: ModeFixtureRoute;
  label: string;
  group: string;
}[] = (Object.keys(MODE_META) as ModeId[]).flatMap((modeId) =>
  MODE_FIXTURE_STAGES.map((stage) => ({
    id: `${modeId}_${stage}`,
    label: MODE_FIXTURE_STAGE_LABELS[stage],
    group: MODE_GROUP_LABELS[modeId],
  }))
);

export const ROUTE_LABELS: {
  id: PreviewRoute;
  label: string;
  group: string;
}[] = [
  { id: 'LANDING', label: 'Landing', group: 'Pre-Game' },
  { id: 'CREATE_ROOM', label: 'Create Room', group: 'Pre-Game' },
  { id: 'JOIN_ROOM', label: 'Join Room', group: 'Pre-Game' },
  { id: 'LOBBY', label: 'Lobby (6 players)', group: 'In-Game' },
  { id: 'LOBBY_MIXED', label: 'Lobby · 18+ enabled', group: 'In-Game' },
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
  { id: 'WHO_KNOWS_WHO_INTRO', label: 'Round intro', group: 'Who Knows Who' },
  { id: 'WHO_KNOWS_WHO_STEP0_TARGET', label: 'Step 0 · Target answers', group: 'Who Knows Who' },
  { id: 'WHO_KNOWS_WHO_STEP0_WATCHER', label: 'Step 0 · Waiting', group: 'Who Knows Who' },
  { id: 'WHO_KNOWS_WHO_STEP1_GUESSER', label: 'Step 1 · Guess', group: 'Who Knows Who' },
  { id: 'WHO_KNOWS_WHO_STEP1_GUESSER_LOCKED', label: 'Step 1 · Guess locked', group: 'Who Knows Who' },
  { id: 'WHO_KNOWS_WHO_STEP1_TARGET', label: 'Step 1 · Target waits', group: 'Who Knows Who' },
  { id: 'WHO_KNOWS_WHO_STEP2_TARGET', label: 'Step 2 · Judge guesses', group: 'Who Knows Who' },
  { id: 'WHO_KNOWS_WHO_STEP2_TARGET_SELECTED', label: 'Step 2 · Selected', group: 'Who Knows Who' },
  { id: 'WHO_KNOWS_WHO_STEP2_WATCHER', label: 'Step 2 · Watcher', group: 'Who Knows Who' },
  { id: 'WHO_KNOWS_WHO_STEP2_LONG_GUESSES', label: 'Step 2 · Long guesses', group: 'Who Knows Who' },
  { id: 'WHO_KNOWS_WHO_REVEAL_MIXED', label: 'Reveal · Mixed', group: 'Who Knows Who' },
  { id: 'WHO_KNOWS_WHO_REVEAL_ALL_CORRECT', label: 'Reveal · All correct', group: 'Who Knows Who' },
  { id: 'WHO_KNOWS_WHO_REVEAL_NONE_CORRECT', label: 'Reveal · None correct', group: 'Who Knows Who' },
  { id: 'WHO_KNOWS_WHO_REVEAL_NO_GUESSES', label: 'Reveal · Nobody guessed', group: 'Who Knows Who' },
  { id: 'WHO_KNOWS_WHO_REVEAL_VOIDED', label: 'Reveal · Voided', group: 'Who Knows Who' },
  { id: 'THINK_ALIKE_REVEAL_MATCHED', label: 'Reveal · Matching groups', group: 'Think Alike' },
  { id: 'THINK_ALIKE_REVEAL_NO_MATCHES', label: 'Reveal · No matches', group: 'Think Alike' },
  { id: 'RANK_IT_REVEAL', label: 'Reveal · Full ranking', group: 'Rank It' },
  { id: 'RANK_IT_REVEAL_ONE_ANSWER', label: 'Reveal · One answer', group: 'Rank It' },
  { id: 'PREDICT_THE_GROUP_REVEAL_HITS', label: 'Reveal · Predictions hit', group: 'Predict the Group' },
  { id: 'PREDICT_THE_GROUP_REVEAL_NO_HITS', label: 'Reveal · No predictions', group: 'Predict the Group' },
  { id: 'HOT_TAKES_REVEAL', label: 'Reveal · Rating distribution', group: 'Hot Takes' },
  { id: 'MOST_LIKELY_TO_REVEAL_NO_ANSWERS', label: 'Reveal · Nobody answered', group: 'Most Likely To' },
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
  { id: 'LIE_DETECTOR_TARGET', label: 'Lie Detector · Hot seat', group: 'Lie Detector' },
  { id: 'LIE_DETECTOR_WATCHER', label: 'Lie Detector · Watcher', group: 'Lie Detector' },
  { id: 'LIE_DETECTOR_VOTER', label: 'Lie Detector · Voter', group: 'Lie Detector' },
  { id: 'LIE_DETECTOR_HOT_SEAT', label: 'Lie Detector · Poker face', group: 'Lie Detector' },
  { id: 'LIE_DETECTOR_REVEAL_TRUTH', label: 'Lie Detector · Truth reveal', group: 'Lie Detector' },
  { id: 'LIE_DETECTOR_REVEAL_LIE', label: 'Lie Detector · Lie reveal', group: 'Lie Detector' },
  { id: 'LIE_DETECTOR_REVEAL_VOIDED', label: 'Lie Detector · Voided', group: 'Lie Detector' },
  { id: 'REVEAL', label: 'Reveal', group: 'End' },
  { id: 'SUMMARY_AWARDS', label: 'Summary · Full awards history', group: 'End' },
  { id: 'SUMMARY_NO_AWARDS', label: 'Summary · No awards', group: 'End' },
  { id: 'SUMMARY_AWARDS_TIE', label: 'Summary · Tied award', group: 'End' },
  { id: 'SUMMARY', label: 'Summary (Scoreboard)', group: 'End' },
  { id: 'SHARE_CARD', label: 'Share Card (9:16)', group: 'End' },
  ...MODE_FIXTURE_LABELS,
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
              className={`inline-flex min-h-[52px] items-center gap-1.5 rounded-full border-2 border-ink px-3 py-1 text-xs font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent cursor-pointer ${
                viewAsHost
                  ? 'bg-winner text-ink shadow-[2px_2px_0_#1F1F1F]'
                  : 'bg-surface text-ink shadow-[2px_2px_0_#1F1F1F]'
              }`}
            >
              <UserCheck className="h-3.5 w-3.5" />
              <span>{viewAsHost ? 'Host' : 'Player'}</span>
            </button>
          </div>

          {([
            'Pre-Game',
            'In-Game',
            'Who Said It',
            'Two Truths',
            'Who Knows Who',
            'Think Alike',
            'Rank It',
            'Predict the Group',
            'Hot Takes',
            'Most Likely To',
            'Would You Rather',
            'Never Have I Ever',
            'Red or Green Flag',
            'Lie Detector',
            'End',
          ] as const).map((group) => (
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
                      className={`min-h-[52px] truncate rounded-[12px] border-2 px-2.5 py-2 text-left text-xs font-extrabold transition-all focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent cursor-pointer ${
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
        className="inline-flex min-h-[52px] items-center gap-2 rounded-full border-[3px] border-ink bg-surface px-4 py-2.5 text-xs font-extrabold text-ink shadow-[4px_4px_0_#1F1F1F] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0_#1F1F1F] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent transition-all duration-[120ms] cursor-pointer motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0"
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
