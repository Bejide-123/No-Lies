import { useMemo, useState } from 'react';
import { MOCK_ROOMS } from './data/mockRooms';
import { CreateRoomScreen } from './screens/CreateRoomScreen';
import { JoinRoomScreen } from './screens/JoinRoomScreen';
import { LandingScreen } from './screens/LandingScreen';
import { LobbyScreen } from './screens/LobbyScreen';
import { RevealScreen } from './screens/RevealScreen';
import { RoundIntroScreen } from './screens/RoundIntroScreen';
import { ScoreboardScreen } from './screens/ScoreboardScreen';
import { ShareCardScreen } from './screens/ShareCardScreen';
import { VotingScreen } from './screens/VotingScreen';
import type { RoomActions, RoomView, Submission } from './types';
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

  const room = useMemo<RoomView>(() => {
    const base = (() => {
      switch (route) {
        case 'LOBBY':
          return MOCK_ROOMS.LOBBY;
        case 'LOBBY_UNDER_MIN':
          return MOCK_ROOMS.LOBBY_UNDER_MIN;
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
        case 'REVEAL':
          return MOCK_ROOMS.REVEAL;
        case 'SUMMARY':
        case 'SHARE_CARD':
          return MOCK_ROOMS.SUMMARY;
        default:
          return MOCK_ROOMS.LOBBY;
      }
    })();

    const meId = viewAsHost
      ? base.hostId
      : (base.players[1]?.id ?? base.hostId);
    const overrideSubmission = localSubmissions[route];

    if (base.round && overrideSubmission) {
      const submittedPlayerIds = base.round.submittedPlayerIds.includes(meId)
        ? base.round.submittedPlayerIds
        : [...base.round.submittedPlayerIds, meId];
      return {
        ...base,
        meId,
        round: {
          ...base.round,
          mySubmission: overrideSubmission,
          submittedPlayerIds,
        },
      };
    }

    return { ...base, meId };
  }, [route, viewAsHost, localSubmissions]);

  const actions: RoomActions = {
    onCreateRoom: () => onRouteChange('LOBBY'),
    onJoinRoom: () => onRouteChange('LOBBY'),
    onConfigure: () => {},
    onStart: () => onRouteChange('ROUND_INTRO'),
    onSubmit: (value) => {
      setLocalSubmissions((previous) => ({ ...previous, [route]: value }));
    },
    onNext: () => {
      if (route === 'ROUND_INTRO') onRouteChange('STEP_PICK_PLAYER');
      else if (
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
    onRematch: () => {
      setLocalSubmissions({});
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
    case 'ROUND_INTRO':
      return <RoundIntroScreen room={room} actions={actions} />;
    case 'STEP_PICK_PLAYER':
    case 'STEP_PICK_OPTION':
    case 'STEP_SCALE':
    case 'STEP_TEXT':
    case 'STEP_RANK':
      return <VotingScreen room={room} actions={actions} />;
    case 'REVEAL':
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
