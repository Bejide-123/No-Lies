import React, { useEffect, useState } from 'react';
import { ChevronRight, Crown, UserPlus } from 'lucide-react';
import { ActionButton } from '../components/ActionButton';
import { Avatar } from '../components/Avatar';
import { EmojiReactionTray } from '../components/EmojiReactionTray';
import { GameCard } from '../components/GameCard';
import { HighlightPill } from '../components/HighlightPill';
import {
  MarkerAnnotation,
  SparkleSticker,
  StarburstSticker,
} from '../components/stickers/DecorativeStickers';
import { Mascot } from '../components/stickers/Mascot';
import { ModePatternBg } from '../components/stickers/ModePatternBg';
import { usePhaseHeadingFocus } from '../lib/usePhaseHeadingFocus';
import { triggerTap } from '../utils/haptics';

interface LandingScreenProps {
  onHostClick: () => void;
  onJoinClick: () => void;
  onReact?: (emoji: string) => void;
}

const EXAMPLE_CARDS = [
  {
    label: 'ROUND 02 · MOST LIKELY TO',
    prompt: "Who's most likely to japa without telling anybody?",
    rows: [
      { name: 'Tunde', color: '#FF8A3D', votes: '6 votes', winner: true },
      { name: 'Ada · you', color: '#1FA3E0', votes: '4 votes', winner: true },
      { name: 'Kemi', color: '#27B5A8', votes: '2 votes', winner: false },
      { name: 'Chidi', color: '#FF8FC7', votes: '1 vote', winner: false },
      { name: 'Zainab', color: '#7DE0B0', votes: '1 vote', winner: false },
    ],
  },
  {
    label: 'ROUND 04 · HOT TAKES',
    prompt: 'Texting "on my way" while still in the shower is normal.',
    rows: [
      { name: 'Kemi', color: '#27B5A8', votes: '5/5 facts', winner: true },
      { name: 'Tunde', color: '#FF8A3D', votes: '5/5 facts', winner: true },
      { name: 'Ada · you', color: '#1FA3E0', votes: '4/5 true', winner: false },
      { name: 'Sola', color: '#FF5A4F', votes: '2/5 cap', winner: false },
      { name: 'Zainab', color: '#7DE0B0', votes: '1/5 nah', winner: false },
    ],
  },
  {
    label: 'ROUND 07 · WHO SAID IT',
    prompt: '"I muted the family WhatsApp for peace of mind."',
    rows: [
      { name: 'Chidi', color: '#FF8FC7', votes: '5 guessed', winner: true },
      { name: 'Ada · you', color: '#1FA3E0', votes: '2 guessed', winner: false },
      { name: 'Tunde', color: '#FF8A3D', votes: '1 guessed', winner: false },
      { name: 'Kemi', color: '#27B5A8', votes: '0 guessed', winner: false },
      { name: 'Zainab', color: '#7DE0B0', votes: '0 guessed', winner: false },
    ],
  },
];

const MARQUEE_QUESTIONS = [
  { text: "Who's most likely to japa first?", bg: 'bg-winner', tilt: '-rotate-1' },
  { text: 'Who replies after 6 hours?', bg: 'bg-pink-bg', tilt: 'rotate-1' },
  { text: 'Who packs Owambe jollof in Tupperware?', bg: 'bg-mint-bg', tilt: '-rotate-2' },
  { text: 'Who says "I am outside" from their bed?', bg: 'bg-surface', tilt: 'rotate-1' },
  { text: 'Who forgets their wallet every Friday?', bg: 'bg-tangerine-bg', tilt: '-rotate-1' },
  { text: 'Who stalks their ex from a burner?', bg: 'bg-winner', tilt: 'rotate-2' },
];

export const LandingScreen: React.FC<LandingScreenProps> = ({
  onHostClick,
  onJoinClick,
  onReact = () => {},
}) => {
  const headingRef = usePhaseHeadingFocus();
  const [cardIdx, setCardIdx] = useState(0);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) return;
    const id = setInterval(() => {
      setCardIdx((prev) => (prev + 1) % EXAMPLE_CARDS.length);
    }, 3600);
    return () => clearInterval(id);
  }, []);

  const activeCard = EXAMPLE_CARDS[cardIdx];

  return (
    <div className="relative min-h-[100dvh] bg-sky-bg text-ink flex flex-col overflow-x-clip pb-[max(2rem,env(safe-area-inset-bottom))]">
      <ModePatternBg pattern="question" />

      {/* Minimal top bar */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-5 sm:px-8 lg:px-10 2xl:px-16 pt-[max(1.25rem,env(safe-area-inset-top))] pb-3 flex items-center justify-between gap-4">
        <div className="inline-flex items-center gap-2.5">
          <span className="inline-flex items-center rounded-full border-2 border-ink bg-surface px-3.5 py-1 font-display font-extrabold text-sm sm:text-base text-ink shadow-[3px_3px_0_#1F1F1F]">
            No Lies!
          </span>
          <StarburstSticker label="NEW" bg="#FF5A4F" className="hidden sm:inline-flex -rotate-3" />
        </div>

        <button
          type="button"
          onClick={() => {
            triggerTap();
            onHostClick();
          }}
          className="inline-flex min-h-[52px] items-center gap-1 rounded-full border-2 border-ink bg-winner px-4 py-1.5 text-sm font-extrabold text-ink shadow-[3px_3px_0_#1F1F1F] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#1F1F1F] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent transition-all duration-[120ms] cursor-pointer whitespace-nowrap shrink-0 motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0"
        >
          <span>Host a room</span>
          <ChevronRight className="h-4 w-4 stroke-[3]" />
        </button>
      </header>

      {/* Main Hero Split */}
      <main className="relative z-10 animate-screen-in flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 lg:px-10 2xl:px-16 py-6 sm:py-10 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-7 relative">
            {/* Mascot + Sticker Cluster */}
            <div className="flex items-end gap-4">
              <Mascot mood="laughing" size="md" color="#FFD43B" className="-rotate-3 motion-reduce:rotate-0" />
              <div className="space-y-1">
                <StarburstSticker label="NO CAP" bg="#FF8FC7" textColor="#1F1F1F" className="rotate-2" />
                <MarkerAnnotation text="psst, it's anonymous" arrowDirection="down-left" />
              </div>
            </div>

            {/* Mixed-Scale Chunky Headline */}
            <h1 ref={headingRef} tabIndex={-1} className="font-display font-extrabold text-[clamp(2.4rem,5vw+1rem,5rem)] leading-[0.98] tracking-[-0.03em] text-ink text-balance focus:outline-none">
              No hiding.{' '}
              <span className="block sm:inline mt-2 sm:mt-0">
                <span className="inline-block -rotate-2 motion-reduce:rotate-0">
                  <HighlightPill size="lg" bg="lemon">
                    <span className="text-[1.12em]">No lies.</span>
                  </HighlightPill>
                </span>
              </span>
            </h1>

            {/* Cheeky Subcopy */}
            <p className="text-base sm:text-lg font-semibold text-ink max-w-xl leading-relaxed">
              Vote anonymously on chaotic prompts, call out your day ones, and watch every
              receipt drop together.{' '}
              <span className="inline-block bg-surface border-2 border-ink rounded-lg px-2 py-0.5 font-extrabold rotate-1">
                Zero filter.
              </span>
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
              <ActionButton
                variant="primary"
                onClick={onHostClick}
                icon={<Crown className="h-5 w-5 stroke-[2.5]" />}
              >
                Host a room
              </ActionButton>
              <ActionButton
                variant="secondary"
                onClick={onJoinClick}
                icon={<UserPlus className="h-5 w-5 stroke-[2.5]" />}
              >
                Join with room code
              </ActionButton>
            </div>

            {/* Sticker Chips */}
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-surface px-4 py-1.5 text-xs sm:text-sm font-extrabold text-ink shadow-[3px_3px_0_#1F1F1F] -rotate-1 hover:rotate-2 transition-transform motion-reduce:rotate-0">
                <span>🎉</span>
                <span>party game</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-mint-bg px-4 py-1.5 text-xs sm:text-sm font-extrabold text-ink shadow-[3px_3px_0_#1F1F1F] rotate-1 hover:-rotate-2 transition-transform motion-reduce:rotate-0">
                <span>👥</span>
                <span>3–12 players</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-pink-bg px-4 py-1.5 text-xs sm:text-sm font-extrabold text-ink shadow-[3px_3px_0_#1F1F1F] -rotate-1 hover:rotate-2 transition-transform motion-reduce:rotate-0">
                <span>⚡</span>
                <span>no signup</span>
              </span>
            </div>
          </div>

          {/* Right Column: Live-Cycling Tilted Sticker Card */}
          <div className="lg:col-span-5 relative flex justify-center lg:justify-end">
            <SparkleSticker
              color="#FFD43B"
              size={42}
              className="hidden sm:block absolute -top-5 -left-2 lg:left-2 z-20 rotate-12"
            />
            <StarburstSticker
              label="18+ VIBES"
              bg="#FF8A3D"
              textColor="#1F1F1F"
              className="hidden sm:inline-flex absolute -bottom-3 -left-1 z-20 -rotate-6"
            />

            <GameCard
              key={cardIdx}
              tilt="right"
              surface="cream"
              label={activeCard.label}
              isLive={true}
              padding="md"
              className="w-full max-w-[420px] animate-screen-in"
            >
              <h2 className="font-display font-extrabold text-xl sm:text-2xl leading-tight text-ink mb-4 pb-3 border-b-[3px] border-ink">
                {activeCard.prompt}
              </h2>

              <ul className="space-y-2.5 mb-5">
                {activeCard.rows.map((row, rIdx) => (
                  <li
                    key={row.name}
                    style={{ animationDelay: `${rIdx * 55}ms` }}
                    className="animate-sticker-slap flex items-center justify-between gap-3 rounded-[14px] border-2 border-ink bg-surface px-3 py-2 shadow-[2px_2px_0_#1F1F1F]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar name={row.name} color={row.color} size="sm" />
                      <span className="font-display font-extrabold text-sm sm:text-base text-ink truncate">
                        {row.name}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border-2 border-ink px-3 py-0.5 font-mono text-xs font-extrabold ${
                        row.winner ? 'bg-winner text-ink' : 'bg-sky-bg text-ink'
                      }`}
                    >
                      {row.votes}
                    </span>
                  </li>
                ))}
              </ul>

              <EmojiReactionTray
                reactions={[
                  { id: '1', emoji: '😍', playerId: 'p1' },
                  { id: '2', emoji: '😍', playerId: 'p2' },
                  { id: '3', emoji: '😂', playerId: 'p3' },
                  { id: '4', emoji: '😂', playerId: 'p4' },
                  { id: '5', emoji: '😂', playerId: 'p5' },
                  { id: '6', emoji: '😳', playerId: 'p1' },
                  { id: '7', emoji: '😭', playerId: 'p2' },
                ]}
                onReact={onReact}
              />
            </GameCard>
          </div>
        </div>
      </main>

      {/* Scrolling Marquee Ticker of Sample Questions */}
      <section aria-label="Sample party prompts" className="relative z-10 w-full overflow-hidden py-4 mt-2">
        <div className="flex w-max animate-marquee gap-4 px-4">
          {[...MARQUEE_QUESTIONS, ...MARQUEE_QUESTIONS].map((q, i) => (
            <div
              key={i}
              className={`inline-flex items-center gap-2 rounded-full border-[3px] border-ink px-5 py-2.5 text-sm sm:text-base font-display font-extrabold text-ink shadow-[4px_4px_0_#1F1F1F] whitespace-nowrap ${q.bg} ${q.tilt} motion-reduce:rotate-0`}
            >
              <span>💬</span>
              <span>{q.text}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
