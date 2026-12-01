import React from 'react';
import { Mascot } from '../stickers/Mascot';

interface VoidedRevealProps {
  name: string;
}

export const VoidedReveal: React.FC<VoidedRevealProps> = ({ name }) => (
  <div className="my-4 flex flex-col items-center rounded-[18px] border-[3px] border-ink bg-pink-bg px-5 py-5 text-center shadow-[4px_4px_0_#1F1F1F]">
    <Mascot mood="nervous" size="md" color="#FFFFFF" className="mb-2" />
    <p className="font-display text-xl font-extrabold text-ink">
      {name} didn&apos;t answer 😭
    </p>
    <p className="mt-1 font-marker text-lg text-ink">Moving on.</p>
  </div>
);
