import type { ModeId } from '../types';

export const MODE_FIXTURE_STAGES = [
  'WATCHER',
  'ANSWERER',
  'LOCKED',
  'REVEAL',
  'EDGE',
] as const;

export type ModeFixtureStage = (typeof MODE_FIXTURE_STAGES)[number];
export type ModeFixtureRoute = `${ModeId}_${ModeFixtureStage}`;
