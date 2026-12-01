import type { ModeId } from '../types';

export interface ModeMeta {
  label: string;
  emoji: string;
  tagline: string;
  howToPlay: string;
  needsWriting: boolean;
}

export const MODE_META: Record<ModeId, ModeMeta> = {
  MOST_LIKELY_TO: {
    label: 'Most Likely To',
    emoji: '👀',
    tagline: 'Call out your friends anonymously. Zero mercy.',
    howToPlay: 'A question pops up. Everyone secretly picks a friend. Most votes wins.',
    needsWriting: false,
  },
  PREDICT_THE_GROUP: {
    label: 'Predict the Group',
    emoji: '🔮',
    tagline: 'Read the room and guess the majority pick.',
    howToPlay: 'First guess who the group will pick, then vote for real. Right guess = 2 points.',
    needsWriting: false,
  },
  WHO_KNOWS_WHO: {
    label: 'Who Knows Who',
    emoji: '🧠',
    tagline: 'Find out who really knows the gang.',
    howToPlay: 'One player answers privately. Everyone guesses. They mark who got it right.',
    needsWriting: false,
  },
  HOT_TAKES: {
    label: 'Hot Takes',
    emoji: '🌶️',
    tagline: 'Drop spicy opinions and rate 1 to 5.',
    howToPlay: "Rate each hot take from 1 to 5. Land close to the group's average to score.",
    needsWriting: false,
  },
  WOULD_YOU_RATHER: {
    label: 'Would You Rather',
    emoji: '⚖️',
    tagline: 'Two wicked choices. No fence-sitting.',
    howToPlay: 'Pick one of two wicked choices. Match the majority to score.',
    needsWriting: false,
  },
  NEVER_HAVE_I_EVER: {
    label: 'Never Have I Ever',
    emoji: '🙈',
    tagline: "Confess or lie — we'll still find out.",
    howToPlay: "Say whether you have or you haven't. Matching the majority scores.",
    needsWriting: false,
  },
  RED_GREEN_FLAG: {
    label: 'Red or Green Flag',
    emoji: '🚩',
    tagline: 'Expose questionable dating habits fast.',
    howToPlay: 'Red flag or green flag? Match the majority to score.',
    needsWriting: false,
  },
  RANK_IT: {
    label: 'Rank It',
    emoji: '📊',
    tagline: 'Order four picks from elite to dustbin.',
    howToPlay: "Rank four things from best to worst. The closer to the group's order, the more points.",
    needsWriting: false,
  },
  TWO_TRUTHS: {
    label: 'Two Truths & a Lie',
    emoji: '🤥',
    tagline: 'Catch whoever is lying through their teeth.',
    howToPlay: "Everyone writes three statements, one of them a lie. Then you guess each other's lies.",
    needsWriting: true,
  },
  LIE_DETECTOR: {
    label: 'Lie Detector',
    emoji: '🕵️',
    tagline: 'Cook up an alibi and fool the table.',
    howToPlay: 'One player is in the hot seat and secretly lies or tells the truth. Everyone else decides which.',
    needsWriting: false,
  },
  WHO_SAID_IT: {
    label: 'Who Said It?',
    emoji: '💬',
    tagline: 'Anonymous confessions. Guess the culprit.',
    howToPlay: 'Everyone drops an anonymous confession. Then you guess who wrote each one.',
    needsWriting: true,
  },
  THINK_ALIKE: {
    label: 'Think Alike',
    emoji: '⚡',
    tagline: 'Same braincell check — match a friend.',
    howToPlay: 'Everyone types an answer. Match other players to score.',
    needsWriting: false,
  },
};
