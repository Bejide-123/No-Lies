import { socket } from './socket';
import { useRoomStore } from '../store/roomStore';

let started = false;

export function initSocket() {
  if (started) return; // React StrictMode runs effects twice in dev
  started = true;

  const store = useRoomStore.getState;

  socket.on('connect', () => {
    store().setConnected(true);
    // On every (re)connect, try to get our seat back if we had one.
    const session = store().session;
    if (session) {
      socket.emit('room:rejoin', session, (res: { ok: boolean }) => {
        if (!res.ok) {
          store().setSession(null);
          store().setRoom(null);
          store().setError('Your session expired. Join the room again.');
        }
      });
    }
  });

  socket.on('disconnect', () => store().setConnected(false));
  socket.on('room:state', (view) => store().setRoom(view));
  socket.on('room:kicked', () => {
    store().setSession(null);
    store().setRoom(null);
    store().setError('You were removed from the room.');
  });

  socket.connect();
}