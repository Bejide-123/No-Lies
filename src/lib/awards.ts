import type { Player, RoundResult } from '../types';

export interface SummaryAward {
  id:
    | 'MASTER_LIAR'
    | 'BEST_DETECTIVE'
    | 'MIND_READER'
    | 'POKER_FACE'
    | 'MOST_VOTED_FOR'
    | 'PROPHET'
    | 'HIVE_MIND';
  emoji: string;
  title: string;
  description: string;
  value: number;
  playerIds: string[];
}

interface AwardDefinition {
  id: SummaryAward['id'];
  emoji: string;
  title: string;
  describe: (value: number) => string;
}

const AWARD_DEFINITIONS: AwardDefinition[] = [
  {
    id: 'MASTER_LIAR',
    emoji: '🤥',
    title: 'Master Liar',
    describe: (value) => `Fooled ${value} ${value === 1 ? 'person' : 'people'}`,
  },
  {
    id: 'BEST_DETECTIVE',
    emoji: '🕵️',
    title: 'Best Detective',
    describe: (value) => `Caught ${value} ${value === 1 ? 'lie' : 'lies'}`,
  },
  {
    id: 'MIND_READER',
    emoji: '🧠',
    title: 'Mind Reader',
    describe: (value) => `${value} correct ${value === 1 ? 'guess' : 'guesses'}`,
  },
  {
    id: 'POKER_FACE',
    emoji: '😐',
    title: 'Poker Face',
    describe: (value) => `Fooled ${value} ${value === 1 ? 'person' : 'people'} as author`,
  },
  {
    id: 'MOST_VOTED_FOR',
    emoji: '👀',
    title: 'Most Voted For',
    describe: (value) => `Received ${value} ${value === 1 ? 'vote' : 'votes'}`,
  },
  {
    id: 'PROPHET',
    emoji: '🔮',
    title: 'Prophet',
    describe: (value) => `Predicted correctly ${value} ${value === 1 ? 'time' : 'times'}`,
  },
  {
    id: 'HIVE_MIND',
    emoji: '⚡',
    title: 'Hive Mind',
    describe: (value) => `Earned ${value} ${value === 1 ? 'point' : 'points'} in Think Alike`,
  },
];

export function computeSummaryAwards(
  history: readonly RoundResult[],
  scores: Readonly<Record<string, number>>,
  players: readonly Player[]
): SummaryAward[] {
  const eligiblePlayerIds = players
    .filter(
      (player) =>
        !player.isSpectator && Object.prototype.hasOwnProperty.call(scores, player.id)
    )
    .map((player) => player.id);
  const eligibleIds = new Set(eligiblePlayerIds);
  const totals = new Map<SummaryAward['id'], Map<string, number>>(
    AWARD_DEFINITIONS.map(({ id }) => [id, new Map<string, number>()])
  );

  const add = (awardId: SummaryAward['id'], playerId: string, value: number) => {
    if (!eligibleIds.has(playerId) || !Number.isFinite(value) || value <= 0) return;
    const awardTotals = totals.get(awardId);
    if (!awardTotals) return;
    awardTotals.set(playerId, (awardTotals.get(playerId) ?? 0) + value);
  };

  for (const result of history) {
    if (result.voided) continue;

    if (result.modeId === 'LIE_DETECTOR' && result.liar) {
      if (result.targetId) add('MASTER_LIAR', result.targetId, result.liar.fooledIds.length);
      for (const playerId of result.liar.correctIds) add('BEST_DETECTIVE', playerId, 1);
    }

    if (result.modeId === 'WHO_KNOWS_WHO') {
      for (const guess of result.guesses ?? []) {
        if (guess.correct) add('MIND_READER', guess.playerId, 1);
      }
    }

    if (
      (result.modeId === 'WHO_SAID_IT' || result.modeId === 'TWO_TRUTHS') &&
      result.targetId
    ) {
      add('POKER_FACE', result.targetId, result.scoreDelta[result.targetId] ?? 0);
    }

    if (result.modeId === 'MOST_LIKELY_TO' || result.modeId === 'PREDICT_THE_GROUP') {
      for (const [playerId, count] of Object.entries(result.tally)) {
        add('MOST_VOTED_FOR', playerId, count);
      }
    }

    if (result.modeId === 'PREDICT_THE_GROUP') {
      for (const playerId of result.predictionHits ?? []) add('PROPHET', playerId, 1);
    }

    if (result.modeId === 'THINK_ALIKE') {
      for (const [playerId, points] of Object.entries(result.scoreDelta)) {
        add('HIVE_MIND', playerId, points);
      }
    }
  }

  const awards: SummaryAward[] = [];
  const awardCounts = new Map<string, number>();

  for (const definition of AWARD_DEFINITIONS) {
    const awardTotals = totals.get(definition.id);
    if (!awardTotals) continue;

    const topValue = Math.max(0, ...awardTotals.values());
    if (topValue <= 0) continue;

    const playerIds = eligiblePlayerIds.filter(
      (playerId) =>
        awardTotals.get(playerId) === topValue && (awardCounts.get(playerId) ?? 0) < 2
    );
    if (playerIds.length === 0) continue;

    awards.push({
      ...definition,
      description: definition.describe(topValue),
      value: topValue,
      playerIds,
    });

    for (const playerId of playerIds) {
      awardCounts.set(playerId, (awardCounts.get(playerId) ?? 0) + 1);
    }
    if (awards.length === 4) break;
  }

  return awards;
}
