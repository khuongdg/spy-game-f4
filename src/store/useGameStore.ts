import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import fallbackData from '@/data/fallbackKeywords.json';
import {
  GamePhase,
  GameSettings,
  KeywordPair,
  Player,
  Role,
  VoteOutcome,
  WinningFaction,
} from '@/types/game';

interface GameState {
  phase: GamePhase;
  players: Player[];
  settings: GameSettings;
  currentKeywordPair: KeywordPair | null;
  keywordQueue: KeywordPair[];
  cachedTopic: string | null;
  usedWords: string[];
  currentRevealIndex: number;
  hasViewedCurrentCard: boolean;
  lastVotedPlayerId: string | null;
  voteOutcome: VoteOutcome | null;
  winningFaction: WinningFaction | null;
  isLoadingKeywords: boolean;
  roundNumber: number;
  votingRound: number;

  // Navigation & Settings
  setPhase: (phase: GamePhase) => void;
  updateSettings: (partial: Partial<GameSettings>) => void;
  toggleSound: () => void;
  clearUsedWordsHistory: () => void;

  // Players
  addPlayer: (name: string, avatarId: number) => void;
  removePlayer: (id: string) => void;

  // Game Flow
  canStartGame: () => boolean;
  startGame: () => Promise<void>;
  nextRound: () => Promise<void>;
  markCardViewed: () => void;
  confirmCardViewed: () => void;
  submitVote: (playerId: string) => void;
  submitTieVote: () => void;
  continueAfterVoteResult: () => void;
  submitLastStandGuess: (guess: string) => void;
  quitToHome: () => void;
}

const DEFAULT_PLAYERS: Player[] = [];

const DEFAULT_SETTINGS: GameSettings = {
  spyCount: 1,
  hasMrWhite: false,
  topic: 'Ẩm thực',
  isCustomTopic: true,
  customTopic: '',
  timerEnabled: true,
  timerDuration: 90,
  soundEnabled: true,
};

const USED_WORDS_STORAGE_KEY = 'spyfall-used-words-history';

function loadPersistedUsedWords(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(USED_WORDS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((w): w is string => typeof w === 'string')
      : [];
  } catch {
    return [];
  }
}

function savePersistedUsedWords(words: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      USED_WORDS_STORAGE_KEY,
      JSON.stringify(words.slice(-200))
    );
  } catch {
    // Ignore storage quota errors
  }
}

function normalizeWord(word: string): string {
  return word.trim().toLowerCase().replace(/\s+/g, ' ');
}

function getActiveTopic(settings: GameSettings): string {
  if (settings.isCustomTopic) {
    return 'Ngẫu nhiên';
  }
  return settings.topic;
}

function getLocalFallbackPair(topic: string, usedWords: string[]): KeywordPair {
  const usedSet = new Set(usedWords.map(normalizeWord));
  const typedData = fallbackData as Record<string, KeywordPair[]>;
  const pool = typedData[topic] ?? Object.values(typedData).flat();
  const unused = pool.filter(
    (p) =>
      !usedSet.has(normalizeWord(p.civilianWord)) &&
      !usedSet.has(normalizeWord(p.spyWord))
  );
  const candidates = unused.length > 0 ? unused : pool;
  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  if (Math.random() < 0.5) {
    return { civilianWord: chosen.spyWord, spyWord: chosen.civilianWord };
  }
  return chosen;
}

function assignRolesToPlayers(
  players: Player[],
  spyCount: number,
  hasMrWhite: boolean
): Player[] {
  const mrWhiteCount = hasMrWhite && players.length >= 5 ? 1 : 0;
  const civilianCount = Math.max(0, players.length - spyCount - mrWhiteCount);

  const roles: Role[] = [
    ...Array<Role>(spyCount).fill('SPY'),
    ...Array<Role>(mrWhiteCount).fill('MR_WHITE'),
    ...Array<Role>(civilianCount).fill('CIVILIAN'),
  ];

  // Fisher-Yates shuffle roles
  for (let i = roles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [roles[i], roles[j]] = [roles[j], roles[i]];
  }

  // Shuffle player turn order for the round
  const shuffledPlayers = [...players].sort(() => Math.random() - 0.5);
  const assigned = shuffledPlayers.map((p, idx) => ({
    ...p,
    role: roles[idx],
    isAlive: true,
    lastRoundDelta: 0,
  }));

  // Ensure MR_WHITE is NEVER first in the description / turn order
  if (assigned.length > 1 && assigned[0].role === 'MR_WHITE') {
    const nonWhiteIndices = assigned
      .map((p, idx) => (p.role !== 'MR_WHITE' ? idx : -1))
      .filter((idx) => idx !== -1);
    if (nonWhiteIndices.length > 0) {
      const swapIdx =
        nonWhiteIndices[Math.floor(Math.random() * nonWhiteIndices.length)];
      [assigned[0], assigned[swapIdx]] = [assigned[swapIdx], assigned[0]];
    }
  }

  return assigned;
}

function evaluateWinAndScore(
  players: Player[]
): {
  finished: boolean;
  winningFaction: WinningFaction | null;
  updatedPlayers: Player[];
} {
  const alivePlayers = players.filter((p) => p.isAlive);
  const aliveEvil = alivePlayers.filter(
    (p) => p.role === 'SPY' || p.role === 'MR_WHITE'
  );

  // All Spies & Mr. White eliminated -> Civilians win
  if (aliveEvil.length === 0) {
    const updatedPlayers = players.map((p) => {
      const delta = p.role === 'CIVILIAN' ? 100 : 0;
      return {
        ...p,
        lastRoundDelta: delta,
        score: p.score + delta,
      };
    });
    return {
      finished: true,
      winningFaction: 'CIVILIANS',
      updatedPlayers,
    };
  }

  // Only 2 players left alive and at least 1 Spy/Mr. White remains -> Spies / Mr. White win
  if (alivePlayers.length <= 2 && aliveEvil.length >= 1) {
    const hasAliveSpy = aliveEvil.some((p) => p.role === 'SPY');
    const updatedPlayers = players.map((p) => {
      const isWinningSpy = hasAliveSpy && p.role === 'SPY';
      const isWinningMrWhite = p.isAlive && p.role === 'MR_WHITE';
      const delta = isWinningSpy || isWinningMrWhite ? 150 : 0;
      return {
        ...p,
        lastRoundDelta: delta,
        score: p.score + delta,
      };
    });
    return {
      finished: true,
      winningFaction: hasAliveSpy ? 'SPIES' : 'MR_WHITE',
      updatedPlayers,
    };
  }

  return {
    finished: false,
    winningFaction: null,
    updatedPlayers: players,
  };
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      phase: 'HOME',
      players: DEFAULT_PLAYERS,
      settings: DEFAULT_SETTINGS,
      currentKeywordPair: null,
      keywordQueue: [],
      cachedTopic: null,
      usedWords: [],
      currentRevealIndex: 0,
      hasViewedCurrentCard: false,
      lastVotedPlayerId: null,
      voteOutcome: null,
      winningFaction: null,
      isLoadingKeywords: false,
      roundNumber: 1,
      votingRound: 1,

      setPhase: (phase) => set({ phase }),

      updateSettings: (partial) =>
        set((state) => {
          const nextSettings = { ...state.settings, ...partial };
          const total = state.players.length;

          if (total < 5) {
            nextSettings.hasMrWhite = false;
          }

          const mrWhiteCount = nextSettings.hasMrWhite ? 1 : 0;
          const maxSpies = Math.max(
            1,
            Math.floor((total - 1) / 2) - mrWhiteCount
          );
          if (nextSettings.spyCount < 1) nextSettings.spyCount = 1;
          if (total >= 4 && nextSettings.spyCount > maxSpies) {
            nextSettings.spyCount = Math.max(1, maxSpies);
          }

          return { settings: nextSettings };
        }),

      toggleSound: () =>
        set((state) => ({
          settings: {
            ...state.settings,
            soundEnabled: !state.settings.soundEnabled,
          },
        })),

      clearUsedWordsHistory: () => {
        if (typeof window !== 'undefined') {
          window.localStorage.removeItem(USED_WORDS_STORAGE_KEY);
        }
        set({ usedWords: [], keywordQueue: [] });
      },

      addPlayer: (name, avatarId) =>
        set((state) => {
          const trimmed = name.trim();
          if (!trimmed) return state;
          const newPlayer: Player = {
            id: `p-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: trimmed,
            avatarId,
            isAlive: true,
            score: 0,
            lastRoundDelta: 0,
          };
          return { players: [...state.players, newPlayer] };
        }),

      removePlayer: (id) =>
        set((state) => {
          const remaining = state.players.filter((p) => p.id !== id);
          const nextSettings = { ...state.settings };
          if (remaining.length < 5) {
            nextSettings.hasMrWhite = false;
          }
          const mrWhiteCount = nextSettings.hasMrWhite ? 1 : 0;
          const maxSpies = Math.max(
            1,
            Math.floor((remaining.length - 1) / 2) - mrWhiteCount
          );
          if (nextSettings.spyCount > maxSpies) {
            nextSettings.spyCount = Math.max(1, maxSpies);
          }
          return { players: remaining, settings: nextSettings };
        }),

      canStartGame: () => {
        const { players, settings } = get();
        const total = players.length;
        if (total < 4) return false;
        const mrWhiteCount = settings.hasMrWhite && total >= 5 ? 1 : 0;
        const evilCount = settings.spyCount + mrWhiteCount;
        const civilianCount = total - evilCount;
        return evilCount < civilianCount && settings.spyCount >= 1;
      },

      startGame: async () => {
        const state = get();
        if (!state.canStartGame()) return;

        const activeTopic = getActiveTopic(state.settings);
        const mergedUsedWords = Array.from(
          new Set([...loadPersistedUsedWords(), ...state.usedWords])
        );
        const usedSet = new Set(mergedUsedWords.map(normalizeWord));
        set({ isLoadingKeywords: true });

        let chosenPair: KeywordPair | null = null;
        let nextQueue = state.keywordQueue.filter(
          (p) =>
            !usedSet.has(normalizeWord(p.civilianWord)) &&
            !usedSet.has(normalizeWord(p.spyWord))
        );

        // Use cached batch if topic matches
        if (state.cachedTopic === activeTopic && nextQueue.length > 0) {
          chosenPair = nextQueue[0];
          nextQueue = nextQueue.slice(1);
        } else {
          try {
            const res = await fetch('/api/generate-keywords', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                topic: activeTopic,
                usedWords: mergedUsedWords,
              }),
            });
            if (res.ok) {
              const data = (await res.json()) as {
                pairs: KeywordPair[];
                source?: 'gemini' | 'openrouter' | 'openai' | 'fallback';
              };
              if (Array.isArray(data.pairs) && data.pairs.length > 0) {
                const freshPairs = data.pairs.filter(
                  (p) =>
                    !usedSet.has(normalizeWord(p.civilianWord)) &&
                    !usedSet.has(normalizeWord(p.spyWord))
                );
                const pool = freshPairs.length > 0 ? freshPairs : data.pairs;
                chosenPair = pool[0];
                nextQueue =
                  data.source && data.source !== 'fallback'
                    ? pool.slice(1)
                    : [];
              }
            }
          } catch {
            // Fallback below
          }
        }

        if (!chosenPair) {
          chosenPair = getLocalFallbackPair(activeTopic, mergedUsedWords);
        }

        const assignedPlayers = assignRolesToPlayers(
          state.players,
          state.settings.spyCount,
          state.settings.hasMrWhite
        );

        const nextUsedWords = [
          ...mergedUsedWords,
          chosenPair.civilianWord,
          chosenPair.spyWord,
        ].slice(-200);
        savePersistedUsedWords(nextUsedWords);

        set({
          players: assignedPlayers,
          currentKeywordPair: chosenPair,
          keywordQueue: nextQueue,
          cachedTopic: activeTopic,
          usedWords: nextUsedWords,
          currentRevealIndex: 0,
          hasViewedCurrentCard: false,
          lastVotedPlayerId: null,
          voteOutcome: null,
          winningFaction: null,
          isLoadingKeywords: false,
          votingRound: 1,
          phase: 'PASS_DEVICE',
        });
      },

      nextRound: async () => {
        set((state) => ({ roundNumber: state.roundNumber + 1 }));
        await get().startGame();
      },

      markCardViewed: () => set({ hasViewedCurrentCard: true }),

      confirmCardViewed: () =>
        set((state) => {
          const nextIdx = state.currentRevealIndex + 1;
          if (nextIdx < state.players.length) {
            return {
              currentRevealIndex: nextIdx,
              hasViewedCurrentCard: false,
              phase: 'PASS_DEVICE',
            };
          }
          return {
            phase: 'VOTING',
            votingRound: 1,
          };
        }),

      submitVote: (playerId) =>
        set((state) => {
          const target = state.players.find((p) => p.id === playerId);
          if (!target || !target.isAlive) return state;

          if (target.role === 'MR_WHITE') {
            return {
              lastVotedPlayerId: playerId,
              voteOutcome: 'MR_WHITE_REVEALED',
              phase: 'VOTE_RESULT',
            };
          }

          const updatedPlayers = state.players.map((p) =>
            p.id === playerId ? { ...p, isAlive: false } : p
          );

          return {
            players: updatedPlayers,
            lastVotedPlayerId: playerId,
            voteOutcome: 'ELIMINATED_HIDDEN',
            phase: 'VOTE_RESULT',
          };
        }),

      submitTieVote: () =>
        set({
          lastVotedPlayerId: null,
          voteOutcome: 'TIE',
          phase: 'VOTE_RESULT',
        }),

      continueAfterVoteResult: () =>
        set((state) => {
          if (state.voteOutcome === 'TIE') {
            return {
              phase: 'VOTING',
              votingRound: state.votingRound + 1,
            };
          }

          if (state.voteOutcome === 'MR_WHITE_REVEALED') {
            return {
              phase: 'LAST_STAND',
            };
          }

          const result = evaluateWinAndScore(state.players);
          if (result.finished) {
            return {
              players: result.updatedPlayers,
              winningFaction: result.winningFaction,
              phase: 'GAME_OVER',
            };
          }

          return {
            phase: 'VOTING',
            votingRound: state.votingRound + 1,
          };
        }),

      submitLastStandGuess: (guess) =>
        set((state) => {
          const civilianWord = state.currentKeywordPair?.civilianWord ?? '';
          const isCorrect =
            normalizeWord(guess) !== '' &&
            normalizeWord(guess) === normalizeWord(civilianWord);

          if (isCorrect) {
            const updatedPlayers = state.players.map((p) => {
              const delta = p.id === state.lastVotedPlayerId ? 200 : 0;
              return {
                ...p,
                lastRoundDelta: delta,
                score: p.score + delta,
              };
            });
            return {
              players: updatedPlayers,
              winningFaction: 'MR_WHITE',
              phase: 'GAME_OVER',
            };
          }

          // Wrong guess or timeout -> eliminate Mr. White officially
          const playersAfterElim = state.players.map((p) =>
            p.id === state.lastVotedPlayerId ? { ...p, isAlive: false } : p
          );

          const result = evaluateWinAndScore(playersAfterElim);
          if (result.finished) {
            return {
              players: result.updatedPlayers,
              winningFaction: result.winningFaction,
              phase: 'GAME_OVER',
            };
          }

          return {
            players: playersAfterElim,
            phase: 'VOTING',
            votingRound: state.votingRound + 1,
          };
        }),

      quitToHome: () => {
        if (typeof window !== 'undefined') {
          window.sessionStorage.removeItem('spyfall-pass-and-play-storage');
        }
        set((state) => ({
          phase: 'HOME',
          players: DEFAULT_PLAYERS.map((p) => ({ ...p })),
          settings: {
            ...DEFAULT_SETTINGS,
            soundEnabled: state.settings.soundEnabled,
          },
          currentKeywordPair: null,
          keywordQueue: [],
          cachedTopic: null,
          usedWords: loadPersistedUsedWords(),
          currentRevealIndex: 0,
          hasViewedCurrentCard: false,
          lastVotedPlayerId: null,
          voteOutcome: null,
          winningFaction: null,
          isLoadingKeywords: false,
          roundNumber: 1,
          votingRound: 1,
        }));
      },
    }),
    {
      name: 'spyfall-pass-and-play-storage',
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);

