import React from 'react';
import { Avatar } from '../Avatar';
import { Mascot } from '../stickers/Mascot';
import type { RoomView, RoundResult } from '../../types';

interface WhoKnowsWhoRevealProps {
  room: RoomView;
  result: RoundResult;
  beat: 1 | 2 | 3 | 4 | 5;
}

export const WhoKnowsWhoReveal: React.FC<WhoKnowsWhoRevealProps> = ({
  room,
  result,
  beat,
}) => {
  const targetId = result.targetId ?? room.round?.targetId;
  const target = targetId
    ? room.players.find((player) => player.id === targetId)
    : undefined;
  const targetName = target?.name ?? 'The target player';
  const question = room.round?.prompt ?? result.prompt;
  const guesses = result.guesses ?? [];
  const correctCount = guesses.filter((guess) => guess.correct).length;
  const targetPoints = targetId ? result.scoreDelta[targetId] ?? 0 : 0;
  const outcome =
    guesses.length === 0
      ? 'Nobody even tried 😭'
      : correctCount === guesses.length
        ? 'They know you too well 😳'
        : correctCount === 0
          ? 'Nobody knows you 😭'
          : `${correctCount} of ${guesses.length} knew you 😳`;

  return (
    <div className="space-y-4">
      {beat >= 1 && (
        <div className="rounded-[18px] border-[3px] border-ink bg-surface px-4 py-5 text-center shadow-[4px_4px_0_#1F1F1F]">
          <p className="mb-2 font-mono text-xs font-extrabold uppercase tracking-wider text-ink-muted">
            The question
          </p>
          <p className="break-words font-display text-lg font-extrabold leading-relaxed text-ink">
            {question}
          </p>
        </div>
      )}

      {beat >= 2 && (
        <div className="flex flex-col items-center gap-2 rounded-[18px] border-[3px] border-ink bg-lemon-bg px-4 py-4 text-center shadow-[4px_4px_0_#1F1F1F]">
          <Mascot mood="nervous" size="md" color="#FFFFFF" />
          <p className="font-display text-xl font-extrabold text-ink">
            {targetName} said…
          </p>
        </div>
      )}

      {beat >= 3 && (
        <div className="relative -rotate-[0.5deg] break-words rounded-[18px] border-[3px] border-ink bg-winner px-5 py-5 text-center shadow-[5px_5px_0_#1F1F1F] motion-reduce:rotate-0">
          <span className="absolute -right-2 -top-3 rotate-6 rounded-full border-[3px] border-ink bg-tomato-bg px-3 py-1 font-marker text-sm font-bold text-ink shadow-[3px_3px_0_#1F1F1F] motion-reduce:rotate-0">
            THE REAL ANSWER
          </span>
          <p className="pt-2 font-display text-xl font-extrabold leading-relaxed text-ink">
            {result.targetAnswer ?? 'No answer was shared.'}
          </p>
        </div>
      )}

      {beat >= 4 &&
        guesses.map((guess, index) => {
          const player = room.players.find((candidate) => candidate.id === guess.playerId);
          const isMe = guess.playerId === room.meId;
          return (
            <div
              key={`${guess.playerId}-${index}`}
              style={{ animationDelay: `${index * 180}ms` }}
              className={`animate-sticker-slap motion-reduce:animate-none flex min-w-0 items-center gap-3 rounded-[18px] border-[3px] border-ink px-3 py-3 shadow-[4px_4px_0_#1F1F1F] sm:px-4 ${
                guess.correct ? 'bg-mint-bg' : 'bg-surface'
              } ${isMe ? 'ring-4 ring-accent ring-offset-2' : ''}`}
            >
              {player && (
                <Avatar
                  name={player.name}
                  color={player.color}
                  size="sm"
                  className="shrink-0"
                />
              )}
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-extrabold text-ink">
                  {player?.name ?? 'A player'}{isMe ? ' (you)' : ''}
                </p>
                <p className="break-words font-bold leading-relaxed text-ink">
                  {guess.text}
                </p>
              </div>
              <span
                className={`shrink-0 -rotate-6 rounded-full border-[3px] border-ink px-2.5 py-1 font-marker text-sm font-bold text-ink shadow-[2px_2px_0_#1F1F1F] motion-reduce:rotate-0 ${
                  guess.correct ? 'bg-winner' : 'bg-pink-bg'
                }`}
              >
                {guess.correct ? '✓ +2' : '✗'}
              </span>
            </div>
          );
        })}

      {beat >= 5 && (
        <div className="space-y-3">
          <p
            aria-live="polite"
            className="rounded-[18px] border-[3px] border-ink bg-lemon-bg px-4 py-4 text-center font-display text-xl font-extrabold text-ink shadow-[4px_4px_0_#1F1F1F]"
          >
            {outcome}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border-[3px] border-ink bg-surface px-4 py-3 shadow-[3px_3px_0_#1F1F1F]">
            <span className="font-display font-extrabold text-ink">
              {targetId === room.meId
                ? 'How well do they know you?'
                : `${targetName}'s points from people who knew them`}
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border-2 border-ink bg-winner px-3 py-1 font-mono text-lg font-extrabold text-ink">
                +{targetPoints}
              </span>
              {targetId === room.meId && (
                <span className="font-bold text-ink">from people who knew you</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
