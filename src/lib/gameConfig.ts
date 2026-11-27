import type { ModeId } from '../types';

// Keep in sync with PLAYABLE_MODES on the server.
export const PLAYABLE_MODES: ModeId[] = [
  'MOST_LIKELY_TO',
  'HOT_TAKES',
  'WOULD_YOU_RATHER',
  'NEVER_HAVE_I_EVER',
  'RED_GREEN_FLAG',
];

// These must match the tags in the database.
export const PACKS = [
  { id: 'campus', label: 'Campus Life' },
  { id: 'naija', label: 'Naija Life' },
  { id: 'relationships', label: 'Relationships' },
  { id: 'friends', label: 'Friends' },
];
