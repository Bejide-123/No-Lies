import type { CollectView, Player, RoomConfig, RoomView } from '../types';

export const MOCK_PLAYERS: Player[] = [
  { id: 'p1', name: 'Ada', color: '#1FA3E0', connected: true, isHost: true, isSpectator: false },
  { id: 'p2', name: 'Tunde', color: '#F97316', connected: true, isHost: false, isSpectator: false },
  { id: 'p3', name: 'Kemi', color: '#10B981', connected: true, isHost: false, isSpectator: false },
  { id: 'p4', name: 'Chidi', color: '#EC4899', connected: true, isHost: false, isSpectator: false },
  { id: 'p5', name: 'Zainab', color: '#14B8A6', connected: true, isHost: false, isSpectator: false },
  { id: 'p6', name: 'Sola', color: '#EF4444', connected: true, isHost: false, isSpectator: false },
];

export const DEFAULT_CONFIG: RoomConfig = {
  modes: ['MOST_LIKELY_TO', 'HOT_TAKES', 'WOULD_YOU_RATHER', 'RANK_IT', 'WHO_SAID_IT'],
  rounds: 10,
  stepSeconds: 30,
  packs: ['campus', 'relationships'],
  contentLevel: 'GENERAL',
};

// Fixed reference timestamp so pure components display deterministic countdowns
export const MOCK_REFERENCE_NOW = 1795698000000;

const LIE_DETECTOR_CONFIG: RoomConfig = {
  ...DEFAULT_CONFIG,
  modes: ['LIE_DETECTOR'],
};

const WHO_SAID_IT_CONFIG: RoomConfig = {
  ...DEFAULT_CONFIG,
  modes: ['WHO_SAID_IT'],
};

const TWO_TRUTHS_CONFIG: RoomConfig = {
  ...DEFAULT_CONFIG,
  modes: ['TWO_TRUTHS'],
};

const LIE_DETECTOR_HOT_SEAT_OPTIONS = [
  "Say YES (and it's true)",
  "Say YES (but I'm lying)",
  "Say NO (and it's true)",
  "Say NO (but I'm lying)",
];

const LIE_DETECTOR_VOTE_OPTIONS = ['Telling the truth 😇', 'Lying 🤥'];

const COLLECT_PROMPTS: CollectView['prompts'] = {
  WHO_SAID_IT: [
    'My most irrational fear is…',
    'I once lied about…',
    'The weirdest thing I do when nobody is watching is…',
  ],
  TWO_TRUTHS: [
    'A place I have always wanted to visit',
    'Something I can do that surprises people',
    'A food I could eat every day',
  ],
};

const COLLECT_SPECTATOR: Player = {
  id: 'p7',
  name: 'Feyi',
  color: '#FFD43B',
  connected: true,
  isHost: false,
  isSpectator: true,
};

const COLLECT_OFFLINE_PLAYERS = MOCK_PLAYERS.map((player) =>
  player.id === 'p6' ? { ...player, connected: false } : player
);

function collectFixture({
  needs,
  mine = {},
  doneIds = [],
  players = MOCK_PLAYERS.slice(0, 5),
  meId = 'p1',
  hostId = 'p1',
}: {
  needs: CollectView['needs'];
  mine?: CollectView['mine'];
  doneIds?: string[];
  players?: Player[];
  meId?: string;
  hostId?: string;
}): RoomView {
  return {
    code: 'XK7P',
    meId,
    hostId,
    phase: 'COLLECT',
    config: { ...DEFAULT_CONFIG, modes: needs },
    players,
    totalRounds: 10,
    phaseEndsAt: Date.now() + 60000,
    scores: {},
    history: [],
    collect: { needs, prompts: COLLECT_PROMPTS, doneIds, mine },
  };
}

const WHO_SAID_IT_CONFESSION =
  'I once practiced a whole conversation in my head and still said the wrong thing.';
const WHO_SAID_IT_LONG_CONFESSION =
  'I once pretended to understand a board game all afternoon because I was too shy to ask for the rules again, then somehow became the person explaining it.';
const TWO_TRUTHS_STATEMENTS = [
  'I have visited three countries.',
  'I can make a perfect pot of jollof.',
  'I once slept through a fire alarm.',
];
const TWO_TRUTHS_LONG_STATEMENTS = [
  'I once crossed the city before sunrise to surprise a friend with breakfast on their birthday.',
  'I can remember the lyrics to dozens of old songs but always forget why I walked into a room.',
  'I have never eaten jollof rice at a wedding and gone back for a second plate.',
];

function whoSaidItFixture({
  meId = 'p2',
  locked = false,
  confession = WHO_SAID_IT_CONFESSION,
}: {
  meId?: string;
  locked?: boolean;
  confession?: string;
} = {}): RoomView {
  const authorId = 'p3';
  const isAuthor = meId === authorId;
  const isSpectator = meId === COLLECT_SPECTATOR.id;
  const players = isSpectator
    ? [...MOCK_PLAYERS, COLLECT_SPECTATOR]
    : MOCK_PLAYERS;
  const submittedPlayerIds = locked
    ? ['p2', 'p4']
    : isAuthor
      ? ['p2', 'p4']
      : ['p4'];

  return {
    code: 'XK7P',
    meId,
    hostId: 'p1',
    phase: 'STEP_ACTIVE',
    config: WHO_SAID_IT_CONFIG,
    players,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 20000,
    scores: { p1: 210, p2: 180, p3: 240, p4: 150, p5: 190, p6: 120 },
    round: {
      index: 5,
      modeId: 'WHO_SAID_IT',
      prompt: confession,
      scoring: 'GUESS_AUTHOR',
      steps: [
        {
          input: 'PICK_PLAYER',
          prompt: `🕵️ Who wrote this? “${confession}”`,
          ...(isAuthor
            ? { targetPlayerId: authorId, who: 'OTHERS' as const }
            : { who: 'ALL' as const }),
          seconds: 30,
        },
      ],
      stepIndex: 0,
      ...(isAuthor ? { targetId: authorId } : {}),
      submittedPlayerIds,
      ...(locked ? { mySubmission: { kind: 'PLAYER' as const, playerId: 'p3' } } : {}),
    },
    history: [],
  };
}

function twoTruthsFixture({
  meId = 'p2',
  locked = false,
  statements = TWO_TRUTHS_STATEMENTS,
}: {
  meId?: string;
  locked?: boolean;
  statements?: string[];
} = {}): RoomView {
  const authorId = 'p1';
  const isAuthor = meId === authorId;
  const isSpectator = meId === COLLECT_SPECTATOR.id;
  const players = isSpectator
    ? [...MOCK_PLAYERS, COLLECT_SPECTATOR]
    : MOCK_PLAYERS;
  const prompt = `🤥 ${MOCK_PLAYERS[0].name}'s three statements. Which one is the lie?`;

  return {
    code: 'XK7P',
    meId,
    hostId: 'p1',
    phase: 'STEP_ACTIVE',
    config: TWO_TRUTHS_CONFIG,
    players,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 20000,
    scores: { p1: 210, p2: 180, p3: 240, p4: 150, p5: 190, p6: 120 },
    round: {
      index: 5,
      modeId: 'TWO_TRUTHS',
      prompt,
      scoring: 'CATCH_LIAR',
      steps: [
        {
          input: 'PICK_OPTION',
          prompt,
          options: statements,
          targetPlayerId: authorId,
          who: 'OTHERS',
          seconds: 30,
        },
      ],
      stepIndex: 0,
      targetId: authorId,
      submittedPlayerIds: locked || isAuthor ? ['p2', 'p4'] : ['p3', 'p4'],
      ...(locked ? { mySubmission: { kind: 'OPTION' as const, index: 1 } } : {}),
    },
    history: [],
  };
}

function whoSaidItIntroFixture(): RoomView {
  return { ...whoSaidItFixture(), phase: 'ROUND_INTRO' };
}

function twoTruthsIntroFixture(): RoomView {
  return { ...twoTruthsFixture(), phase: 'ROUND_INTRO' };
}

type WsiRevealKind = 'MIXED' | 'NONE_FOOLED' | 'EVERYONE_FOOLED' | 'NO_VOTES';

function whoSaidItReveal(kind: WsiRevealKind): RoomView {
  const authorId = 'p1';
  const voterIds = kind === 'NO_VOTES' ? [] : ['p2', 'p3', 'p4', 'p5', 'p6'];
  const correctIds =
    kind === 'MIXED'
      ? ['p2', 'p3', 'p4']
      : kind === 'NONE_FOOLED'
        ? voterIds
        : [];
  const fooledCount = voterIds.length - correctIds.length;
  const scoreDelta: Record<string, number> = { [authorId]: fooledCount };
  MOCK_PLAYERS.filter((player) => player.id !== authorId).forEach((player) => {
    scoreDelta[player.id] = correctIds.includes(player.id) ? 1 : 0;
  });
  const tally: Record<string, number> =
    kind === 'MIXED'
      ? { p1: 3, p3: 1, p4: 1 }
      : kind === 'NONE_FOOLED'
        ? { p1: 5 }
        : kind === 'EVERYONE_FOOLED'
          ? { p2: 2, p3: 2, p4: 1 }
          : {};
  const round = whoSaidItFixture({ meId: 'p2' }).round;
  if (!round) throw new Error('Who Said It reveal fixture requires a round.');
  round.steps[0] = {
    ...round.steps[0],
    targetPlayerId: authorId,
    who: 'OTHERS',
  };
  round.targetId = authorId;
  round.submittedPlayerIds = voterIds;

  return {
    code: 'XK7P',
    meId: kind === 'MIXED' ? authorId : 'p2',
    hostId: 'p1',
    phase: 'REVEAL',
    config: WHO_SAID_IT_CONFIG,
    players: MOCK_PLAYERS,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 12000,
    scores: { p1: 260, p2: 220, p3: 280, p4: 190, p5: 230, p6: 170 },
    round,
    lastResult: {
      roundIndex: 5,
      modeId: 'WHO_SAID_IT',
      prompt: WHO_SAID_IT_CONFESSION,
      tally,
      winnerKeys: [authorId],
      texts: [{ text: WHO_SAID_IT_CONFESSION, authorId }],
      correctKey: authorId,
      targetId: authorId,
      scoreDelta,
    },
    history: [],
  };
}

type TwoTruthsRevealKind = 'MIXED' | 'NONE_FOOLED' | 'EVERYONE_FOOLED' | 'NO_VOTES';

function twoTruthsReveal(kind: TwoTruthsRevealKind): RoomView {
  const authorId = 'p1';
  const voterIds = kind === 'NO_VOTES' ? [] : ['p2', 'p3', 'p4', 'p5', 'p6'];
  const correctIds =
    kind === 'MIXED'
      ? ['p2', 'p4']
      : kind === 'NONE_FOOLED'
        ? voterIds
        : [];
  const fooledCount = voterIds.length - correctIds.length;
  const scoreDelta: Record<string, number> = { [authorId]: fooledCount };
  MOCK_PLAYERS.filter((player) => player.id !== authorId).forEach((player) => {
    scoreDelta[player.id] = correctIds.includes(player.id) ? 1 : 0;
  });
  const tally: Record<string, number> =
    kind === 'MIXED'
      ? { '0': 2, '1': 2, '2': 1 }
      : kind === 'NONE_FOOLED'
        ? { '1': 5 }
        : kind === 'EVERYONE_FOOLED'
          ? { '0': 2, '2': 3 }
          : {};
  const round = twoTruthsFixture().round;
  if (!round) throw new Error('Two Truths reveal fixture requires a round.');
  round.submittedPlayerIds = voterIds;

  return {
    code: 'XK7P',
    meId: kind === 'MIXED' ? authorId : 'p2',
    hostId: 'p1',
    phase: 'REVEAL',
    config: TWO_TRUTHS_CONFIG,
    players: MOCK_PLAYERS,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 12000,
    scores: { p1: 260, p2: 220, p3: 280, p4: 190, p5: 230, p6: 170 },
    round,
    lastResult: {
      roundIndex: 5,
      modeId: 'TWO_TRUTHS',
      prompt: `🤥 ${MOCK_PLAYERS[0].name}'s three statements. Which one is the lie?`,
      tally,
      winnerKeys: ['1'],
      correctKey: '1',
      targetId: authorId,
      scoreDelta,
    },
    history: [],
  };
}

export type MockRoomKey =
  | 'LOBBY'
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
  | 'SUMMARY';

export const MOCK_ROOMS: Record<MockRoomKey, RoomView> = {
  WHO_SAID_IT_VOTER: whoSaidItFixture(),
  WHO_SAID_IT_INTRO: whoSaidItIntroFixture(),
  WHO_SAID_IT_VOTER_LOCKED: whoSaidItFixture({ locked: true }),
  WHO_SAID_IT_AUTHOR: whoSaidItFixture({ meId: 'p3' }),
  WHO_SAID_IT_SPECTATOR: whoSaidItFixture({ meId: COLLECT_SPECTATOR.id }),
  WHO_SAID_IT_LONG_CONFESSION: whoSaidItFixture({
    confession: WHO_SAID_IT_LONG_CONFESSION,
  }),
  WHO_SAID_IT_REVEAL_MIXED: whoSaidItReveal('MIXED'),
  WHO_SAID_IT_REVEAL_NONE_FOOLED: whoSaidItReveal('NONE_FOOLED'),
  WHO_SAID_IT_REVEAL_EVERYONE_FOOLED: whoSaidItReveal('EVERYONE_FOOLED'),
  WHO_SAID_IT_REVEAL_NO_VOTES: whoSaidItReveal('NO_VOTES'),

  TWO_TRUTHS_VOTER: twoTruthsFixture(),
  TWO_TRUTHS_INTRO: twoTruthsIntroFixture(),
  TWO_TRUTHS_VOTER_LOCKED: twoTruthsFixture({ locked: true }),
  TWO_TRUTHS_AUTHOR: twoTruthsFixture({ meId: 'p1' }),
  TWO_TRUTHS_SPECTATOR: twoTruthsFixture({ meId: COLLECT_SPECTATOR.id }),
  TWO_TRUTHS_LONG_STATEMENTS: twoTruthsFixture({
    statements: TWO_TRUTHS_LONG_STATEMENTS,
  }),
  TWO_TRUTHS_REVEAL_MIXED: twoTruthsReveal('MIXED'),
  TWO_TRUTHS_REVEAL_NONE_FOOLED: twoTruthsReveal('NONE_FOOLED'),
  TWO_TRUTHS_REVEAL_EVERYONE_FOOLED: twoTruthsReveal('EVERYONE_FOOLED'),
  TWO_TRUTHS_REVEAL_NO_VOTES: twoTruthsReveal('NO_VOTES'),

  COLLECT_WHO_SAID_IT: collectFixture({
    needs: ['WHO_SAID_IT'],
    doneIds: ['p2', 'p3'],
  }),

  COLLECT_WHO_SAID_IT_SUBMITTED: collectFixture({
    needs: ['WHO_SAID_IT'],
    mine: { confession: 'I rehearse what to say before ordering food.' },
    doneIds: ['p1', 'p2'],
  }),

  COLLECT_TWO_TRUTHS: collectFixture({
    needs: ['TWO_TRUTHS'],
    doneIds: ['p2', 'p3'],
  }),

  COLLECT_TWO_TRUTHS_SUBMITTED: collectFixture({
    needs: ['TWO_TRUTHS'],
    mine: {
      twoTruths: {
        statements: [
          'I have visited three countries.',
          'I can make a perfect pot of jollof.',
          'I once slept through a fire alarm.',
        ],
        lieIndex: 1,
      },
    },
    doneIds: ['p1', 'p2'],
  }),

  COLLECT_BOTH: collectFixture({
    needs: ['WHO_SAID_IT', 'TWO_TRUTHS'],
    doneIds: ['p2', 'p3'],
  }),

  COLLECT_BOTH_PARTIAL: collectFixture({
    needs: ['WHO_SAID_IT', 'TWO_TRUTHS'],
    mine: { confession: 'I keep a secret snack drawer at work.' },
    doneIds: ['p2', 'p3'],
  }),

  COLLECT_HOST_CONFIRM: collectFixture({
    needs: ['WHO_SAID_IT'],
    mine: { confession: 'I have a whole drawer of mismatched socks.' },
    doneIds: ['p1', 'p2'],
    players: MOCK_PLAYERS.slice(0, 5),
  }),

  COLLECT_SPECTATOR: collectFixture({
    needs: ['WHO_SAID_IT', 'TWO_TRUTHS'],
    doneIds: ['p1', 'p2'],
    players: [...MOCK_PLAYERS.slice(0, 5), COLLECT_SPECTATOR],
    meId: COLLECT_SPECTATOR.id,
  }),

  COLLECT_DISCONNECTED: collectFixture({
    needs: ['WHO_SAID_IT', 'TWO_TRUTHS'],
    doneIds: ['p1', 'p2', 'p3', 'p4', 'p5'],
    players: COLLECT_OFFLINE_PLAYERS,
    mine: {
      confession: 'I have a playlist for every possible mood.',
      twoTruths: {
        statements: [
          'I have never broken a bone.',
          'I can name every state in Nigeria.',
          'I once got lost inside a shopping mall.',
        ],
        lieIndex: 0,
      },
    },
  }),

  COLLECT_LONG_TEXT: collectFixture({
    needs: ['WHO_SAID_IT', 'TWO_TRUTHS'],
    mine: {
      confession:
        'I once spent an entire afternoon pretending to understand a board game because I was too shy to ask everyone to explain the rules again.',
      twoTruths: {
        statements: [
          'I once travelled across the city before sunrise just to surprise a friend with breakfast on their birthday.',
          'I can remember the lyrics to dozens of old songs but always forget why I walked into a room.',
          'I have never eaten jollof rice at a wedding and gone back for a second plate.',
        ],
        lieIndex: 2,
      },
    },
    doneIds: ['p1', 'p2', 'p3'],
  }),

  LOBBY: {
    code: 'XK7P',
    meId: 'p1',
    hostId: 'p1',
    phase: 'LOBBY',
    config: DEFAULT_CONFIG,
    players: MOCK_PLAYERS,
    totalRounds: 10,
    scores: { p1: 0, p2: 0, p3: 0, p4: 0, p5: 0, p6: 0 },
    history: [],
  },

  LOBBY_UNDER_MIN: {
    code: 'NL42',
    meId: 'p1',
    hostId: 'p1',
    phase: 'LOBBY',
    config: DEFAULT_CONFIG,
    players: MOCK_PLAYERS.slice(0, 2),
    totalRounds: 10,
    scores: { p1: 0, p2: 0 },
    history: [],
  },

  ROUND_INTRO: {
    code: 'XK7P',
    meId: 'p1',
    hostId: 'p1',
    phase: 'ROUND_INTRO',
    config: DEFAULT_CONFIG,
    players: MOCK_PLAYERS,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 4000,
    scores: { p1: 210, p2: 180, p3: 240, p4: 150, p5: 190, p6: 120 },
    round: {
      index: 2,
      modeId: 'HOT_TAKES',
      prompt: 'Rate how strongly you agree.',
      scoring: 'MATCH_MAJORITY',
      steps: [
        {
          input: 'SCALE',
          prompt: 'Splitting the bill on a first date should always be 50/50.',
          seconds: 30,
        },
      ],
      stepIndex: 0,
      submittedPlayerIds: [],
    },
    history: [],
  },

  STEP_PICK_PLAYER: {
    code: 'XK7P',
    meId: 'p1',
    hostId: 'p1',
    phase: 'STEP_ACTIVE',
    config: DEFAULT_CONFIG,
    players: MOCK_PLAYERS,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 18000,
    scores: { p1: 210, p2: 180, p3: 240, p4: 150, p5: 190, p6: 120 },
    round: {
      index: 2,
      modeId: 'MOST_LIKELY_TO',
      prompt: "Who's most likely to become famous?",
      scoring: 'PREDICT_MAJORITY',
      steps: [
        {
          input: 'PICK_PLAYER',
          prompt: "Who's most likely to become famous?",
          seconds: 30,
        },
      ],
      stepIndex: 0,
      submittedPlayerIds: ['p1', 'p2', 'p4'],
      mySubmission: { kind: 'PLAYER', playerId: 'p2' },
    },
    history: [],
  },

  STEP_PICK_OPTION: {
    code: 'XK7P',
    meId: 'p1',
    hostId: 'p1',
    phase: 'STEP_ACTIVE',
    config: DEFAULT_CONFIG,
    players: MOCK_PLAYERS,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 22000,
    scores: { p1: 260, p2: 240, p3: 290, p4: 190, p5: 220, p6: 160 },
    round: {
      index: 3,
      modeId: 'WOULD_YOU_RATHER',
      prompt: 'Would you rather...',
      scoring: 'MATCH_MAJORITY',
      steps: [
        {
          input: 'PICK_OPTION',
          prompt: 'Which curse are you taking for one whole year?',
          options: [
            'Every voice note you send plays at 2x volume in public',
            'Your camera roll opens automatically whenever you unlock your phone',
            'Your ex sees your live location every Friday night',
            'Auto-reply "I miss you" to every missed call',
          ],
          seconds: 30,
        },
      ],
      stepIndex: 0,
      submittedPlayerIds: ['p2', 'p3'],
    },
    history: [],
  },

  STEP_SCALE: {
    code: 'XK7P',
    meId: 'p1',
    hostId: 'p1',
    phase: 'STEP_ACTIVE',
    config: DEFAULT_CONFIG,
    players: MOCK_PLAYERS,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 24000,
    scores: { p1: 310, p2: 280, p3: 330, p4: 210, p5: 270, p6: 190 },
    round: {
      index: 4,
      modeId: 'HOT_TAKES',
      prompt: 'Rate this take.',
      scoring: 'MATCH_MAJORITY',
      steps: [
        {
          input: 'SCALE',
          prompt: 'Showing up 90 minutes late to an Owambe is actually right on time.',
          seconds: 30,
        },
      ],
      stepIndex: 0,
      submittedPlayerIds: ['p3', 'p5'],
    },
    history: [],
  },

  STEP_TEXT: {
    code: 'XK7P',
    meId: 'p1',
    hostId: 'p1',
    phase: 'STEP_ACTIVE',
    config: DEFAULT_CONFIG,
    players: MOCK_PLAYERS,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 27000,
    scores: { p1: 350, p2: 310, p3: 340, p4: 250, p5: 300, p6: 220 },
    round: {
      index: 5,
      modeId: 'WHO_SAID_IT',
      prompt: 'Finish this confession anonymously.',
      scoring: 'GUESS_AUTHOR',
      steps: [
        {
          input: 'TEXT',
          prompt: 'The pettiest reason I ever muted someone on WhatsApp was...',
          seconds: 45,
        },
      ],
      stepIndex: 0,
      submittedPlayerIds: ['p2', 'p4', 'p6'],
    },
    history: [],
  },

  STEP_RANK: {
    code: 'XK7P',
    meId: 'p1',
    hostId: 'p1',
    phase: 'STEP_ACTIVE',
    config: DEFAULT_CONFIG,
    players: MOCK_PLAYERS,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 20000,
    scores: { p1: 380, p2: 340, p3: 370, p4: 290, p5: 320, p6: 250 },
    round: {
      index: 6,
      modeId: 'RANK_IT',
      prompt: 'Rank these party snacks from GOAT to last resort.',
      scoring: 'MATCH_MAJORITY',
      steps: [
        {
          input: 'RANK',
          prompt: 'Rank these Owambe plate essentials from #1 to #4.',
          options: [
            'Smoky Party Jollof',
            'Peppery Small Chops & Puff-Puff',
            'Suya with Extra Yaji & Onions',
            'Fried Plantain (Dodo)',
          ],
          seconds: 30,
        },
      ],
      stepIndex: 0,
      submittedPlayerIds: ['p1', 'p3'],
    },
    history: [],
  },

  LIE_DETECTOR_TARGET: {
    code: 'XK7P',
    meId: 'p1',
    hostId: 'p1',
    phase: 'STEP_ACTIVE',
    config: LIE_DETECTOR_CONFIG,
    players: MOCK_PLAYERS,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 20000,
    scores: { p1: 210, p2: 180, p3: 240, p4: 150, p5: 190, p6: 120 },
    round: {
      index: 4,
      modeId: 'LIE_DETECTOR',
      prompt: 'Have you ever pretended to be asleep to avoid a call?',
      scoring: 'CATCH_LIAR',
      steps: [
        {
          input: 'PICK_OPTION',
          prompt: 'Have you ever pretended to be asleep to avoid a call?',
          options: LIE_DETECTOR_HOT_SEAT_OPTIONS,
          targetPlayerId: 'p1',
          who: 'TARGET',
          seconds: 30,
        },
      ],
      stepIndex: 0,
      targetId: 'p1',
      submittedPlayerIds: [],
    },
    history: [],
  },

  LIE_DETECTOR_WATCHER: {
    code: 'XK7P',
    meId: 'p2',
    hostId: 'p1',
    phase: 'STEP_ACTIVE',
    config: LIE_DETECTOR_CONFIG,
    players: MOCK_PLAYERS,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 20000,
    scores: { p1: 210, p2: 180, p3: 240, p4: 150, p5: 190, p6: 120 },
    round: {
      index: 4,
      modeId: 'LIE_DETECTOR',
      prompt: 'Have you ever pretended to be asleep to avoid a call?',
      scoring: 'CATCH_LIAR',
      steps: [
        {
          input: 'PICK_OPTION',
          prompt: 'Have you ever pretended to be asleep to avoid a call?',
          options: LIE_DETECTOR_HOT_SEAT_OPTIONS,
          targetPlayerId: 'p1',
          who: 'TARGET',
          seconds: 30,
        },
      ],
      stepIndex: 0,
      targetId: 'p1',
      submittedPlayerIds: [],
    },
    history: [],
  },

  LIE_DETECTOR_VOTER: {
    code: 'XK7P',
    meId: 'p2',
    hostId: 'p1',
    phase: 'STEP_ACTIVE',
    config: LIE_DETECTOR_CONFIG,
    players: MOCK_PLAYERS,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 20000,
    scores: { p1: 210, p2: 180, p3: 240, p4: 150, p5: 190, p6: 120 },
    round: {
      index: 4,
      modeId: 'LIE_DETECTOR',
      prompt: 'Have you ever pretended to be asleep to avoid a call?',
      scoring: 'CATCH_LIAR',
      steps: [
        {
          input: 'PICK_OPTION',
          prompt: '🕵️ Ada says "YES" to: Have you ever pretended to be asleep to avoid a call?',
          options: LIE_DETECTOR_VOTE_OPTIONS,
          targetPlayerId: 'p1',
          who: 'OTHERS',
          seconds: 30,
        },
      ],
      stepIndex: 0,
      targetId: 'p1',
      submittedPlayerIds: ['p3', 'p4'],
    },
    history: [],
  },

  LIE_DETECTOR_HOT_SEAT: {
    code: 'XK7P',
    meId: 'p1',
    hostId: 'p1',
    phase: 'STEP_ACTIVE',
    config: LIE_DETECTOR_CONFIG,
    players: MOCK_PLAYERS,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 20000,
    scores: { p1: 210, p2: 180, p3: 240, p4: 150, p5: 190, p6: 120 },
    round: {
      index: 4,
      modeId: 'LIE_DETECTOR',
      prompt: 'Have you ever pretended to be asleep to avoid a call?',
      scoring: 'CATCH_LIAR',
      steps: [
        {
          input: 'PICK_OPTION',
          prompt: '🕵️ Ada says "YES" to: Have you ever pretended to be asleep to avoid a call?',
          options: LIE_DETECTOR_VOTE_OPTIONS,
          targetPlayerId: 'p1',
          who: 'OTHERS',
          seconds: 30,
        },
      ],
      stepIndex: 0,
      targetId: 'p1',
      submittedPlayerIds: ['p3', 'p4'],
    },
    history: [],
  },

  LIE_DETECTOR_REVEAL_TRUTH: {
    code: 'XK7P',
    meId: 'p1',
    hostId: 'p1',
    phase: 'REVEAL',
    config: LIE_DETECTOR_CONFIG,
    players: MOCK_PLAYERS,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 12000,
    scores: { p1: 260, p2: 220, p3: 280, p4: 190, p5: 230, p6: 170 },
    round: {
      index: 4,
      modeId: 'LIE_DETECTOR',
      prompt: 'Have you ever pretended to be asleep to avoid a call?',
      scoring: 'CATCH_LIAR',
      steps: [
        {
          input: 'PICK_OPTION',
          prompt: 'Have you ever pretended to be asleep to avoid a call?',
          options: LIE_DETECTOR_HOT_SEAT_OPTIONS,
          targetPlayerId: 'p1',
          who: 'TARGET',
          seconds: 30,
        },
        {
          input: 'PICK_OPTION',
          prompt: '🕵️ Ada says "YES" to: Have you ever pretended to be asleep to avoid a call?',
          options: LIE_DETECTOR_VOTE_OPTIONS,
          targetPlayerId: 'p1',
          who: 'OTHERS',
          seconds: 30,
        },
      ],
      stepIndex: 1,
      targetId: 'p1',
      submittedPlayerIds: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'],
    },
    lastResult: {
      roundIndex: 4,
      modeId: 'LIE_DETECTOR',
      prompt: 'Have you ever pretended to be asleep to avoid a call?',
      tally: { '0': 4, '1': 1 },
      winnerKeys: ['0'],
      correctKey: '0',
      targetId: 'p1',
      liar: {
        claim: 'YES',
        honest: true,
        correctIds: ['p2', 'p3', 'p4', 'p5'],
        fooledIds: ['p6'],
      },
      scoreDelta: { p1: 50, p2: 25, p3: 25, p4: 25, p5: 25, p6: 0 },
    },
    history: [],
  },

  LIE_DETECTOR_REVEAL_LIE: {
    code: 'XK7P',
    meId: 'p1',
    hostId: 'p1',
    phase: 'REVEAL',
    config: LIE_DETECTOR_CONFIG,
    players: MOCK_PLAYERS,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 12000,
    scores: { p1: 280, p2: 220, p3: 280, p4: 190, p5: 230, p6: 170 },
    lastResult: {
      roundIndex: 4,
      modeId: 'LIE_DETECTOR',
      prompt: 'Have you ever pretended to be asleep to avoid a call?',
      tally: { '0': 1, '1': 4 },
      winnerKeys: ['1'],
      correctKey: '1',
      targetId: 'p1',
      liar: {
        claim: 'NO',
        honest: false,
        correctIds: ['p2', 'p3', 'p4', 'p5'],
        fooledIds: ['p6'],
      },
      scoreDelta: { p1: 20, p2: 50, p3: 50, p4: 50, p5: 50, p6: 0 },
    },
    history: [],
  },

  LIE_DETECTOR_REVEAL_VOIDED: {
    code: 'XK7P',
    meId: 'p1',
    hostId: 'p1',
    phase: 'REVEAL',
    config: LIE_DETECTOR_CONFIG,
    players: MOCK_PLAYERS,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 12000,
    scores: { p1: 210, p2: 180, p3: 240, p4: 150, p5: 190, p6: 120 },
    lastResult: {
      roundIndex: 4,
      modeId: 'LIE_DETECTOR',
      prompt: 'Have you ever pretended to be asleep to avoid a call?',
      tally: {},
      winnerKeys: [],
      voided: true,
      targetId: 'p1',
      scoreDelta: { p1: 0, p2: 0, p3: 0, p4: 0, p5: 0, p6: 0 },
    },
    history: [],
  },

  REVEAL: {
    code: 'XK7P',
    meId: 'p1',
    hostId: 'p1',
    phase: 'REVEAL',
    config: DEFAULT_CONFIG,
    players: MOCK_PLAYERS,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 12000,
    scores: { p1: 420, p2: 390, p3: 410, p4: 310, p5: 360, p6: 270 },
    lastResult: {
      roundIndex: 2,
      modeId: 'MOST_LIKELY_TO',
      prompt: "Who's most likely to become famous?",
      tally: {
        p2: 6,
        p4: 3,
        p1: 2,
        p3: 1,
        p5: 1,
        p6: 0,
      },
      winnerKeys: ['p2'],
      votesForMe: 2,
      scoreDelta: { p1: 50, p2: 75, p3: 25, p4: 50, p5: 25, p6: 0 },
    },
    reactions: [
      { id: 'r1', emoji: '😍', playerId: 'p2' },
      { id: 'r2', emoji: '😍', playerId: 'p3' },
      { id: 'r3', emoji: '😂', playerId: 'p1' },
      { id: 'r4', emoji: '😂', playerId: 'p4' },
      { id: 'r5', emoji: '😂', playerId: 'p5' },
      { id: 'r6', emoji: '😂', playerId: 'p6' },
      { id: 'r7', emoji: '😳', playerId: 'p2' },
      { id: 'r8', emoji: '😭', playerId: 'p4' },
    ],
    history: [],
  },

  SUMMARY: {
    code: 'XK7P',
    meId: 'p1',
    hostId: 'p1',
    phase: 'SUMMARY',
    config: DEFAULT_CONFIG,
    players: MOCK_PLAYERS,
    totalRounds: 10,
    scores: { p1: 640, p2: 590, p3: 540, p4: 430, p5: 390, p6: 310 },
    history: [
      {
        roundIndex: 0,
        modeId: 'MOST_LIKELY_TO',
        prompt: "Who's most likely to become famous?",
        tally: { p2: 6, p4: 3, p1: 2 },
        winnerKeys: ['p2'],
        votesForMe: 2,
        scoreDelta: { p1: 50, p2: 75, p3: 25, p4: 50, p5: 25, p6: 0 },
      },
      {
        roundIndex: 1,
        modeId: 'HOT_TAKES',
        prompt: 'Showing up 90 minutes late to an Owambe is right on time.',
        tally: { '4': 4, '5': 2 },
        winnerKeys: ['4'],
        scale: { average: 4.3, distribution: [0, 0, 0, 4, 2] },
        scoreDelta: { p1: 80, p2: 60, p3: 80, p4: 40, p5: 40, p6: 20 },
      },
      {
        roundIndex: 2,
        modeId: 'WOULD_YOU_RATHER',
        prompt: 'Voice notes at 2x public volume vs live location for your ex?',
        tally: { '0': 5, '1': 1 },
        winnerKeys: ['0'],
        scoreDelta: { p1: 70, p2: 70, p3: 70, p4: 20, p5: 70, p6: 20 },
      },
      {
        roundIndex: 3,
        modeId: 'WHO_SAID_IT',
        prompt: 'Pettiest reason I muted someone on WhatsApp: "Good morning" broadcasts.',
        tally: { p3: 5, p5: 1 },
        winnerKeys: ['p3'],
        texts: [{ text: 'Forwarding 6am Good Morning rose GIFs', authorId: 'p3' }],
        correctKey: 'p3',
        scoreDelta: { p1: 90, p2: 60, p3: 100, p4: 50, p5: 40, p6: 30 },
      },
    ],
  },
};
