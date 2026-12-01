import type {
  CollectView,
  ModeId,
  Player,
  RoomConfig,
  RoomView,
  RoundResult,
  ScoringRule,
  Step,
  Submission,
} from '../types';
import { MOCK_REFERENCE_NOW } from '../lib/mockTime';
import { MODE_FIXTURE_STAGES, type ModeFixtureRoute, type ModeFixtureStage } from './mockFixtureRoutes';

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

const WHO_KNOWS_WHO_CONFIG: RoomConfig = {
  ...DEFAULT_CONFIG,
  modes: ['WHO_KNOWS_WHO'],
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

const WKW_QUESTION = "What's your biggest pet peeve?";
const WKW_GUESSES = [
  'They leave every light on and complain about the bill.',
  'They refuse to drink before brushing their teeth.',
  'They need perfect silence before they can fall asleep.',
];
const WKW_LONG_GUESSES = [
  'pneumonoultramicroscopicsilicovolcanoconiosis',
  'They refuse to drink anything before brushing their teeth.',
  'They need every room to be perfectly silent before sleeping.',
];

function whoKnowsWhoSteps(options = WKW_GUESSES): Step[] {
  return [
    {
      input: 'TEXT',
      prompt: `About Ada: ${WKW_QUESTION}`,
      who: 'TARGET',
      targetPlayerId: 'p1',
      seconds: 30,
    },
    {
      input: 'TEXT',
      prompt: `Guess Ada's answer: ${WKW_QUESTION}`,
      who: 'OTHERS',
      targetPlayerId: 'p1',
      seconds: 30,
    },
    {
      input: 'PICK_MANY',
      prompt: 'Ada, tap every guess that is right',
      options,
      who: 'TARGET',
      targetPlayerId: 'p1',
      seconds: 30,
    },
  ];
}

function whoKnowsWhoStepFixture({
  stepIndex,
  meId = 'p1',
  submittedPlayerIds = [],
  mySubmission,
  options = WKW_GUESSES,
}: {
  stepIndex: 0 | 1 | 2;
  meId?: string;
  submittedPlayerIds?: string[];
  mySubmission?: Submission;
  options?: string[];
}): RoomView {
  const steps = whoKnowsWhoSteps(options).slice(0, stepIndex + 1);
  return {
    code: 'XK7P',
    meId,
    hostId: 'p1',
    phase: 'STEP_ACTIVE',
    config: WHO_KNOWS_WHO_CONFIG,
    players: MOCK_PLAYERS,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 20000,
    scores: { p1: 210, p2: 180, p3: 240, p4: 150, p5: 190, p6: 120 },
    round: {
      index: 5,
      modeId: 'WHO_KNOWS_WHO',
      prompt: WKW_QUESTION,
      scoring: 'MATCH_ONE',
      steps,
      stepIndex,
      targetId: 'p1',
      submittedPlayerIds,
      ...(mySubmission ? { mySubmission } : {}),
    },
    history: [],
  };
}

function whoKnowsWhoIntroFixture(): RoomView {
  return { ...whoKnowsWhoStepFixture({ stepIndex: 0 }), phase: 'ROUND_INTRO' };
}

type WhoKnowsWhoRevealKind =
  | 'MIXED'
  | 'ALL_CORRECT'
  | 'NONE_CORRECT'
  | 'NO_GUESSES'
  | 'VOIDED';

function whoKnowsWhoReveal(kind: WhoKnowsWhoRevealKind): RoomView {
  const guesses =
    kind === 'MIXED'
      ? [
          { playerId: 'p2', text: WKW_GUESSES[0], correct: true },
          { playerId: 'p3', text: 'They hate being asked to share food.', correct: false },
          { playerId: 'p4', text: WKW_GUESSES[2], correct: true },
        ]
      : kind === 'ALL_CORRECT'
        ? [
            { playerId: 'p2', text: WKW_GUESSES[0], correct: true },
            { playerId: 'p3', text: WKW_GUESSES[1], correct: true },
            { playerId: 'p4', text: WKW_GUESSES[2], correct: true },
          ]
        : kind === 'NONE_CORRECT'
          ? [
              { playerId: 'p2', text: 'They hate being asked to share food.', correct: false },
              { playerId: 'p3', text: 'They dislike loud music at breakfast.', correct: false },
              { playerId: 'p4', text: 'They cannot stand rainy afternoons.', correct: false },
            ]
          : [];
  const scoreDelta: Record<string, number> = { p1: guesses.filter((guess) => guess.correct).length };
  guesses.forEach((guess) => {
    scoreDelta[guess.playerId] = guess.correct ? 2 : 0;
  });
  const hasGuesses = guesses.length > 0;
  const steps = whoKnowsWhoSteps().slice(
    0,
    kind === 'VOIDED' ? 1 : hasGuesses ? 3 : 2
  );
  const round = {
    index: 5,
    modeId: 'WHO_KNOWS_WHO' as const,
    prompt: WKW_QUESTION,
    scoring: 'MATCH_ONE' as const,
    steps,
    stepIndex: kind === 'VOIDED' ? 0 : hasGuesses ? 2 : 1,
    targetId: 'p1',
    submittedPlayerIds: hasGuesses ? guesses.map((guess) => guess.playerId) : [],
  };
  const meId = kind === 'ALL_CORRECT' ? 'p1' : 'p2';

  return {
    code: 'XK7P',
    meId,
    hostId: 'p1',
    phase: 'REVEAL',
    config: WHO_KNOWS_WHO_CONFIG,
    players: MOCK_PLAYERS,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 12000,
    scores: { p1: 260, p2: 220, p3: 280, p4: 190, p5: 230, p6: 170 },
    round,
    lastResult: {
      roundIndex: 5,
      modeId: 'WHO_KNOWS_WHO',
      prompt: WKW_QUESTION,
      tally: {},
      winnerKeys: [],
      scoreDelta,
      targetId: 'p1',
      ...(kind === 'VOIDED'
        ? { voided: true }
        : { targetAnswer: 'They cannot stand people chewing with their mouth open.', guesses }),
    },
    history: [],
  };
}

function revealFixture(
  result: RoundResult,
  { steps = [], submittedPlayerIds = [] }: { steps?: Step[]; submittedPlayerIds?: string[] } = {}
): RoomView {
  return {
    code: 'XK7P',
    meId: 'p2',
    hostId: 'p1',
    phase: 'REVEAL',
    config: { ...DEFAULT_CONFIG, modes: [result.modeId] },
    players: MOCK_PLAYERS,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 12000,
    scores: { p1: 420, p2: 390, p3: 410, p4: 310, p5: 360, p6: 270 },
    ...(steps.length > 0
      ? {
          round: {
            index: result.roundIndex,
            modeId: result.modeId,
            prompt: result.prompt,
            scoring: 'MATCH_MAJORITY' as const,
            steps,
            stepIndex: 0,
            submittedPlayerIds,
          },
        }
      : {}),
    lastResult: result,
    history: [],
  };
}

export type MockRoomKey =
  | 'LOBBY'
  | 'LOBBY_MIXED'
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
  | 'THINK_ALIKE_REVEAL_MATCHED'
  | 'THINK_ALIKE_REVEAL_NO_MATCHES'
  | 'RANK_IT_REVEAL'
  | 'RANK_IT_REVEAL_ONE_ANSWER'
  | 'PREDICT_THE_GROUP_REVEAL_HITS'
  | 'PREDICT_THE_GROUP_REVEAL_NO_HITS'
  | 'HOT_TAKES_REVEAL'
  | 'MOST_LIKELY_TO_REVEAL_NO_ANSWERS'
  | 'WHO_KNOWS_WHO_INTRO'
  | 'WHO_KNOWS_WHO_STEP0_TARGET'
  | 'WHO_KNOWS_WHO_STEP0_WATCHER'
  | 'WHO_KNOWS_WHO_STEP1_GUESSER'
  | 'WHO_KNOWS_WHO_STEP1_GUESSER_LOCKED'
  | 'WHO_KNOWS_WHO_STEP1_TARGET'
  | 'WHO_KNOWS_WHO_STEP2_TARGET'
  | 'WHO_KNOWS_WHO_STEP2_TARGET_SELECTED'
  | 'WHO_KNOWS_WHO_STEP2_WATCHER'
  | 'WHO_KNOWS_WHO_STEP2_LONG_GUESSES'
  | 'WHO_KNOWS_WHO_REVEAL_MIXED'
  | 'WHO_KNOWS_WHO_REVEAL_ALL_CORRECT'
  | 'WHO_KNOWS_WHO_REVEAL_NONE_CORRECT'
  | 'WHO_KNOWS_WHO_REVEAL_NO_GUESSES'
  | 'WHO_KNOWS_WHO_REVEAL_VOIDED'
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
  | 'SUMMARY_AWARDS'
  | 'SUMMARY_NO_AWARDS'
  | 'SUMMARY_AWARDS_TIE'
  | ModeFixtureRoute
  | 'SUMMARY';

function summaryFixture(
  history: RoundResult[],
  players: Player[] = MOCK_PLAYERS
): RoomView {
  const scores = Object.fromEntries(players.map((player, index) => [player.id, 600 - index * 40]));
  return {
    code: 'XK7P',
    meId: 'p1',
    hostId: 'p1',
    phase: 'SUMMARY',
    config: DEFAULT_CONFIG,
    players,
    totalRounds: 10,
    scores,
    history,
  };
}

const SUMMARY_AWARD_HISTORY: RoundResult[] = [
  {
    roundIndex: 0,
    modeId: 'LIE_DETECTOR',
    prompt: 'Who bluffed the table?',
    targetId: 'p1',
    tally: {},
    winnerKeys: [],
    scoreDelta: { p1: 3, p2: 1 },
    liar: {
      claim: 'I have never missed a flight.',
      honest: false,
      correctIds: ['p2'],
      fooledIds: ['p3', 'p4', 'p5'],
    },
  },
  {
    roundIndex: 1,
    modeId: 'LIE_DETECTOR',
    prompt: 'Who bluffed the table?',
    targetId: 'p2',
    tally: {},
    winnerKeys: [],
    scoreDelta: { p2: 1 },
    liar: {
      claim: 'I have never missed a flight.',
      honest: false,
      correctIds: ['p2'],
      fooledIds: ['p6'],
    },
  },
  {
    roundIndex: 2,
    modeId: 'LIE_DETECTOR',
    prompt: 'Who bluffed the table?',
    targetId: 'p6',
    tally: {},
    winnerKeys: [],
    scoreDelta: {},
    voided: true,
    liar: {
      claim: 'I have never missed a flight.',
      honest: false,
      correctIds: ['p2', 'p7'],
      fooledIds: ['p1', 'p3', 'p4', 'p5', 'p6'],
    },
  },
  {
    roundIndex: 3,
    modeId: 'WHO_KNOWS_WHO',
    prompt: 'What is their biggest pet peeve?',
    targetId: 'p1',
    tally: {},
    winnerKeys: [],
    scoreDelta: { p1: 3, p3: 6 },
    targetAnswer: 'People chewing loudly.',
    guesses: [
      { playerId: 'p3', text: 'People chewing loudly.', correct: true },
      { playerId: 'p3', text: 'People chewing loudly.', correct: true },
      { playerId: 'p3', text: 'People chewing loudly.', correct: true },
      { playerId: 'p7', text: 'People chewing loudly.', correct: true },
    ],
  },
  {
    roundIndex: 4,
    modeId: 'WHO_SAID_IT',
    prompt: 'Who wrote this confession?',
    targetId: 'p4',
    tally: {},
    winnerKeys: [],
    scoreDelta: { p4: 5 },
  },
  {
    roundIndex: 5,
    modeId: 'TWO_TRUTHS',
    prompt: "Which statement is the lie in Tunde's set?",
    targetId: 'p5',
    tally: {},
    winnerKeys: [],
    scoreDelta: { p5: 4 },
  },
  {
    roundIndex: 6,
    modeId: 'MOST_LIKELY_TO',
    prompt: 'Who will become famous?',
    tally: { p6: 6, p5: 2 },
    winnerKeys: ['p6'],
    scoreDelta: {},
  },
  {
    roundIndex: 7,
    modeId: 'PREDICT_THE_GROUP',
    prompt: 'Who will get the most votes?',
    tally: { p6: 1, p5: 2 },
    winnerKeys: ['p5'],
    predictionHits: ['p5', 'p7'],
    scoreDelta: {},
  },
  {
    roundIndex: 8,
    modeId: 'PREDICT_THE_GROUP',
    prompt: 'Who will get the most votes this time?',
    tally: {},
    winnerKeys: [],
    predictionHits: ['p5'],
    scoreDelta: {},
  },
  {
    roundIndex: 9,
    modeId: 'THINK_ALIKE',
    prompt: 'What is the best party snack?',
    tally: {},
    winnerKeys: [],
    scoreDelta: { p2: 12, p1: 3, p7: 100 },
  },
];

const SUMMARY_NO_AWARDS_HISTORY: RoundResult[] = [
  {
    roundIndex: 0,
    modeId: 'LIE_DETECTOR',
    prompt: 'Who bluffed the table?',
    targetId: 'p1',
    tally: {},
    winnerKeys: [],
    scoreDelta: {},
    voided: true,
    liar: {
      claim: 'I have never missed a flight.',
      honest: false,
      correctIds: ['p2'],
      fooledIds: ['p3', 'p4'],
    },
  },
  {
    roundIndex: 1,
    modeId: 'WHO_SAID_IT',
    prompt: 'Who wrote this confession?',
    targetId: 'p2',
    tally: {},
    winnerKeys: [],
    scoreDelta: { p2: 0 },
  },
  {
    roundIndex: 2,
    modeId: 'PREDICT_THE_GROUP',
    prompt: 'Who will get the most votes?',
    tally: {},
    winnerKeys: [],
    predictionHits: [],
    scoreDelta: {},
  },
  {
    roundIndex: 3,
    modeId: 'THINK_ALIKE',
    prompt: 'What is the best party snack?',
    tally: {},
    winnerKeys: [],
    scoreDelta: { p1: 0, p2: 0 },
  },
];

const SUMMARY_TIE_HISTORY: RoundResult[] = [
  {
    roundIndex: 0,
    modeId: 'LIE_DETECTOR',
    prompt: 'Who bluffed the table?',
    targetId: 'p1',
    tally: {},
    winnerKeys: [],
    scoreDelta: { p1: 2 },
    liar: {
      claim: 'I have never missed a flight.',
      honest: false,
      correctIds: [],
      fooledIds: ['p3', 'p4'],
    },
  },
  {
    roundIndex: 1,
    modeId: 'LIE_DETECTOR',
    prompt: 'Who bluffed the table?',
    targetId: 'p2',
    tally: {},
    winnerKeys: [],
    scoreDelta: { p2: 2 },
    liar: {
      claim: 'I have never missed a flight.',
      honest: false,
      correctIds: [],
      fooledIds: ['p5', 'p6'],
    },
  },
  {
    roundIndex: 2,
    modeId: 'LIE_DETECTOR',
    prompt: 'Who bluffed the table?',
    targetId: 'p7',
    tally: {},
    winnerKeys: [],
    scoreDelta: { p7: 6 },
    liar: {
      claim: 'I have never missed a flight.',
      honest: false,
      correctIds: [],
      fooledIds: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'],
    },
  },
  {
    roundIndex: 3,
    modeId: 'LIE_DETECTOR',
    prompt: 'A voided round should not count.',
    targetId: 'p3',
    tally: {},
    winnerKeys: [],
    scoreDelta: { p3: 20 },
    voided: true,
    liar: {
      claim: 'I have never missed a flight.',
      honest: false,
      correctIds: ['p3'],
      fooledIds: ['p1', 'p2', 'p4', 'p5', 'p6', 'p7'],
    },
  },
];

interface ModeFixtureSpec {
  input: Step['input'];
  prompt: string;
  options?: string[];
  who?: Step['who'];
  targetPlayerId?: string;
  scoring: ScoringRule;
}

const MODE_FIXTURE_SPECS: Record<ModeId, ModeFixtureSpec> = {
  MOST_LIKELY_TO: {
    input: 'PICK_PLAYER',
    prompt: "Who's most likely to become famous?",
    who: 'ALL',
    scoring: 'MATCH_MAJORITY',
  },
  PREDICT_THE_GROUP: {
    input: 'PICK_PLAYER',
    prompt: 'Who will get the most votes?',
    who: 'ALL',
    scoring: 'PREDICT_MAJORITY',
  },
  WHO_KNOWS_WHO: {
    input: 'TEXT',
    prompt: WKW_QUESTION,
    who: 'TARGET',
    targetPlayerId: 'p1',
    scoring: 'MATCH_ONE',
  },
  HOT_TAKES: {
    input: 'SCALE',
    prompt: 'Showing up 90 minutes late to an Owambe is right on time.',
    who: 'ALL',
    scoring: 'MATCH_MAJORITY',
  },
  WOULD_YOU_RATHER: {
    input: 'PICK_OPTION',
    prompt: 'Which curse are you taking?',
    options: ['Every voice note plays at 2x volume', 'Your ex sees your live location'],
    who: 'ALL',
    scoring: 'MATCH_MAJORITY',
  },
  NEVER_HAVE_I_EVER: {
    input: 'PICK_OPTION',
    prompt: 'Never have I ever pretended to be asleep to avoid a call.',
    options: ['I have', "I haven't"],
    who: 'ALL',
    scoring: 'MATCH_MAJORITY',
  },
  RED_GREEN_FLAG: {
    input: 'PICK_OPTION',
    prompt: 'They still follow their ex. Red or green flag?',
    options: ['Red flag 🚩', 'Green flag 💚'],
    who: 'ALL',
    scoring: 'MATCH_MAJORITY',
  },
  RANK_IT: {
    input: 'RANK',
    prompt: 'Rank these party snacks from GOAT to last resort.',
    options: ['Party jollof', 'Puff-puff', 'Suya', 'Dodo'],
    who: 'ALL',
    scoring: 'MATCH_MAJORITY',
  },
  TWO_TRUTHS: {
    input: 'PICK_OPTION',
    prompt: "Ada's three statements. Which one is the lie?",
    options: TWO_TRUTHS_STATEMENTS,
    who: 'OTHERS',
    targetPlayerId: 'p1',
    scoring: 'CATCH_LIAR',
  },
  LIE_DETECTOR: {
    input: 'PICK_OPTION',
    prompt: 'Have you ever pretended to be asleep to avoid a call?',
    options: LIE_DETECTOR_HOT_SEAT_OPTIONS,
    who: 'TARGET',
    targetPlayerId: 'p1',
    scoring: 'CATCH_LIAR',
  },
  WHO_SAID_IT: {
    input: 'PICK_PLAYER',
    prompt: `🕵️ Who wrote this? “${WHO_SAID_IT_CONFESSION}”`,
    who: 'ALL',
    scoring: 'GUESS_AUTHOR',
  },
  THINK_ALIKE: {
    input: 'TEXT',
    prompt: "What's a tiny thing that instantly improves your day?",
    who: 'ALL',
    scoring: 'MATCH_MAJORITY',
  },
};

function modeFixtureSubmission(spec: ModeFixtureSpec): Submission {
  switch (spec.input) {
    case 'PICK_PLAYER':
      return { kind: 'PLAYER', playerId: 'p3' };
    case 'PICK_OPTION':
      return { kind: 'OPTION', index: 1 };
    case 'PICK_MANY':
      return { kind: 'MANY', indexes: [] };
    case 'SCALE':
      return { kind: 'SCALE', value: 4 };
    case 'TEXT':
      return { kind: 'TEXT', text: 'A sample answer for the fixture.' };
    case 'RANK':
      return { kind: 'RANK', order: [2, 0, 3, 1] };
  }
}

function modeFixtureReveal(modeId: ModeId, edge: boolean): RoomView {
  if (edge) {
    if (modeId === 'WHO_SAID_IT') return whoSaidItReveal('NO_VOTES');
    if (modeId === 'TWO_TRUTHS') return twoTruthsReveal('NO_VOTES');
    if (modeId === 'WHO_KNOWS_WHO') return whoKnowsWhoReveal('VOIDED');
    if (modeId === 'THINK_ALIKE') return revealFixture({
      roundIndex: 2,
      modeId,
      prompt: MODE_FIXTURE_SPECS[modeId].prompt,
      tally: {},
      winnerKeys: [],
      groups: [
        { answer: 'Fresh socks', playerIds: ['p1'] },
        { answer: 'A long voice note', playerIds: ['p2'] },
      ],
      scoreDelta: { p1: 0, p2: 0 },
    });
    if (modeId === 'RANK_IT') {
      return revealFixture(
        {
          roundIndex: 2,
          modeId,
          prompt: MODE_FIXTURE_SPECS[modeId].prompt,
          tally: {},
          winnerKeys: ['0', '2', '3', '1'],
          rankAverages: { '0': 1, '2': 2, '3': 3, '1': 4 },
          scoreDelta: { p2: 12 },
        },
        {
          steps: [{
            input: 'RANK',
            prompt: MODE_FIXTURE_SPECS[modeId].prompt,
            options: MODE_FIXTURE_SPECS[modeId].options,
            seconds: 30,
          }],
          submittedPlayerIds: ['p2'],
        }
      );
    }
    if (modeId === 'PREDICT_THE_GROUP') {
      return revealFixture({
        roundIndex: 2,
        modeId,
        prompt: MODE_FIXTURE_SPECS[modeId].prompt,
        tally: { p3: 4, p2: 2 },
        winnerKeys: ['p3'],
        predictionHits: [],
        scoreDelta: {},
      });
    }
    if (modeId === 'HOT_TAKES') {
      return revealFixture({
        roundIndex: 2,
        modeId,
        prompt: MODE_FIXTURE_SPECS[modeId].prompt,
        tally: {},
        winnerKeys: [],
        scale: { average: 0, distribution: [0, 0, 0, 0, 0] },
        scoreDelta: {},
      });
    }
    if (modeId === 'LIE_DETECTOR') {
      return revealFixture({
        roundIndex: 2,
        modeId,
        prompt: MODE_FIXTURE_SPECS[modeId].prompt,
        tally: {},
        winnerKeys: [],
        voided: true,
        targetId: 'p1',
        scoreDelta: {},
      });
    }
    return revealFixture({
      roundIndex: 2,
      modeId,
      prompt: MODE_FIXTURE_SPECS[modeId].prompt,
      tally: {},
      winnerKeys: [],
      scoreDelta: {},
    });
  }

  if (modeId === 'WHO_SAID_IT') return whoSaidItReveal('MIXED');
  if (modeId === 'TWO_TRUTHS') return twoTruthsReveal('MIXED');
  if (modeId === 'WHO_KNOWS_WHO') return whoKnowsWhoReveal('MIXED');
  if (modeId === 'LIE_DETECTOR') {
    return revealFixture({
      roundIndex: 2,
      modeId,
      prompt: MODE_FIXTURE_SPECS[modeId].prompt,
      tally: { '0': 1, '1': 4 },
      winnerKeys: ['1'],
      correctKey: '1',
      targetId: 'p1',
      liar: {
        claim: 'NO',
        honest: false,
        correctIds: ['p2', 'p3', 'p4'],
        fooledIds: ['p5'],
      },
      scoreDelta: { p1: 20, p2: 50, p3: 50, p4: 50, p5: 0 },
    });
  }

  const prompt = MODE_FIXTURE_SPECS[modeId].prompt;
  if (modeId === 'THINK_ALIKE') {
    return revealFixture({
      roundIndex: 2,
      modeId,
      prompt,
      tally: {},
      winnerKeys: [],
      groups: [{ answer: 'A perfect cup of tea', playerIds: ['p1', 'p2', 'p3'] }],
      scoreDelta: { p1: 2, p2: 3, p3: 3 },
    });
  }
  if (modeId === 'RANK_IT') {
    return revealFixture(
      {
        roundIndex: 2,
        modeId,
        prompt,
        tally: {},
        winnerKeys: ['0', '2', '3', '1'],
        rankAverages: { '0': 1.4, '2': 2.1, '3': 2.8, '1': 3.7 },
        scoreDelta: { p1: 4, p2: 8, p3: 6 },
      },
      {
        steps: [{
          input: 'RANK',
          prompt,
          options: MODE_FIXTURE_SPECS[modeId].options,
          seconds: 30,
        }],
        submittedPlayerIds: ['p1', 'p2', 'p3'],
      }
    );
  }
  if (modeId === 'PREDICT_THE_GROUP') {
    return revealFixture({
      roundIndex: 2,
      modeId,
      prompt,
      tally: { p3: 4, p2: 2 },
      winnerKeys: ['p3'],
      predictionHits: ['p1', 'p2'],
      scoreDelta: { p1: 2, p2: 2 },
    });
  }
  if (modeId === 'HOT_TAKES') {
    return revealFixture({
      roundIndex: 2,
      modeId,
      prompt,
      tally: { '3': 1, '4': 3, '5': 2 },
      winnerKeys: ['4'],
      scale: { average: 4, distribution: [0, 0, 1, 3, 2] },
      scoreDelta: { p1: 4, p2: 6, p3: 4 },
    });
  }
  return revealFixture({
    roundIndex: 2,
    modeId,
    prompt,
    tally: { '0': 3, '1': 2 },
    winnerKeys: ['0'],
    scoreDelta: { p1: 2, p2: 2, p3: 0 },
  });
}

function modeFixtureRoom(modeId: ModeId, stage: ModeFixtureStage): RoomView {
  if (stage === 'REVEAL') return modeFixtureReveal(modeId, false);
  if (stage === 'EDGE') return modeFixtureReveal(modeId, true);

  const spec = MODE_FIXTURE_SPECS[modeId];
  const isWatcher = stage === 'WATCHER';
  const isLocked = stage === 'LOCKED';
  const isTargetMode = modeId === 'WHO_KNOWS_WHO' || modeId === 'LIE_DETECTOR';
  const meId = isWatcher ? COLLECT_SPECTATOR.id : isTargetMode ? 'p1' : 'p2';
  const players = isWatcher ? [...MOCK_PLAYERS, COLLECT_SPECTATOR] : MOCK_PLAYERS;
  const mySubmission = isLocked ? modeFixtureSubmission(spec) : undefined;

  return {
    code: 'XK7P',
    meId,
    hostId: 'p1',
    phase: 'STEP_ACTIVE',
    config: { ...DEFAULT_CONFIG, modes: [modeId] },
    players,
    totalRounds: 10,
    phaseEndsAt: MOCK_REFERENCE_NOW + 20000,
    scores: { p1: 210, p2: 180, p3: 240, p4: 150, p5: 190, p6: 120, ...(isWatcher ? { p7: 0 } : {}) },
    round: {
      index: 2,
      modeId,
      prompt: spec.prompt,
      scoring: spec.scoring,
      steps: [{
        input: spec.input,
        prompt: spec.prompt,
        ...(spec.options ? { options: spec.options } : {}),
        ...(spec.who ? { who: spec.who } : {}),
        ...(spec.targetPlayerId ? { targetPlayerId: spec.targetPlayerId } : {}),
        seconds: 30,
      }],
      stepIndex: 0,
      ...(spec.targetPlayerId ? { targetId: spec.targetPlayerId } : {}),
      submittedPlayerIds: isLocked ? [meId] : ['p3'],
      ...(mySubmission ? { mySubmission } : {}),
    },
    history: [],
  };
}

const MODE_FIXTURE_IDS = Object.keys(MODE_FIXTURE_SPECS) as ModeId[];
const MODE_FIXTURE_ROOMS = Object.fromEntries(
  MODE_FIXTURE_IDS.flatMap((modeId) =>
    MODE_FIXTURE_STAGES.map((stage) => [
      `${modeId}_${stage}`,
      modeFixtureRoom(modeId, stage),
    ])
  )
) as Record<ModeFixtureRoute, RoomView>;

export const MOCK_ROOMS: Record<MockRoomKey, RoomView> = {
  ...MODE_FIXTURE_ROOMS,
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

  THINK_ALIKE_REVEAL_MATCHED: revealFixture({
    roundIndex: 3,
    modeId: 'THINK_ALIKE',
    prompt: "What's a tiny thing that instantly improves your day?",
    tally: {},
    winnerKeys: [],
    groups: [
      { answer: 'A perfect cup of tea', playerIds: ['p2', 'p3', 'p5'] },
      { answer: 'A message from a friend', playerIds: ['p1', 'p4'] },
      { answer: 'A quiet afternoon', playerIds: ['p6'] },
    ],
    scoreDelta: { p1: 2, p2: 3, p3: 3, p4: 2, p5: 3, p6: 0 },
  }),
  THINK_ALIKE_REVEAL_NO_MATCHES: revealFixture({
    roundIndex: 3,
    modeId: 'THINK_ALIKE',
    prompt: "What's a tiny thing that instantly improves your day?",
    tally: {},
    winnerKeys: [],
    groups: [
      { answer: 'Fresh socks', playerIds: ['p1'] },
      { answer: 'A long voice note', playerIds: ['p2'] },
      { answer: 'Extra pepper', playerIds: ['p3'] },
      { answer: 'The first rain', playerIds: ['p4'] },
    ],
    scoreDelta: { p1: 0, p2: 0, p3: 0, p4: 0 },
  }),
  RANK_IT_REVEAL: revealFixture(
    {
      roundIndex: 4,
      modeId: 'RANK_IT',
      prompt: 'Rank these party snacks from GOAT to last resort.',
      tally: {},
      winnerKeys: ['0', '2', '3', '1'],
      rankAverages: { '0': 1.4, '2': 2.1, '3': 2.8, '1': 3.7 },
      scoreDelta: { p1: 4, p2: 8, p3: 6, p4: 2, p5: 0, p6: 0 },
    },
    {
      steps: [
        {
          input: 'RANK',
          prompt: 'Rank these party snacks from GOAT to last resort.',
          options: ['Party jollof', 'Puff-puff', 'Suya', 'Dodo'],
          seconds: 30,
        },
      ],
      submittedPlayerIds: ['p1', 'p2', 'p3', 'p4'],
    }
  ),
  RANK_IT_REVEAL_ONE_ANSWER: revealFixture(
    {
      roundIndex: 4,
      modeId: 'RANK_IT',
      prompt: 'Rank these party snacks from GOAT to last resort.',
      tally: {},
      winnerKeys: ['2', '0', '1', '3'],
      rankAverages: { '2': 1, '0': 2, '1': 3, '3': 4 },
      scoreDelta: { p1: 0, p2: 12, p3: 0, p4: 0, p5: 0, p6: 0 },
    },
    {
      steps: [
        {
          input: 'RANK',
          prompt: 'Rank these party snacks from GOAT to last resort.',
          options: ['Party jollof', 'Puff-puff', 'Suya', 'Dodo'],
          seconds: 30,
        },
      ],
      submittedPlayerIds: ['p2'],
    }
  ),
  PREDICT_THE_GROUP_REVEAL_HITS: revealFixture({
    roundIndex: 2,
    modeId: 'PREDICT_THE_GROUP',
    prompt: 'Who will get the most votes?',
    tally: { p3: 4, p2: 2, p4: 1 },
    winnerKeys: ['p3'],
    predictionHits: ['p1', 'p2'],
    scoreDelta: { p1: 2, p2: 2, p3: 0, p4: 0, p5: 0, p6: 0 },
  }),
  PREDICT_THE_GROUP_REVEAL_NO_HITS: revealFixture({
    roundIndex: 2,
    modeId: 'PREDICT_THE_GROUP',
    prompt: 'Who will get the most votes?',
    tally: { p3: 4, p2: 2, p4: 1 },
    winnerKeys: ['p3'],
    predictionHits: [],
    scoreDelta: { p1: 0, p2: 0, p3: 0, p4: 0, p5: 0, p6: 0 },
  }),
  HOT_TAKES_REVEAL: revealFixture({
    roundIndex: 1,
    modeId: 'HOT_TAKES',
    prompt: 'Showing up 90 minutes late to an Owambe is right on time.',
    tally: { '1': 1, '2': 0, '3': 1, '4': 3, '5': 2 },
    winnerKeys: ['4'],
    scale: { average: 3.9, distribution: [1, 0, 1, 3, 2] },
    scoreDelta: { p1: 4, p2: 6, p3: 4, p4: 2, p5: 0, p6: 0 },
  }),
  MOST_LIKELY_TO_REVEAL_NO_ANSWERS: revealFixture({
    roundIndex: 2,
    modeId: 'MOST_LIKELY_TO',
    prompt: "Who's most likely to become famous?",
    tally: {},
    winnerKeys: [],
    scoreDelta: { p1: 0, p2: 0, p3: 0, p4: 0, p5: 0, p6: 0 },
  }),

  WHO_KNOWS_WHO_INTRO: whoKnowsWhoIntroFixture(),
  WHO_KNOWS_WHO_STEP0_TARGET: whoKnowsWhoStepFixture({ stepIndex: 0, meId: 'p1' }),
  WHO_KNOWS_WHO_STEP0_WATCHER: whoKnowsWhoStepFixture({ stepIndex: 0, meId: 'p2' }),
  WHO_KNOWS_WHO_STEP1_GUESSER: whoKnowsWhoStepFixture({
    stepIndex: 1,
    meId: 'p2',
    submittedPlayerIds: ['p3', 'p4'],
  }),
  WHO_KNOWS_WHO_STEP1_GUESSER_LOCKED: whoKnowsWhoStepFixture({
    stepIndex: 1,
    meId: 'p2',
    submittedPlayerIds: ['p2', 'p3', 'p4'],
    mySubmission: { kind: 'TEXT', text: 'They leave every light on.' },
  }),
  WHO_KNOWS_WHO_STEP1_TARGET: whoKnowsWhoStepFixture({
    stepIndex: 1,
    meId: 'p1',
    submittedPlayerIds: ['p2', 'p4'],
  }),
  WHO_KNOWS_WHO_STEP2_TARGET: whoKnowsWhoStepFixture({
    stepIndex: 2,
    meId: 'p1',
    submittedPlayerIds: ['p2', 'p3', 'p4'],
  }),
  WHO_KNOWS_WHO_STEP2_TARGET_SELECTED: whoKnowsWhoStepFixture({
    stepIndex: 2,
    meId: 'p1',
    submittedPlayerIds: ['p1', 'p2', 'p3', 'p4'],
    mySubmission: { kind: 'MANY', indexes: [0, 2] },
  }),
  WHO_KNOWS_WHO_STEP2_WATCHER: whoKnowsWhoStepFixture({
    stepIndex: 2,
    meId: 'p2',
    submittedPlayerIds: ['p1', 'p2', 'p3', 'p4'],
  }),
  WHO_KNOWS_WHO_STEP2_LONG_GUESSES: whoKnowsWhoStepFixture({
    stepIndex: 2,
    meId: 'p1',
    options: WKW_LONG_GUESSES,
    submittedPlayerIds: ['p2', 'p3', 'p4'],
  }),
  WHO_KNOWS_WHO_REVEAL_MIXED: whoKnowsWhoReveal('MIXED'),
  WHO_KNOWS_WHO_REVEAL_ALL_CORRECT: whoKnowsWhoReveal('ALL_CORRECT'),
  WHO_KNOWS_WHO_REVEAL_NONE_CORRECT: whoKnowsWhoReveal('NONE_CORRECT'),
  WHO_KNOWS_WHO_REVEAL_NO_GUESSES: whoKnowsWhoReveal('NO_GUESSES'),
  WHO_KNOWS_WHO_REVEAL_VOIDED: whoKnowsWhoReveal('VOIDED'),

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

  LOBBY_MIXED: {
    code: 'XK7P',
    meId: 'p1',
    hostId: 'p1',
    phase: 'LOBBY',
    config: { ...DEFAULT_CONFIG, contentLevel: 'MIXED' },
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

  SUMMARY_AWARDS: summaryFixture(SUMMARY_AWARD_HISTORY, [
    ...MOCK_PLAYERS,
    COLLECT_SPECTATOR,
  ]),
  SUMMARY_NO_AWARDS: summaryFixture(SUMMARY_NO_AWARDS_HISTORY),
  SUMMARY_AWARDS_TIE: summaryFixture(SUMMARY_TIE_HISTORY, [
    ...MOCK_PLAYERS,
    COLLECT_SPECTATOR,
  ]),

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
