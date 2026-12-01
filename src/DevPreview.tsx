import { useMemo, useState } from 'react';
import { MOCK_ROOMS } from './data/mockRooms';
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
        case 'SUMMARY':
        case 'SHARE_CARD':
          return MOCK_ROOMS.SUMMARY;
        default:
          return MOCK_ROOMS.LOBBY;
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
      route === 'LIE_DETECTOR_WATCHER' ||
      route === 'LIE_DETECTOR_VOTER'
    ) {
      fixedPlayerId = 'p2';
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
      return <VotingScreen room={room} actions={actions} />;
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
      return <RevealScreen room={room} actions={actions} />;
    case 'SUMMARY':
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
  }
}
