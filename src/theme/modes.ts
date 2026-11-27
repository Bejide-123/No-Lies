import type { ModeId } from '../types';

export type PatternKind = 'dots' | 'plus' | 'question' | 'heart' | 'star' | 'zigzag';

export interface ModeMeta {
  id: ModeId;
  name: string;
  shortLabel: string;
  emoji: string;
  description: string;
  ruleHint: string;
  bgClass: string;
  tileBgClass: string;
  bgHex: string;
  accentHex: string;
  pattern: PatternKind;
}

// Sticker Book Party Palette — flat solid colours only, zero gradients, zero purple.
export const MODE_META: Record<ModeId, ModeMeta> = {
  MOST_LIKELY_TO: {
    id: 'MOST_LIKELY_TO',
    name: 'Most Likely To',
    shortLabel: 'MOST LIKELY TO',
    emoji: '👀',
    description: 'Call out your friends anonymously. Zero mercy.',
    ruleHint: 'Pick one. Your friends will know.',
    bgClass: 'bg-sky-bg',
    tileBgClass: 'bg-sky-bg',
    bgHex: '#B3E0F7',
    accentHex: '#FFD43B',
    pattern: 'question',
  },
  PREDICT_THE_GROUP: {
    id: 'PREDICT_THE_GROUP',
    name: 'Predict the Group',
    shortLabel: 'PREDICT THE GROUP',
    emoji: '🔮',
    description: 'Read the room and guess the majority pick.',
    ruleHint: 'Pick what the whole table is thinking.',
    bgClass: 'bg-mint-bg',
    tileBgClass: 'bg-mint-bg',
    bgHex: '#7DE0B0',
    accentHex: '#FFD43B',
    pattern: 'star',
  },
  WHO_KNOWS_WHO: {
    id: 'WHO_KNOWS_WHO',
    name: 'Who Knows Who',
    shortLabel: 'WHO KNOWS WHO',
    emoji: '🧠',
    description: 'Find out who really knows the gang.',
    ruleHint: 'No capping—answer how they really move.',
    bgClass: 'bg-lemon-bg',
    tileBgClass: 'bg-lemon-bg',
    bgHex: '#FFD43B',
    accentHex: '#B3E0F7',
    pattern: 'dots',
  },
  HOT_TAKES: {
    id: 'HOT_TAKES',
    name: 'Hot Takes',
    shortLabel: 'HOT TAKES',
    emoji: '🌶️',
    description: 'Drop spicy opinions and rate 1 to 5.',
    ruleHint: 'Slide it. Stand on business.',
    bgClass: 'bg-tangerine-bg',
    tileBgClass: 'bg-tangerine-bg',
    bgHex: '#FF8A3D',
    accentHex: '#FFD43B',
    pattern: 'zigzag',
  },
  WOULD_YOU_RATHER: {
    id: 'WOULD_YOU_RATHER',
    name: 'Would You Rather',
    shortLabel: 'WOULD YOU RATHER',
    emoji: '⚖️',
    description: 'Two wicked choices. No fence-sitting.',
    ruleHint: 'Pick one before the clock embarrasses you.',
    bgClass: 'bg-teal-bg',
    tileBgClass: 'bg-teal-bg',
    bgHex: '#27B5A8',
    accentHex: '#FFD43B',
    pattern: 'plus',
  },
  NEVER_HAVE_I_EVER: {
    id: 'NEVER_HAVE_I_EVER',
    name: 'Never Have I Ever',
    shortLabel: 'NEVER HAVE I EVER',
    emoji: '🙈',
    description: 'Confess or lie—we’ll still find out.',
    ruleHint: 'Be honest. Nobody is judging… much.',
    bgClass: 'bg-pink-bg',
    tileBgClass: 'bg-pink-bg',
    bgHex: '#FF8FC7',
    accentHex: '#FFD43B',
    pattern: 'heart',
  },
  RED_GREEN_FLAG: {
    id: 'RED_GREEN_FLAG',
    name: 'Red or Green Flag',
    shortLabel: 'RED OR GREEN FLAG',
    emoji: '🚩',
    description: 'Expose questionable dating habits fast.',
    ruleHint: 'Green flag, beige flag, or straight block?',
    bgClass: 'bg-tomato-bg',
    tileBgClass: 'bg-tomato-bg',
    bgHex: '#FF5A4F',
    accentHex: '#FFD43B',
    pattern: 'heart',
  },
  RANK_IT: {
    id: 'RANK_IT',
    name: 'Rank It',
    shortLabel: 'RANK IT',
    emoji: '📊',
    description: 'Order 4 picks from elite to dustbin.',
    ruleHint: 'Drag or tap arrows. Defend your #1 later.',
    bgClass: 'bg-lemon-bg',
    tileBgClass: 'bg-lemon-bg',
    bgHex: '#FFD43B',
    accentHex: '#7DE0B0',
    pattern: 'plus',
  },
  TWO_TRUTHS: {
    id: 'TWO_TRUTHS',
    name: 'Two Truths & a Lie',
    shortLabel: 'TWO TRUTHS',
    emoji: '🤥',
    description: 'Catch whoever is lying through their teeth.',
    ruleHint: 'Spot the single cap.',
    bgClass: 'bg-tangerine-bg',
    tileBgClass: 'bg-tangerine-bg',
    bgHex: '#FF8A3D',
    accentHex: '#B3E0F7',
    pattern: 'question',
  },
  LIE_DETECTOR: {
    id: 'LIE_DETECTOR',
    name: 'Lie Detector',
    shortLabel: 'LIE DETECTOR',
    emoji: '🕵️',
    description: 'Cook up an alibi and fool the table.',
    ruleHint: 'Type fast—make it believable.',
    bgClass: 'bg-mint-bg',
    tileBgClass: 'bg-mint-bg',
    bgHex: '#7DE0B0',
    accentHex: '#FF8FC7',
    pattern: 'dots',
  },
  WHO_SAID_IT: {
    id: 'WHO_SAID_IT',
    name: 'Who Said It',
    shortLabel: 'WHO SAID IT',
    emoji: '💬',
    description: 'Anonymous confessions. Guess the culprit.',
    ruleHint: 'Drop your confession. Keep a straight face.',
    bgClass: 'bg-sky-bg',
    tileBgClass: 'bg-sky-bg',
    bgHex: '#B3E0F7',
    accentHex: '#FF8FC7',
    pattern: 'zigzag',
  },
  THINK_ALIKE: {
    id: 'THINK_ALIKE',
    name: 'Think Alike',
    shortLabel: 'THINK ALIKE',
    emoji: '⚡',
    description: 'Same braincell check—match a friend.',
    ruleHint: 'First word in your head. Don’t overthink.',
    bgClass: 'bg-pink-bg',
    tileBgClass: 'bg-pink-bg',
    bgHex: '#FF8FC7',
    accentHex: '#7DE0B0',
    pattern: 'star',
  },
};

export const ALL_MODES: ModeMeta[] = Object.values(MODE_META);

export interface PackOption {
  id: string;
  label: string;
  emoji: string;
}


export const AVATAR_COLORS = [
  '#1FA3E0', // sky
  '#FF8A3D', // tangerine
  '#27B5A8', // teal
  '#FF8FC7', // bubblegum pink
  '#7DE0B0', // mint
  '#FF5A4F', // tomato
  '#FFD43B', // lemon
];

export const REACTION_EMOJIS = ['😍', '😂', '😳', '🤮', '😭'] as const;
