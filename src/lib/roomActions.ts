import { socket } from './socket';
import { useRoomStore } from '../store/roomStore';
import { shareScreenshot } from './shareScreenshot';
import type { RoomActions } from '../types';

const store = () => useRoomStore.getState();
const INVITE_PAGE_URL = 'https://no-lies.vercel.app';

type Ack = { ok: boolean; error?: string; code?: string; playerToken?: string };

// Used by create + join: save the session so a refresh can rejoin.
function onEnterRoom(res: Ack) {
  if (!res.ok) return store().setError(res.error ?? 'Something went wrong.');
  store().setError(null);
  if (res.code && res.playerToken) {
    store().setSession({ code: res.code, playerToken: res.playerToken });
  }
}

// Used by everything else: just surface errors.
function send(event: string, payload?: unknown) {
  socket.emit(event, payload, (res: Ack) => {
    if (res && !res.ok) store().setError(res.error ?? 'Something went wrong.');
  });
}

export const roomActions: RoomActions = {
  onCreateRoom: (name, config) => socket.emit('room:create', { name, config }, onEnterRoom),
  onJoinRoom: (code, name) => socket.emit('room:join', { code, name }, onEnterRoom),
  onConfigure: (patch) => send('host:configure', patch),
  onStart: () => send('host:start'),
  onNext: () => send('host:next'),
  onSkip: () => send('host:skip'),
  onKick: (playerId) => send('host:kick', { playerId }),
  onReact: (emoji) => socket.emit('reaction:send', { emoji }),

  onLeave: () => {
    socket.emit('room:leave', undefined, () => {});
    store().setSession(null);
    store().setRoom(null);
  },

  onCopyCode: () => {
    const code = store().room?.code;
    if (code) navigator.clipboard?.writeText(code);
  },

  onShareWhatsApp: () => {
    void shareScreenshot({
      filename: 'no-lies-party.png',
      title: 'No Lies!',
    }).catch((error) => {
      store().setError(error instanceof Error ? error.message : 'Could not share screenshot.');
    });
  },

  onShareInviteWhatsApp: (code) => {
    const message = `Join my No Lies! game!\nRoom code: ${code}\nPlay here: ${INVITE_PAGE_URL}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
  },

  onSubmit: (value) => send('step:submit', value),
  onSubmitCollect: (input) => send('collect:submit', input),
  onReturnToLobby: () => send('room:return-to-lobby'),
};