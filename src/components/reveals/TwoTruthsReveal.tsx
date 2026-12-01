import React from 'react';
import { Avatar } from '../Avatar';
import { StarburstSticker } from '../stickers/DecorativeStickers';
import { Mascot } from '../stickers/Mascot';
import type { RoomView, RoundResult } from '../../types';

interface TwoTruthsRevealProps {
  room: RoomView;
  result: RoundResult;
  statements: string[];
  beat: 1 | 2 | 3 | 4;
}

export const TwoTruthsReveal: React.FC<TwoTruthsRevealProps> = ({
  room,
  result,
  statements,
  beat,
}) => {
  const authorId =
    result.targetId ?? room.round?.steps[0]?.targetPlayerId;
  const author = room.players.find((player) => player.id === authorId);
  const parsedLieIndex = Number(result.correctKey);
  const lieIndex =
    Number.isInteger(parsedLieIndex) &&
    parsedLieIndex >= 0 &&
    parsedLieIndex < statements.length
      ? parsedLieIndex
      : -1;
  const submittedIds = new Set(room.round?.submittedPlayerIds ?? []);
  const eligibleVoters = room.players.filter(
    (player) => !player.isSpectator && player.id !== authorId
  );
  const voters = eligibleVoters.filter((player) => submittedIds.has(player.id));
  const fooledCount = authorId ? result.scoreDelta[authorId] ?? 0 : 0;
  const totalVotes = Object.values(result.tally).reduce(
    (total, count) => total + count,
    0
  );
  const outcome =
    totalVotes === 0
      ? 'Nobody guessed 😭'
      : fooledCount === 0
        ? 'Nobody fell for it 😭'
        : voters.length > 0 && fooledCount === voters.length
          ? 'Master of disguise 🥷'
          : undefined;
  const correctVoters = voters.filter(
    (player) => result.scoreDelta[player.id] === 1
  );

  return (
    <div className="space-y-4">
      {beat >= 2 && beat < 3 && (
        <div className="flex flex-col items-center gap-3 rounded-[20px] border-[3px] border-ink bg-lemon-bg p-6 text-center shadow-[4px_4px_0_#1F1F1F]">
          <Mascot mood="nervous" size="lg" color="#FFFFFF" />
          <p className="font-display text-xl font-extrabold text-ink">
            Which one was the lie?
          </p>
        </div>
      )}

      <div className="space-y-3">
        {statements.map((statement, index) => {
          const isLie = index === lieIndex;
          const count = result.tally[String(index)] ?? 0;
          return (
            <div
              key={index}
              className={`rounded-[18px] border-[3px] border-ink p-4 shadow-[4px_4px_0_#1F1F1F] ${
                beat >= 3 && isLie ? 'bg-tomato-bg text-white' : 'bg-surface text-ink'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 flex-1 break-words font-display text-base font-extrabold leading-relaxed">
                  {index + 1}. {statement}
                </p>
                {beat >= 3 && lieIndex >= 0 && (
                  <span
                    className={`shrink-0 -rotate-3 rounded-[10px] border-[3px] border-ink px-2.5 py-1 font-mono text-xs font-extrabold tracking-wide shadow-[2px_2px_0_#1F1F1F] ${
                      isLie ? 'bg-tomato-bg text-white' : 'bg-mint-bg text-ink'
                    }`}
                  >
                    {isLie ? 'LIE' : 'TRUTH'}
                  </span>
                )}
              </div>
              {beat >= 4 && (
                <p className="mt-3 inline-block rounded-full border-2 border-ink bg-cream px-3 py-1 font-mono text-xs font-extrabold text-ink">
                  {count} {count === 1 ? 'vote' : 'votes'}
                </p>
              )}
              {beat >= 4 && isLie && (
                <div className="mt-3 border-t-2 border-ink/20 pt-3">
                  <p className="mb-2 font-marker text-base font-bold text-ink">
                    Smelled it 👃
                  </p>
                  {correctVoters.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {correctVoters.map((player) => (
                        <span
                          key={player.id}
                          className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-surface px-2.5 py-1.5 text-sm font-bold text-ink"
                        >
                          <Avatar
                            name={player.name}
                            color={player.color}
                            size="xs"
                          />
                          {player.name}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm font-bold text-ink">Nobody</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {beat >= 4 && (
        <div className="space-y-4">
          <section className="rounded-[18px] border-[3px] border-ink bg-surface p-4 shadow-[4px_4px_0_#1F1F1F]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-marker text-lg font-bold text-ink">
                {author?.id === room.meId ? 'You wrote these' : author?.name ?? 'The author'}
              </h2>
              {author && (
                <span className="rounded-full border-2 border-ink bg-winner px-3 py-1 font-mono text-xs font-extrabold text-ink">
                  Fooled {fooledCount}
                </span>
              )}
            </div>
            {outcome && (
              <p className="rounded-[14px] border-2 border-ink bg-lemon-bg px-3 py-2 text-center font-display font-extrabold text-ink">
                {outcome}
              </p>
            )}
          </section>

          <section className="rounded-[18px] border-[3px] border-ink bg-surface p-4 shadow-[4px_4px_0_#1F1F1F]">
            <h2 className="mb-3 font-marker text-lg font-bold text-ink">
              The table
            </h2>
            <div className="space-y-2">
              {eligibleVoters.map((player) => {
                const submitted = submittedIds.has(player.id);
                const label = !submitted
                  ? "Didn't vote"
                  : result.scoreDelta[player.id] === 1
                    ? 'Smelled it 👃'
                    : result.scoreDelta[player.id] === 0
                      ? 'Fooled 🤡'
                      : 'Voted';
                return (
                  <div
                    key={player.id}
                    className="flex items-center justify-between gap-3 rounded-[14px] border-2 border-ink bg-cream px-3 py-2"
                  >
                    <span className="flex min-w-0 items-center gap-2 font-bold text-ink">
                      <Avatar name={player.name} color={player.color} size="xs" />
                      <span className="break-words">{player.name}</span>
                    </span>
                    <span className="shrink-0 rounded-full border-2 border-ink bg-surface px-2.5 py-1 text-xs font-extrabold text-ink">
                      {label}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
