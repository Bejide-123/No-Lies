import React from 'react';
import { GameCard } from '../components/GameCard';
import { Mascot } from '../components/stickers/Mascot';
import { TopNav } from '../components/TopNav';
import type { ScreenProps } from '../types';

export const CollectPlaceholderScreen: React.FC<ScreenProps> = () => (
  <div className="min-h-[100dvh] bg-sky-bg px-5 py-8 text-ink">
    <TopNav leftLabel="No Lies!" />
    <main className="mx-auto mt-8 w-full max-w-xl">
      <GameCard label="GET READY" isLive={false} surface="cream" padding="lg">
        <div className="flex flex-col items-center gap-3 text-center">
          <Mascot mood="thinking" size="md" />
          <h1 className="font-display text-2xl font-extrabold">
            Get your stories ready…
          </h1>
          <p className="font-semibold">The writing room is coming in the next stage.</p>
        </div>
      </GameCard>
    </main>
  </div>
);
