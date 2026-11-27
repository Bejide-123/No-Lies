import { create } from 'zustand';
import type { RoomView } from '../types';

const SESSION_KEY = 'nolies:session';

interface Session {
  code: string;
  playerToken: string;
}

interface RoomState {
  connected: boolean;
  room: RoomView | null;
  session: Session | null;
  error: string | null;
  setConnected: (v: boolean) => void;
  setRoom: (room: RoomView | null) => void;
  setSession: (s: Session | null) => void;
  setError: (e: string | null) => void;
}

function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const useRoomStore = create<RoomState>((set) => ({
  connected: false,
  room: null,
  session: loadSession(),
  error: null,
  setConnected: (connected) => set({ connected }),
  setRoom: (room) => set({ room }),
  setSession: (session) => {
    try {
      if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else localStorage.removeItem(SESSION_KEY);
    } catch {}
    set({ session });
  },
  setError: (error) => set({ error }),
}));