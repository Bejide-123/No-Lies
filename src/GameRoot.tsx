import { useEffect, useState, type ReactNode } from 'react';
import { CreateRoomScreen } from './screens/CreateRoomScreen';
import { CollectPlaceholderScreen } from './screens/CollectPlaceholderScreen';
import { JoinRoomScreen } from './screens/JoinRoomScreen';
import { LandingScreen } from './screens/LandingScreen';
import { LobbyScreen } from './screens/LobbyScreen';
import { RevealScreen } from './screens/RevealScreen';
import { RoundIntroScreen } from './screens/RoundIntroScreen';
import { ScoreboardScreen } from './screens/ScoreboardScreen';
import { ShareCardScreen } from './screens/ShareCardScreen';
import { VotingScreen } from './screens/VotingScreen';
import { roomActions } from './lib/roomActions';
import { useRoomStore } from './store/roomStore';

type PreRoomScreen = 'LANDING' | 'CREATE_ROOM' | 'JOIN_ROOM';

function WaitingForRoomUpdate({ message }: { message: string }) {
  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-sky-bg px-5 text-center text-ink">
      <p className="rounded-2xl border-[3px] border-ink bg-surface px-6 py-5 font-display text-lg font-extrabold shadow-[4px_4px_0_#1F1F1F]">
        {message}
      </p>
    </main>
  );
}

export default function GameRoot() {
  const [preRoomScreen, setPreRoomScreen] = useState<PreRoomScreen>('LANDING');
  const [showShareCard, setShowShareCard] = useState(false);
  const room = useRoomStore((state) => state.room);
  const error = useRoomStore((state) => state.error);
  const connected = useRoomStore((state) => state.connected);

  useEffect(() => {
    if (room?.phase !== 'SUMMARY') setShowShareCard(false);
  }, [room?.phase]);

  if (!room) {
    let screen: ReactNode;
    switch (preRoomScreen) {
      case 'CREATE_ROOM':
        screen = (
          <CreateRoomScreen
            actions={roomActions}
            onBack={() => setPreRoomScreen('LANDING')}
          />
        );
        break;
      case 'JOIN_ROOM':
        screen = (
          <JoinRoomScreen
            actions={roomActions}
            onBack={() => setPreRoomScreen('LANDING')}
          />
        );
        break;
      default:
        screen = (
          <LandingScreen
            onHostClick={() => setPreRoomScreen('CREATE_ROOM')}
            onJoinClick={() => setPreRoomScreen('JOIN_ROOM')}
            onReact={roomActions.onReact}
          />
        );
    }

    return (
      <>
        {screen}
        <ConnectionStatus connected={connected} error={error} />
      </>
    );
  }

  const props = { room, actions: roomActions };
  let screen: ReactNode;

  switch (room.phase) {
    case 'LOBBY':
      screen = <LobbyScreen {...props} />;
      break;
    case 'COLLECT':
      screen = <CollectPlaceholderScreen {...props} />;
      break;
    case 'ROUND_INTRO':
      screen = room.round ? (
        <RoundIntroScreen {...props} />
      ) : (
        <WaitingForRoomUpdate message="The round is starting. Waiting for game details…" />
      );
      break;
    case 'STEP_ACTIVE':
      screen = <VotingScreen {...props} />;
      break;
    case 'REVEAL':
      screen = room.lastResult ? (
        <RevealScreen {...props} />
      ) : (
        <WaitingForRoomUpdate message="Waiting for the round results…" />
      );
      break;
    case 'SUMMARY':
      screen = showShareCard ? (
        <ShareCardScreen
          {...props}
          onBackToScoreboard={() => setShowShareCard(false)}
        />
      ) : (
        <ScoreboardScreen
          {...props}
          onOpenShareCard={() => setShowShareCard(true)}
        />
      );
      break;
  }

  return (
    <>
      {screen}
      <ConnectionStatus connected={connected} error={error} />
    </>
  );
}

function ConnectionStatus({
  connected,
  error,
}: {
  connected: boolean;
  error: string | null;
}) {
  return (
    <>
      {!connected && (
        <div
          role="status"
          className="fixed bottom-4 left-4 z-40 rounded-full border-2 border-ink bg-surface px-4 py-2 text-xs font-bold text-ink shadow-[3px_3px_0_#1F1F1F]"
        >
          Connecting to the game server…
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="fixed bottom-4 left-4 z-50 max-w-[calc(100vw-2rem)] rounded-2xl border-2 border-ink bg-tomato-bg px-4 py-3 text-sm font-bold text-white shadow-[3px_3px_0_#1F1F1F]"
        >
          {error}
        </div>
      )}
    </>
  );
}
