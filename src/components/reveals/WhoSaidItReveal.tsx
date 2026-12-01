import React from 'react';
import { Avatar } from '../Avatar';
import { StarburstSticker } from '../stickers/DecorativeStickers';
import { Mascot } from '../stickers/Mascot';
import type { RoomView, RoundResult } from '../../types';

interface WhoSaidItRevealProps {
  room: RoomView;
  result: RoundResult;
  beat: 1 | 2 | 3 | 4;
}

export const WhoSaidItReveal: React.FC<WhoSaidItRevealProps> = ({
  room,
  result,
  beat,
}) => {
  const authorId =
    result.targetId ?? result.correctKey ?? result.texts?.[0]?.authorId;
  const author = room.players.find((player) => player.id === authorId);
  const confession = result.texts?.[0]?.text ?? result.prompt;
  const submittedIds = new Set(room.round?.submittedPlayerIds ?? []);
  const voters = room.players.filter(
    (player) => !player.isSpectator && player.id !== authorId && submittedIds.has(player.id)
  );
  const candidates = room.players.filter((player) => !player.isSpectator);
  const totalVotes = Object.values(result.tally).reduce(
    (total, count) => total + count,
    0
  );
  const maxVotes = Math.max(
    1,
    ...candidates.map((player) => result.tally[player.id] ?? 0)
  );
  const fooledCount = authorId ? result.scoreDelta[authorId] ?? 0 : 0;
  const outcome =
    totalVotes === 0
      ? 'Nobody guessed 😭'
      : fooledCount === 0
        ? 'Everyone clocked you 😭'
        : voters.length > 0 && fooledCount === voters.length
          ? 'Master of disguise 🥷'
          : undefined;

  return (
    <div className="space-y-4">
      <blockquote className="break-words whitespace-pre-wrap rounded-[20px] border-[3px] border-ink bg-surface px-5 py-5 text-center font-display text-lg font-extrabold leading-relaxed text-ink shadow-[4px_4px_0_#1F1F1F]">
        &ldquo;{confession}&rdquo;
      </blockquote>

      {beat >= 2 && beat < 3 && (
        <div className="flex flex-col items-center gap-3 rounded-[20px] border-[3px] border-ink bg-lemon-bg p-6 text-center shadow-[4px_4px_0_#1F1F1F]">
          <Mascot mood="nervous" size="lg" color="#FFFFFF" />
          <StarburstSticker label="WRITTEN BY…" bg="#FFD43B" textColor="#1F1F1F" />
        </div>
      )}

      {beat >= 3 && (
        <div className="flex flex-col items-center gap-3 rounded-[20px] border-[3px] border-ink bg-winner px-5 py-6 text-center shadow-[5px_5px_0_#1F1F1F]">
          {author ? (
            <div className="animate-winner-jump motion-reduce:animate-none">
              <Avatar
                name={author.name}
                color={author.color}
                size="2xl"
                isHost={author.isHost}
              />
            </div>
          ) : (
            <Mascot mood="shocked" size="lg" color="#FFFFFF" />
          )}
          <div className="max-w-full -rotate-2 break-words rounded-[16px] border-[3px] border-ink bg-tomato-bg px-5 py-2 font-display text-2xl font-extrabold text-white shadow-[3px_3px_0_#1F1F1F]">
            {author?.name ?? 'A player'}
          </div>
          {author?.id === room.meId && (
            <h2 className="font-display text-xl font-extrabold text-ink">
              That was YOU 😳
            </h2>
          )}
        </div>
      )}

      {beat >= 4 && (
        <div className="space-y-4">
          <section className="rounded-[18px] border-[3px] border-ink bg-surface p-4 shadow-[4px_4px_0_#1F1F1F]">
            <h3 className="mb-3 font-marker text-lg font-bold text-ink">
              Votes for each player
            </h3>
            <p className="mb-3 text-sm font-semibold text-ink-muted">
              Counts only — individual picks stay private.
            </p>
            <div className="space-y-3">
              {candidates.map((player) => {
                const count = result.tally[player.id] ?? 0;
                const width = Math.round((count / maxVotes) * 100);
                const isAuthor = player.id === authorId;
                return (
                  <div
                    key={player.id}
                    className={`rounded-[14px] border-2 border-ink p-3 ${
                      isAuthor ? 'bg-winner' : 'bg-cream'
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="flex min-w-0 items-center gap-2 font-bold text-ink">
                        <Avatar name={player.name} color={player.color} size="xs" />
                        <span className="break-words">{player.name}</span>
                      </span>
                      <span className="shrink-0 font-mono font-extrabold tabular-nums text-ink">
                        {count} {count === 1 ? 'vote' : 'votes'}
                      </span>
                    </div>
                    <div className="h-5 overflow-hidden rounded-full border-2 border-ink bg-surface">
                      <div
                        className={`h-full ${isAuthor ? 'bg-winner' : 'bg-sky-bg'}`}
                        style={{ width: `${width}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rounded-[18px] border-[3px] border-ink bg-surface p-4 shadow-[4px_4px_0_#1F1F1F]">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-marker text-lg font-bold text-ink">The table</h3>
              {author && (
                <span className="rounded-full border-2 border-ink bg-winner px-3 py-1 font-mono text-xs font-extrabold text-ink">
                  Fooled {fooledCount}
                </span>
              )}
            </div>
            {outcome && (
              <p className="mb-3 rounded-[14px] border-2 border-ink bg-lemon-bg px-3 py-2 text-center font-display font-extrabold text-ink">
                {outcome}
              </p>
            )}
            <div className="space-y-2">
              {room.players
                .filter((player) => !player.isSpectator && player.id !== authorId)
                .map((player) => {
                  const submitted = submittedIds.has(player.id);
                  const delta = result.scoreDelta[player.id];
                  const label = !submitted
                    ? "Didn't vote"
                    : delta === 1
                      ? 'Got it 🎯'
                      : delta === 0
                        ? 'Missed it'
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
