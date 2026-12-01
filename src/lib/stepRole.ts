import type { Player, RoomView, Step } from '../types';

export interface StepRole {
  step: Step;
  me: Player;
  canAnswer: boolean;
  isTarget: boolean;
  target?: Player;
  locked: boolean;
  progress: { done: number; total: number };
}

export function stepRole(room: RoomView): StepRole {
  const round = room.round;
  if (!round) throw new Error('Cannot determine step role without an active round.');

  const step = round.steps[round.stepIndex];
  if (!step) throw new Error('Cannot determine step role without an active step.');

  const me = room.players.find((player) => player.id === room.meId);
  if (!me) throw new Error('Cannot determine step role because the current player is missing.');

  const target = step.targetPlayerId
    ? room.players.find((player) => player.id === step.targetPlayerId)
    : undefined;
  const isTarget = me.id === step.targetPlayerId;
  const isEligible =
    step.who === 'TARGET'
      ? isTarget
      : step.who === 'OTHERS'
        ? !isTarget
        : true;
  const eligiblePlayers = room.players.filter((player) => {
    if (!player.connected || player.isSpectator) return false;
    if (step.who === 'TARGET') return player.id === step.targetPlayerId;
    if (step.who === 'OTHERS') return player.id !== step.targetPlayerId;
    return true;
  });
  const done = eligiblePlayers.filter((player) =>
    round.submittedPlayerIds.includes(player.id)
  ).length;

  return {
    step,
    me,
    canAnswer: !me.isSpectator && isEligible,
    isTarget,
    target,
    locked: Boolean(round.mySubmission),
    progress: { done, total: eligiblePlayers.length },
  };
}
