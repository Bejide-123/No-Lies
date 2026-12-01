import { useMemo, useState } from 'react';
import { MOCK_ROOMS } from './data/mockRooms';
import { MODE_FIXTURE_STAGES, type ModeFixtureRoute } from './data/mockFixtureRoutes';
import { CollectScreen } from './screens/CollectScreen';
import { CreateRoomScreen } from './screens/CreateRoomScreen';
import { JoinRoomScreen } from './screens/JoinRoomScreen';
import { LandingScreen } from './screens/LandingScreen';
import { LobbyScreen } from './screens/LobbyScreen';
import { RevealScreen } from './screens/RevealScreen';
import { RoundIntroScreen } from './screens/RoundIntroScreen';
import { ScoreboardScreen } from './screens/ScoreboardScreen';
import { ShareCardScreen } from './screens/ShareCardScreen';
import { VotingScreen } from './screens/VotingScreen';
import type { CollectInput, RoomActions, RoomView, Submission } from './types';
import type { PreviewRoute } from './components/DevSwitcher';

function isModeFixtureRoute(route: PreviewRoute): route is ModeFixtureRoute {
  return MODE_FIXTURE_STAGES.some((stage) => route.endsWith(`_${stage}`));
}

interface DevPreviewProps {
  route: PreviewRoute;
  viewAsHost: boolean;
  onRouteChange: (route: PreviewRoute) => void;
}

export function DevPreview({
  route,
  viewAsHost,
  onRouteChange,
}: DevPreviewProps) {
  const [localSubmissions, setLocalSubmissions] = useState<
    Partial<Record<PreviewRoute, Submission>>
  >({});
  const [localCollects, setLocalCollects] = useState<
    Partial<Record<PreviewRoute, CollectInput>>
  >({});

  const room = useMemo<RoomView>(() => {
    const base = (() => {
      switch (route) {
        case 'LOBBY':
          return MOCK_ROOMS.LOBBY;
        case 'LOBBY_MIXED':
          return MOCK_ROOMS.LOBBY_MIXED;
        case 'LOBBY_UNDER_MIN':
          return MOCK_ROOMS.LOBBY_UNDER_MIN;
        case 'WHO_SAID_IT_VOTER':
          return MOCK_ROOMS.WHO_SAID_IT_VOTER;
        case 'WHO_SAID_IT_INTRO':
          return MOCK_ROOMS.WHO_SAID_IT_INTRO;
        case 'WHO_SAID_IT_VOTER_LOCKED':
          return MOCK_ROOMS.WHO_SAID_IT_VOTER_LOCKED;
        case 'WHO_SAID_IT_AUTHOR':
          return MOCK_ROOMS.WHO_SAID_IT_AUTHOR;
        case 'WHO_SAID_IT_SPECTATOR':
          return MOCK_ROOMS.WHO_SAID_IT_SPECTATOR;
        case 'WHO_SAID_IT_LONG_CONFESSION':
          return MOCK_ROOMS.WHO_SAID_IT_LONG_CONFESSION;
        case 'WHO_SAID_IT_REVEAL_MIXED':
          return MOCK_ROOMS.WHO_SAID_IT_REVEAL_MIXED;
        case 'WHO_SAID_IT_REVEAL_NONE_FOOLED':
          return MOCK_ROOMS.WHO_SAID_IT_REVEAL_NONE_FOOLED;
        case 'WHO_SAID_IT_REVEAL_EVERYONE_FOOLED':
          return MOCK_ROOMS.WHO_SAID_IT_REVEAL_EVERYONE_FOOLED;
        case 'WHO_SAID_IT_REVEAL_NO_VOTES':
          return MOCK_ROOMS.WHO_SAID_IT_REVEAL_NO_VOTES;
        case 'TWO_TRUTHS_VOTER':
          return MOCK_ROOMS.TWO_TRUTHS_VOTER;
        case 'TWO_TRUTHS_INTRO':
          return MOCK_ROOMS.TWO_TRUTHS_INTRO;
        case 'TWO_TRUTHS_VOTER_LOCKED':
          return MOCK_ROOMS.TWO_TRUTHS_VOTER_LOCKED;
        case 'TWO_TRUTHS_AUTHOR':
          return MOCK_ROOMS.TWO_TRUTHS_AUTHOR;
        case 'TWO_TRUTHS_SPECTATOR':
          return MOCK_ROOMS.TWO_TRUTHS_SPECTATOR;
        case 'TWO_TRUTHS_LONG_STATEMENTS':
          return MOCK_ROOMS.TWO_TRUTHS_LONG_STATEMENTS;
        case 'TWO_TRUTHS_REVEAL_MIXED':
          return MOCK_ROOMS.TWO_TRUTHS_REVEAL_MIXED;
        case 'TWO_TRUTHS_REVEAL_NONE_FOOLED':
          return MOCK_ROOMS.TWO_TRUTHS_REVEAL_NONE_FOOLED;
        case 'TWO_TRUTHS_REVEAL_EVERYONE_FOOLED':
          return MOCK_ROOMS.TWO_TRUTHS_REVEAL_EVERYONE_FOOLED;
        case 'TWO_TRUTHS_REVEAL_NO_VOTES':
          return MOCK_ROOMS.TWO_TRUTHS_REVEAL_NO_VOTES;
        case 'THINK_ALIKE_REVEAL_MATCHED':
          return MOCK_ROOMS.THINK_ALIKE_REVEAL_MATCHED;
        case 'THINK_ALIKE_REVEAL_NO_MATCHES':
          return MOCK_ROOMS.THINK_ALIKE_REVEAL_NO_MATCHES;
        case 'RANK_IT_REVEAL':
          return MOCK_ROOMS.RANK_IT_REVEAL;
        case 'RANK_IT_REVEAL_ONE_ANSWER':
          return MOCK_ROOMS.RANK_IT_REVEAL_ONE_ANSWER;
        case 'PREDICT_THE_GROUP_REVEAL_HITS':
          return MOCK_ROOMS.PREDICT_THE_GROUP_REVEAL_HITS;
        case 'PREDICT_THE_GROUP_REVEAL_NO_HITS':
          return MOCK_ROOMS.PREDICT_THE_GROUP_REVEAL_NO_HITS;
        case 'HOT_TAKES_REVEAL':
          return MOCK_ROOMS.HOT_TAKES_REVEAL;
        case 'MOST_LIKELY_TO_REVEAL_NO_ANSWERS':
          return MOCK_ROOMS.MOST_LIKELY_TO_REVEAL_NO_ANSWERS;
        case 'WHO_KNOWS_WHO_INTRO':
          return MOCK_ROOMS.WHO_KNOWS_WHO_INTRO;
        case 'WHO_KNOWS_WHO_STEP0_TARGET':
          return MOCK_ROOMS.WHO_KNOWS_WHO_STEP0_TARGET;
        case 'WHO_KNOWS_WHO_STEP0_WATCHER':
          return MOCK_ROOMS.WHO_KNOWS_WHO_STEP0_WATCHER;
        case 'WHO_KNOWS_WHO_STEP1_GUESSER':
          return MOCK_ROOMS.WHO_KNOWS_WHO_STEP1_GUESSER;
        case 'WHO_KNOWS_WHO_STEP1_GUESSER_LOCKED':
          return MOCK_ROOMS.WHO_KNOWS_WHO_STEP1_GUESSER_LOCKED;
        case 'WHO_KNOWS_WHO_STEP1_TARGET':
          return MOCK_ROOMS.WHO_KNOWS_WHO_STEP1_TARGET;
        case 'WHO_KNOWS_WHO_STEP2_TARGET':
          return MOCK_ROOMS.WHO_KNOWS_WHO_STEP2_TARGET;
        case 'WHO_KNOWS_WHO_STEP2_TARGET_SELECTED':
          return MOCK_ROOMS.WHO_KNOWS_WHO_STEP2_TARGET_SELECTED;
        case 'WHO_KNOWS_WHO_STEP2_WATCHER':
          return MOCK_ROOMS.WHO_KNOWS_WHO_STEP2_WATCHER;
        case 'WHO_KNOWS_WHO_STEP2_LONG_GUESSES':
          return MOCK_ROOMS.WHO_KNOWS_WHO_STEP2_LONG_GUESSES;
        case 'WHO_KNOWS_WHO_REVEAL_MIXED':
          return MOCK_ROOMS.WHO_KNOWS_WHO_REVEAL_MIXED;
        case 'WHO_KNOWS_WHO_REVEAL_ALL_CORRECT':
          return MOCK_ROOMS.WHO_KNOWS_WHO_REVEAL_ALL_CORRECT;
        case 'WHO_KNOWS_WHO_REVEAL_NONE_CORRECT':
          return MOCK_ROOMS.WHO_KNOWS_WHO_REVEAL_NONE_CORRECT;
        case 'WHO_KNOWS_WHO_REVEAL_NO_GUESSES':
          return MOCK_ROOMS.WHO_KNOWS_WHO_REVEAL_NO_GUESSES;
        case 'WHO_KNOWS_WHO_REVEAL_VOIDED':
          return MOCK_ROOMS.WHO_KNOWS_WHO_REVEAL_VOIDED;
        case 'COLLECT_WHO_SAID_IT':
          return MOCK_ROOMS.COLLECT_WHO_SAID_IT;
        case 'COLLECT_WHO_SAID_IT_SUBMITTED':
          return MOCK_ROOMS.COLLECT_WHO_SAID_IT_SUBMITTED;
        case 'COLLECT_TWO_TRUTHS':
          return MOCK_ROOMS.COLLECT_TWO_TRUTHS;
        case 'COLLECT_TWO_TRUTHS_SUBMITTED':
          return MOCK_ROOMS.COLLECT_TWO_TRUTHS_SUBMITTED;
        case 'COLLECT_BOTH':
          return MOCK_ROOMS.COLLECT_BOTH;
        case 'COLLECT_BOTH_PARTIAL':
          return MOCK_ROOMS.COLLECT_BOTH_PARTIAL;
        case 'COLLECT_HOST_CONFIRM':
          return MOCK_ROOMS.COLLECT_HOST_CONFIRM;
        case 'COLLECT_SPECTATOR':
          return MOCK_ROOMS.COLLECT_SPECTATOR;
        case 'COLLECT_DISCONNECTED':
          return MOCK_ROOMS.COLLECT_DISCONNECTED;
        case 'COLLECT_LONG_TEXT':
          return MOCK_ROOMS.COLLECT_LONG_TEXT;
        case 'ROUND_INTRO':
          return MOCK_ROOMS.ROUND_INTRO;
        case 'STEP_PICK_PLAYER':
          return MOCK_ROOMS.STEP_PICK_PLAYER;
        case 'STEP_PICK_OPTION':
          return MOCK_ROOMS.STEP_PICK_OPTION;
        case 'STEP_SCALE':
          return MOCK_ROOMS.STEP_SCALE;
        case 'STEP_TEXT':
          return MOCK_ROOMS.STEP_TEXT;
        case 'STEP_RANK':
          return MOCK_ROOMS.STEP_RANK;
        case 'LIE_DETECTOR_TARGET':
          return MOCK_ROOMS.LIE_DETECTOR_TARGET;
        case 'LIE_DETECTOR_WATCHER':
          return MOCK_ROOMS.LIE_DETECTOR_WATCHER;
        case 'LIE_DETECTOR_VOTER':
          return MOCK_ROOMS.LIE_DETECTOR_VOTER;
        case 'LIE_DETECTOR_HOT_SEAT':
          return MOCK_ROOMS.LIE_DETECTOR_HOT_SEAT;
        case 'LIE_DETECTOR_REVEAL_TRUTH':
          return MOCK_ROOMS.LIE_DETECTOR_REVEAL_TRUTH;
        case 'LIE_DETECTOR_REVEAL_LIE':
          return MOCK_ROOMS.LIE_DETECTOR_REVEAL_LIE;
        case 'LIE_DETECTOR_REVEAL_VOIDED':
          return MOCK_ROOMS.LIE_DETECTOR_REVEAL_VOIDED;
        case 'REVEAL':
          return MOCK_ROOMS.REVEAL;
        case 'SUMMARY_AWARDS':
          return MOCK_ROOMS.SUMMARY_AWARDS;
        case 'SUMMARY_NO_AWARDS':
          return MOCK_ROOMS.SUMMARY_NO_AWARDS;
        case 'SUMMARY_AWARDS_TIE':
          return MOCK_ROOMS.SUMMARY_AWARDS_TIE;
        case 'SUMMARY':
        case 'SHARE_CARD':
          return MOCK_ROOMS.SUMMARY;
        default:
          return isModeFixtureRoute(route) ? MOCK_ROOMS[route] : MOCK_ROOMS.LOBBY;
      }
    })();

    let fixedPlayerId: string | undefined;
    if (
      route === 'COLLECT_SPECTATOR' ||
      route === 'WHO_SAID_IT_SPECTATOR' ||
      route === 'TWO_TRUTHS_SPECTATOR'
    ) {
      fixedPlayerId = 'p7';
    } else if (route === 'WHO_SAID_IT_AUTHOR') {
      fixedPlayerId = 'p3';
    } else if (
      route === 'TWO_TRUTHS_AUTHOR' ||
      route === 'WHO_SAID_IT_REVEAL_MIXED' ||
      route === 'TWO_TRUTHS_REVEAL_MIXED' ||
      route === 'WHO_KNOWS_WHO_STEP0_TARGET' ||
      route === 'WHO_KNOWS_WHO_STEP1_TARGET' ||
      route === 'WHO_KNOWS_WHO_STEP2_TARGET' ||
      route === 'WHO_KNOWS_WHO_STEP2_TARGET_SELECTED' ||
      route === 'WHO_KNOWS_WHO_STEP2_LONG_GUESSES' ||
      route === 'WHO_KNOWS_WHO_REVEAL_ALL_CORRECT' ||
      route === 'LIE_DETECTOR_TARGET' ||
      route === 'LIE_DETECTOR_HOT_SEAT'
    ) {
      fixedPlayerId = 'p1';
    } else if (
      route === 'WHO_SAID_IT_VOTER' ||
      route === 'WHO_SAID_IT_INTRO' ||
      route === 'WHO_SAID_IT_VOTER_LOCKED' ||
      route === 'WHO_SAID_IT_LONG_CONFESSION' ||
      route === 'TWO_TRUTHS_VOTER' ||
      route === 'TWO_TRUTHS_INTRO' ||
      route === 'TWO_TRUTHS_VOTER_LOCKED' ||
      route === 'TWO_TRUTHS_LONG_STATEMENTS' ||
      route === 'WHO_KNOWS_WHO_INTRO' ||
      route === 'WHO_KNOWS_WHO_STEP0_WATCHER' ||
      route === 'WHO_KNOWS_WHO_STEP1_GUESSER' ||
      route === 'WHO_KNOWS_WHO_STEP1_GUESSER_LOCKED' ||
      route === 'WHO_KNOWS_WHO_STEP2_WATCHER' ||
      route === 'WHO_KNOWS_WHO_REVEAL_MIXED' ||
      route === 'WHO_KNOWS_WHO_REVEAL_NONE_CORRECT' ||
      route === 'WHO_KNOWS_WHO_REVEAL_NO_GUESSES' ||
      route === 'WHO_KNOWS_WHO_REVEAL_VOIDED' ||
      route === 'LIE_DETECTOR_WATCHER' ||
      route === 'LIE_DETECTOR_VOTER'
    ) {
      fixedPlayerId = 'p2';
    } else if (isModeFixtureRoute(route)) {
      fixedPlayerId = base.meId;
    }
    const meId =
      fixedPlayerId ??
      (viewAsHost ? base.hostId : (base.players[1]?.id ?? base.hostId));
    const overrideSubmission = localSubmissions[route];
    const overrideCollect = localCollects[route];
    const collect = base.collect && overrideCollect
      ? { ...base.collect, mine: { ...base.collect.mine, ...overrideCollect } }
      : base.collect;

    if (base.round && overrideSubmission) {
      const submittedPlayerIds = base.round.submittedPlayerIds.includes(meId)
        ? base.round.submittedPlayerIds
        : [...base.round.submittedPlayerIds, meId];
      return {
        ...base,
        meId,
        collect,
        round: {
          ...base.round,
          mySubmission: overrideSubmission,
          submittedPlayerIds,
        },
      };
    }

    return { ...base, meId, collect };
  }, [route, viewAsHost, localSubmissions, localCollects]);

  const actions: RoomActions = {
    onCreateRoom: () => onRouteChange('LOBBY'),
    onJoinRoom: () => onRouteChange('LOBBY'),
    onConfigure: () => {},
    onStart: () => onRouteChange('ROUND_INTRO'),
    onSubmit: (value) => {
      setLocalSubmissions((previous) => ({ ...previous, [route]: value }));
    },
    onSubmitCollect: (input) => {
      setLocalCollects((previous) => ({
        ...previous,
        [route]: { ...(previous[route] ?? {}), ...input },
      }));
    },
    onNext: () => {
      if (route === 'ROUND_INTRO') onRouteChange('STEP_PICK_PLAYER');
      else if (route.startsWith('COLLECT_')) onRouteChange('ROUND_INTRO');
      else if (route === 'WHO_SAID_IT_INTRO') onRouteChange('WHO_SAID_IT_VOTER');
      else if (route === 'TWO_TRUTHS_INTRO') onRouteChange('TWO_TRUTHS_VOTER');
      else if (route === 'WHO_KNOWS_WHO_INTRO') onRouteChange('WHO_KNOWS_WHO_STEP0_TARGET');
      else if (
        route === 'WHO_KNOWS_WHO_STEP0_TARGET' ||
        route === 'WHO_KNOWS_WHO_STEP0_WATCHER'
      ) onRouteChange('WHO_KNOWS_WHO_STEP1_GUESSER');
      else if (
        route === 'WHO_KNOWS_WHO_STEP1_GUESSER' ||
        route === 'WHO_KNOWS_WHO_STEP1_GUESSER_LOCKED' ||
        route === 'WHO_KNOWS_WHO_STEP1_TARGET'
      ) onRouteChange('WHO_KNOWS_WHO_STEP2_TARGET');
      else if (
        route === 'WHO_KNOWS_WHO_STEP2_TARGET' ||
        route === 'WHO_KNOWS_WHO_STEP2_TARGET_SELECTED' ||
        route === 'WHO_KNOWS_WHO_STEP2_WATCHER' ||
        route === 'WHO_KNOWS_WHO_STEP2_LONG_GUESSES'
      ) onRouteChange('WHO_KNOWS_WHO_REVEAL_MIXED');
      else if (
        route === 'WHO_SAID_IT_VOTER' ||
        route === 'WHO_SAID_IT_VOTER_LOCKED' ||
        route === 'WHO_SAID_IT_AUTHOR' ||
        route === 'WHO_SAID_IT_SPECTATOR' ||
        route === 'WHO_SAID_IT_LONG_CONFESSION'
      ) {
        onRouteChange('WHO_SAID_IT_REVEAL_MIXED');
      } else if (
        route === 'TWO_TRUTHS_VOTER' ||
        route === 'TWO_TRUTHS_VOTER_LOCKED' ||
        route === 'TWO_TRUTHS_AUTHOR' ||
        route === 'TWO_TRUTHS_SPECTATOR' ||
        route === 'TWO_TRUTHS_LONG_STATEMENTS'
      ) {
        onRouteChange('TWO_TRUTHS_REVEAL_MIXED');
      } else if (route.startsWith('WHO_SAID_IT_REVEAL_') || route.startsWith('TWO_TRUTHS_REVEAL_')) {
        onRouteChange('SUMMARY');
      } else if (route.startsWith('WHO_KNOWS_WHO_REVEAL_')) {
        onRouteChange('SUMMARY');
      } else if (
        route.startsWith('THINK_ALIKE_REVEAL_') ||
        route.startsWith('RANK_IT_REVEAL') ||
        route.startsWith('PREDICT_THE_GROUP_REVEAL_') ||
        route.startsWith('HOT_TAKES_REVEAL') ||
        route.startsWith('MOST_LIKELY_TO_REVEAL_')
      ) {
        onRouteChange('SUMMARY');
      } else if (route === 'LIE_DETECTOR_TARGET' || route === 'LIE_DETECTOR_WATCHER') {
        onRouteChange('LIE_DETECTOR_REVEAL_TRUTH');
      } else if (route === 'LIE_DETECTOR_VOTER' || route === 'LIE_DETECTOR_HOT_SEAT') {
        onRouteChange('LIE_DETECTOR_REVEAL_LIE');
      } else if (
        route === 'STEP_PICK_PLAYER' ||
        route === 'STEP_PICK_OPTION' ||
        route === 'STEP_SCALE' ||
        route === 'STEP_TEXT' ||
        route === 'STEP_RANK'
      ) onRouteChange('REVEAL');
      else if (route === 'REVEAL') onRouteChange('SUMMARY');
    },
    onSkip: () => {},
    onKick: () => {},
    onReact: () => {},
    onCopyCode: () => {},
    onShareWhatsApp: () => {},
    onShareInviteWhatsApp: () => {},
    onReturnToLobby: () => {
      setLocalSubmissions({});
      setLocalCollects({});
      onRouteChange('LOBBY');
    },
    onLeave: () => onRouteChange('LANDING'),
  };

  switch (route) {
    case 'LANDING':
      return (
        <LandingScreen
          onHostClick={() => onRouteChange('CREATE_ROOM')}
          onJoinClick={() => onRouteChange('JOIN_ROOM')}
          onReact={actions.onReact}
        />
      );
    case 'CREATE_ROOM':
      return (
        <CreateRoomScreen
          actions={actions}
          onBack={() => onRouteChange('LANDING')}
        />
      );
    case 'JOIN_ROOM':
      return (
        <JoinRoomScreen
          actions={actions}
          onBack={() => onRouteChange('LANDING')}
        />
      );
    case 'LOBBY':
    case 'LOBBY_MIXED':
    case 'LOBBY_UNDER_MIN':
      return <LobbyScreen room={room} actions={actions} />;
    case 'WHO_SAID_IT_VOTER':
    case 'WHO_SAID_IT_VOTER_LOCKED':
    case 'WHO_SAID_IT_AUTHOR':
    case 'WHO_SAID_IT_SPECTATOR':
    case 'WHO_SAID_IT_LONG_CONFESSION':
    case 'TWO_TRUTHS_VOTER':
    case 'TWO_TRUTHS_VOTER_LOCKED':
    case 'TWO_TRUTHS_AUTHOR':
    case 'TWO_TRUTHS_SPECTATOR':
    case 'TWO_TRUTHS_LONG_STATEMENTS':
    case 'WHO_KNOWS_WHO_STEP0_TARGET':
    case 'WHO_KNOWS_WHO_STEP0_WATCHER':
    case 'WHO_KNOWS_WHO_STEP1_GUESSER':
    case 'WHO_KNOWS_WHO_STEP1_GUESSER_LOCKED':
    case 'WHO_KNOWS_WHO_STEP1_TARGET':
    case 'WHO_KNOWS_WHO_STEP2_TARGET':
    case 'WHO_KNOWS_WHO_STEP2_TARGET_SELECTED':
    case 'WHO_KNOWS_WHO_STEP2_WATCHER':
    case 'WHO_KNOWS_WHO_STEP2_LONG_GUESSES':
      return <VotingScreen key={route} room={room} actions={actions} />;
    case 'COLLECT_WHO_SAID_IT':
    case 'COLLECT_WHO_SAID_IT_SUBMITTED':
    case 'COLLECT_TWO_TRUTHS':
    case 'COLLECT_TWO_TRUTHS_SUBMITTED':
    case 'COLLECT_BOTH':
    case 'COLLECT_BOTH_PARTIAL':
    case 'COLLECT_HOST_CONFIRM':
    case 'COLLECT_SPECTATOR':
    case 'COLLECT_DISCONNECTED':
    case 'COLLECT_LONG_TEXT':
      return <CollectScreen room={room} actions={actions} />;
    case 'ROUND_INTRO':
    case 'WHO_SAID_IT_INTRO':
    case 'TWO_TRUTHS_INTRO':
    case 'WHO_KNOWS_WHO_INTRO':
      return <RoundIntroScreen room={room} actions={actions} />;
    case 'STEP_PICK_PLAYER':
    case 'STEP_PICK_OPTION':
    case 'STEP_SCALE':
    case 'STEP_TEXT':
    case 'STEP_RANK':
    case 'LIE_DETECTOR_TARGET':
    case 'LIE_DETECTOR_WATCHER':
    case 'LIE_DETECTOR_VOTER':
    case 'LIE_DETECTOR_HOT_SEAT':
      return <VotingScreen room={room} actions={actions} />;
    case 'REVEAL':
    case 'LIE_DETECTOR_REVEAL_TRUTH':
    case 'LIE_DETECTOR_REVEAL_LIE':
    case 'LIE_DETECTOR_REVEAL_VOIDED':
    case 'WHO_SAID_IT_REVEAL_MIXED':
    case 'WHO_SAID_IT_REVEAL_NONE_FOOLED':
    case 'WHO_SAID_IT_REVEAL_EVERYONE_FOOLED':
    case 'WHO_SAID_IT_REVEAL_NO_VOTES':
    case 'TWO_TRUTHS_REVEAL_MIXED':
    case 'TWO_TRUTHS_REVEAL_NONE_FOOLED':
    case 'TWO_TRUTHS_REVEAL_EVERYONE_FOOLED':
    case 'TWO_TRUTHS_REVEAL_NO_VOTES':
    case 'THINK_ALIKE_REVEAL_MATCHED':
    case 'THINK_ALIKE_REVEAL_NO_MATCHES':
    case 'RANK_IT_REVEAL':
    case 'RANK_IT_REVEAL_ONE_ANSWER':
    case 'PREDICT_THE_GROUP_REVEAL_HITS':
    case 'PREDICT_THE_GROUP_REVEAL_NO_HITS':
    case 'HOT_TAKES_REVEAL':
    case 'MOST_LIKELY_TO_REVEAL_NO_ANSWERS':
    case 'WHO_KNOWS_WHO_REVEAL_MIXED':
    case 'WHO_KNOWS_WHO_REVEAL_ALL_CORRECT':
    case 'WHO_KNOWS_WHO_REVEAL_NONE_CORRECT':
    case 'WHO_KNOWS_WHO_REVEAL_NO_GUESSES':
    case 'WHO_KNOWS_WHO_REVEAL_VOIDED':
      return <RevealScreen key={route} room={room} actions={actions} />;
    case 'SUMMARY':
    case 'SUMMARY_AWARDS':
    case 'SUMMARY_NO_AWARDS':
    case 'SUMMARY_AWARDS_TIE':
      return (
        <ScoreboardScreen
          room={room}
          actions={actions}
          onOpenShareCard={() => onRouteChange('SHARE_CARD')}
        />
      );
    case 'SHARE_CARD':
      return (
        <ShareCardScreen
          room={room}
          actions={actions}
          onBackToScoreboard={() => onRouteChange('SUMMARY')}
        />
      );
    default:
      if (isModeFixtureRoute(route)) {
        const isSpectator = room.players.find((player) => player.id === room.meId)?.isSpectator;
        return (
          <>
            {isSpectator && room.phase !== 'REVEAL' && (
              <div
                role="status"
                aria-live="polite"
                className="pointer-events-none fixed inset-x-4 top-[calc(env(safe-area-inset-top)+5rem)] z-30 mx-auto w-fit max-w-[calc(100vw-2rem)] rounded-full border-2 border-ink bg-surface px-4 py-2 text-center text-xs font-extrabold text-ink shadow-[3px_3px_0_#1F1F1F]"
              >
                You&apos;re watching this game.
              </div>
            )}
            {room.phase === 'REVEAL' ? (
              <RevealScreen key={route} room={room} actions={actions} />
            ) : (
              <VotingScreen key={route} room={room} actions={actions} />
            )}
          </>
        );
      }
      return null;
  }
}
