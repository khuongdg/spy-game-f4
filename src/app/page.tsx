'use client';

import React, { useEffect, useSyncExternalStore } from 'react';
import { useGameStore } from '@/store/useGameStore';
import { HomeScreen } from '@/components/screens/HomeScreen';
import { LobbyScreen } from '@/components/screens/LobbyScreen';
import { PassDeviceScreen } from '@/components/screens/PassDeviceScreen';
import { RevealCardScreen } from '@/components/screens/RevealCardScreen';
import { VotingScreen } from '@/components/screens/VotingScreen';
import { VoteResultScreen } from '@/components/screens/VoteResultScreen';
import { LastStandScreen } from '@/components/screens/LastStandScreen';
import { GameOverScreen } from '@/components/screens/GameOverScreen';
import { SkyBackground } from '@/components/ui/SkyBackground';

const emptySubscribe = () => () => {};

export default function SpyfallPage() {
  const phase = useGameStore((s) => s.phase);
  const votingRound = useGameStore((s) => s.votingRound);
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  // When reloading the page while on HOME, reset all persisted game data
  useEffect(() => {
    if (useGameStore.getState().phase === 'HOME') {
      useGameStore.getState().quitToHome();
    }
  }, []);

  if (!hydrated) {
    return (
      <SkyBackground>
        <div className="min-h-[540px] flex items-center justify-center">
          <div className="w-12 h-12 rounded-full border-4 border-white border-t-amber-400 animate-spin" />
        </div>
      </SkyBackground>
    );
  }

  switch (phase) {
    case 'HOME':
      return <HomeScreen />;
    case 'LOBBY':
      return <LobbyScreen />;
    case 'PASS_DEVICE':
      return <PassDeviceScreen />;
    case 'REVEAL_CARD':
      return <RevealCardScreen />;
    case 'VOTING':
      return <VotingScreen key={votingRound} />;
    case 'VOTE_RESULT':
      return <VoteResultScreen />;
    case 'LAST_STAND':
      return <LastStandScreen />;
    case 'GAME_OVER':
      return <GameOverScreen />;
    default:
      return <HomeScreen />;
  }
}
