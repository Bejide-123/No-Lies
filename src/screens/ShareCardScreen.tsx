import React from 'react';
import { Crown, Share2 } from 'lucide-react';
import { ActionButton } from '../components/ActionButton';
import { Avatar } from '../components/Avatar';
import { HighlightPill } from '../components/HighlightPill';
import { StarburstSticker } from '../components/stickers/DecorativeStickers';
import { Mascot } from '../components/stickers/Mascot';
import { ModePatternBg } from '../components/stickers/ModePatternBg';
import { TopNav } from '../components/TopNav';
import { MODE_META } from '../theme/modes';
import type { RoomActions, RoomView } from '../types';

interface ShareCardScreenProps {
  room: RoomView;
  actions: RoomActions;
  onBackToScoreboard: () => void;
}

const SawtoothEdge: React.FC<{ flip?: boolean }> = ({ flip = false }) => (
  <svg
    viewBox="0 0 320 14"
    preserveAspectRatio="none"
    className={`w-full h-3.5 block ${flip ? 'rotate-180' : ''}`}
    aria-hidden="true"
  >
    <path
      d="M0 14 L10 2 L20 14 L30 2 L40 14 L50 2 L60 14 L70 2 L80 14 L90 2 L100 14 L110 2 L120 14 L130 2 L140 14 L150 2 L160 14 L170 2 L180 14 L190 2 L200 14 L210 2 L220 14 L230 2 L240 14 L250 2 L260 14 L270 2 L280 14 L290 2 L300 14 L310 2 L320 14 Z"
      fill="#FFF6E5"
      stroke="#1F1F1F"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
  </svg>
);

export const ShareCardScreen: React.FC<ShareCardScreenProps> = ({
  room,
  actions,
  onBackToScoreboard,
}) => {
  const ranked = [...room.players].sort(
    (a, b) => (room.scores[b.id] ?? 0) - (room.scores[a.id] ?? 0)
  );
  const winner = ranked[0];
  const findPlayer = (id: string) => room.players.find((p) => p.id === id);

  const moments = room.history.slice(0, 3).map((item) => {
    const meta = MODE_META[item.modeId];
    const winKey = item.winnerKeys[0];
    const winPlayer = winKey ? findPlayer(winKey) : undefined;
    const summaryValue = item.voided
      ? 'Round voided — no points'
      : winPlayer
        ? winPlayer.name
        : item.texts?.[0]?.text
          ? `"${item.texts[0].text}"`
          : `${item.tally[winKey ?? ''] ?? 0} votes`;
    return {
      emoji: meta.emoji,
      prompt: item.prompt,
      answer: summaryValue,
      bg: meta.tileBgClass,
    };
  });

  return (
    <div className="relative min-h-[100dvh] bg-mint-bg text-ink flex flex-col overflow-x-clip pb-[max(3rem,env(safe-area-inset-bottom))]">
      <ModePatternBg pattern="dots" />
      <TopNav leftLabel="Scoreboard" onBack={onBackToScoreboard} maxWidth="5xl" />

      <main className="relative z-10 animate-screen-in flex-1 w-full max-w-5xl mx-auto px-5 sm:px-8 lg:px-10 2xl:px-16 pt-3 flex flex-col items-center justify-center gap-7">
        {/* 9:16 Polaroid / Party Receipt Card */}
        <div
          data-share-capture
          id="party-receipt-card"
          className="relative w-full max-w-[350px] -rotate-[1.5deg] motion-reduce:rotate-0"
        >
          {/* Masking tape sticker */}
          <div
            className="mx-auto -mb-2 w-24 h-6 bg-winner border-2 border-ink -rotate-2 relative z-20 flex items-center justify-center font-mono text-[9px] font-extrabold uppercase tracking-widest"
            aria-hidden="true"
          >
            NO LIES!
          </div>

          <div className="drop-shadow-[6px_6px_0_#1F1F1F]">
            <SawtoothEdge />
            <div className="aspect-[9/16] bg-cream border-x-[3px] border-ink p-5 flex flex-col justify-between">
              {/* Receipt Header */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b-2 border-dashed border-ink/35">
                  <div className="inline-flex items-center gap-2">
                    <Mascot mood="laughing" size="sm" color="#FFD43B" />
                    <div>
                      <p className="font-display font-extrabold text-lg text-ink leading-none">
                        No Lies!
                      </p>
                      <p className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                        OFFICIAL PARTY RECEIPT
                      </p>
                    </div>
                  </div>
                  <span className="rounded-md border-2 border-ink bg-surface px-2 py-0.5 font-mono text-xs font-extrabold">
                    #{room.code}
                  </span>
                </div>

                {/* Winner Polaroid Block */}
                {winner && (
                  <div className="rounded-[16px] border-[3px] border-ink bg-sky-bg p-3.5 flex items-center justify-between gap-3 shadow-[3px_3px_0_#1F1F1F]">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar name={winner.name} color={winner.color} size="md" isHost />
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] font-extrabold uppercase tracking-wider text-ink flex items-center gap-1">
                          <Crown className="h-3 w-3 stroke-[2.5]" />
                          <span>TOP DOG</span>
                        </p>
                        <p className="font-display font-extrabold text-xl text-ink truncate">
                          {winner.name}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full border-2 border-ink bg-winner px-3 py-1 font-mono text-xs font-extrabold text-ink shrink-0">
                      {room.scores[winner.id] ?? 0} pts
                    </span>
                  </div>
                )}
              </div>

              {/* Top Room Moments */}
              <div className="space-y-2 my-2">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink">
                    HALL OF SHAME &amp; FAME
                  </p>
                  <StarburstSticker label="VERIFIED" bg="#FF8FC7" textColor="#1F1F1F" className="scale-75 origin-right" />
                </div>
                {moments.map((m, idx) => (
                  <div
                    key={idx}
                    className={`rounded-[14px] border-2 border-ink p-3 ${m.bg} shadow-[2px_2px_0_#1F1F1F]`}
                  >
                    <p className="text-xs font-bold text-ink leading-snug">
                      {m.emoji} {m.prompt}
                    </p>
                    <p className="mt-1 font-display font-extrabold text-base text-ink">
                      → {m.answer}
                    </p>
                  </div>
                ))}
              </div>

              {/* Receipt Footer */}
              <div className="pt-3 border-t-2 border-dashed border-ink/35 flex items-center justify-between gap-2">
                <div className="flex -space-x-2">
                  {room.players.slice(0, 5).map((p) => (
                    <Avatar
                      key={p.id}
                      name={p.name}
                      color={p.color}
                      size="xs"
                    />
                  ))}
                </div>
                <HighlightPill bg="lemon" className="text-xs px-3 py-1">
                  nolies.party
                </HighlightPill>
              </div>
            </div>
            <SawtoothEdge flip />
          </div>
        </div>

        {/* Share CTA */}
        <div className="w-full max-w-[350px] space-y-2.5 text-center">
          <ActionButton
            variant="primary"
            fullWidth
            onClick={actions.onShareWhatsApp}
            icon={<Share2 className="h-4 w-4 stroke-[2.5]" />}
          >
            Share to WhatsApp Status
          </ActionButton>
          <p className="font-marker text-base sm:text-lg text-ink">
            screenshot &amp; post to stir the pot!
          </p>
        </div>
      </main>
    </div>
  );
};
