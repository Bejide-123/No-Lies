import { useEffect, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { CreateRoomScreen } from './screens/CreateRoomScreen';
import { CollectScreen } from './screens/CollectScreen';
import { JoinRoomScreen } from './screens/JoinRoomScreen';
import { LandingScreen } from './screens/LandingScreen';
import { LobbyScreen } from './screens/LobbyScreen';
import { RevealScreen } from './screens/RevealScreen';
import { RoundIntroScreen } from './screens/RoundIntroScreen';
import { ScoreboardScreen } from './screens/ScoreboardScreen';
import { ShareCardScreen } from './screens/ShareCardScreen';
import { VotingScreen } from './screens/VotingScreen';
import { roomActions } from './lib/roomActions';
import { usePhaseHeadingFocus } from './lib/usePhaseHeadingFocus';
import { useRoomStore } from './store/roomStore';
import type { Phase } from './types';

type PreRoomScreen = 'LANDING' | 'CREATE_ROOM' | 'JOIN_ROOM';

const PHASE_ANNOUNCEMENTS: Record<Phase, string> = {
  LOBBY: 'Lobby',
  COLLECT: 'Collect your answers',
  ROUND_INTRO: 'Round introduction',
  STEP_ACTIVE: 'Question in progress',
  REVEAL: 'Round results',
  SUMMARY: 'Final scores',
};

function PhaseAnnouncement({ phase }: { phase: Phase }) {
  return (
    <span className="sr-only" aria-live="polite" aria-atomic="true">
      {PHASE_ANNOUNCEMENTS[phase]}
    </span>
  );
}

function WaitingForRoomUpdate({ message }: { message: string }) {
  const headingRef = usePhaseHeadingFocus();
  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-sky-bg px-5 text-center text-ink">
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="max-w-full break-words rounded-2xl border-[3px] border-ink bg-surface px-6 py-5 font-display text-lg font-extrabold shadow-[4px_4px_0_#1F1F1F] focus:outline-none"
      >
        {message}
      </h1>
    </main>
  );
}

export default function GameRoot() {
  const [preRoomScreen, setPreRoomScreen] = useState<PreRoomScreen>('LANDING');
  const [showShareCard, setShowShareCard] = useState(false);
  const room = useRoomStore((state) => state.room);
  const error = useRoomStore((state) => state.error);
  const connected = useRoomStore((state) => state.connected);
  const setError = useRoomStore((state) => state.setError);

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
        <ConnectionStatus connected={connected} error={error} onDismiss={() => setError(null)} />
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
      screen = <CollectScreen {...props} />;
      break;
    case 'ROUND_INTRO':
      screen = room.round ? (
        <RoundIntroScreen {...props} />
      ) : (
        <WaitingForRoomUpdate
          key={room.phase}
          message="The round is starting. Waiting for game details…"
        />
      );
      break;
    case 'STEP_ACTIVE':
      screen = <VotingScreen {...props} />;
      break;
    case 'REVEAL':
      screen = room.lastResult ? (
        <RevealScreen {...props} />
      ) : (
        <WaitingForRoomUpdate
          key={room.phase}
          message="Waiting for the round results…"
        />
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
      <PhaseAnnouncement phase={room.phase} />
      {screen}
      {room.phase !== 'LOBBY' && room.phase !== 'COLLECT' &&
        room.players.find((player) => player.id === room.meId)?.isSpectator && (
          <div
            role="status"
            aria-live="polite"
            className={`pointer-events-none fixed inset-x-4 z-30 mx-auto w-fit max-w-[calc(100vw-2rem)] rounded-full border-2 border-ink bg-surface px-4 py-2 text-center text-xs font-extrabold text-ink shadow-[3px_3px_0_#1F1F1F] ${
              connected
                ? 'top-[calc(env(safe-area-inset-top)+5rem)]'
                : 'top-[calc(env(safe-area-inset-top)+8rem)]'
            }`}
          >
            You&apos;re watching this game.
          </div>
        )}
      <ConnectionStatus
        connected={connected}
        inGame={room.phase !== 'LOBBY'}
        error={error}
        onDismiss={() => setError(null)}
      />
    </>
  );
}

function ConnectionStatus({
  connected,
  inGame,
  error,
  onDismiss,
}: {
  connected: boolean;
  inGame?: boolean;
  error: string | null;
  onDismiss: () => void;
}) {
  return (
    <>
      {!connected && inGame && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed left-1/2 top-[calc(env(safe-area-inset-top)+5rem)] z-40 -translate-x-1/2 rounded-full border-2 border-ink bg-surface px-4 py-2 text-xs font-bold text-ink shadow-[3px_3px_0_#1F1F1F]"
        >
          Reconnecting…
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="fixed left-4 right-4 top-[calc(env(safe-area-inset-top)+1rem)] z-50 mx-auto flex max-w-xl items-start justify-between gap-3 rounded-2xl border-2 border-ink bg-tomato-bg px-4 py-3 text-sm font-bold text-ink shadow-[3px_3px_0_#1F1F1F]"
        >
          <p className="min-w-0 break-words py-3">{error}</p>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss error"
            className="flex min-h-[52px] min-w-[52px] shrink-0 items-center justify-center rounded-full border-2 border-ink/70 text-ink focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ink"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}
