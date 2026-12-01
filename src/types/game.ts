export type Role = 'CIVILIAN' | 'SPY' | 'MR_WHITE';

export type GamePhase =
  | 'HOME'
  | 'LOBBY'
  | 'PASS_DEVICE'
  | 'REVEAL_CARD'
  | 'VOTING'
  | 'VOTE_RESULT'
  | 'LAST_STAND'
  | 'GAME_OVER';

export type VoteOutcome = 'TIE' | 'ELIMINATED_HIDDEN' | 'MR_WHITE_REVEALED';

export type WinningFaction = 'CIVILIANS' | 'SPIES' | 'MR_WHITE';

export interface KeywordPair {
  civilianWord: string;
  spyWord: string;
}

export interface Player {
  id: string;
  name: string;
  avatarId: number;
  role?: Role;
  isAlive: boolean;
  score: number;
  lastRoundDelta: number;
}

export interface GameSettings {
  spyCount: number;
  hasMrWhite: boolean;
  topic: string;
  isCustomTopic: boolean;
  customTopic: string;
  timerEnabled: boolean;
  timerDuration: number; // seconds: 60 to 180
  soundEnabled: boolean;
}

export const PRESET_TOPICS = [
  'Ẩm thực',
  'Địa danh',
  'Đồ vật',
  'Nghề nghiệp',
  'Động vật',
] as const;

export type PresetTopic = (typeof PRESET_TOPICS)[number];

