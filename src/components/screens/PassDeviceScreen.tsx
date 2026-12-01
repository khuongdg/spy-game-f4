'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '@/store/useGameStore';
import { SkyBackground } from '@/components/ui/SkyBackground';
import { GlossyButton } from '@/components/ui/GlossyButton';
import { ChibiAvatar, PassPhoneIllustration } from '@/components/ui/ChibiAvatar';

export function PassDeviceScreen() {
  const players = useGameStore((s) => s.players);
  const currentRevealIndex = useGameStore((s) => s.currentRevealIndex);
  const setPhase = useGameStore((s) => s.setPhase);

  const currentPlayer = players[currentRevealIndex];
  if (!currentPlayer) return null;

  return (
    <SkyBackground>
      <motion.div
        key={currentPlayer.id}
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-amber-50 border-4 border-amber-800 rounded-3xl p-6 shadow-2xl flex flex-col items-center justify-between min-h-[540px] text-center"
      >
        {/* Progress Pill */}
        <div className="bg-amber-200/80 border-2 border-amber-400 px-4 py-1.5 rounded-full">
          <span className="text-sm font-black text-amber-950">
            Người chơi {currentRevealIndex + 1} / {players.length}
          </span>
        </div>

        {/* Center Illustration & Name */}
        <div className="flex flex-col items-center gap-4 my-4">
          <PassPhoneIllustration />

          <div className="flex flex-col items-center gap-2">
            <ChibiAvatar avatarId={currentPlayer.avatarId} size={64} />
            <p className="text-lg font-extrabold text-amber-900/80">
              Hãy đưa điện thoại cho
            </p>
            <h2 className="text-3xl font-black text-amber-950 uppercase tracking-wide">
              {currentPlayer.name}
            </h2>
          </div>
        </div>

        {/* Action Button */}
        <div className="w-full space-y-2">
          <p className="text-xs font-bold text-slate-500">
            Đảm bảo không ai khác đang nhìn màn hình!
          </p>
          <GlossyButton
            variant="amber"
            size="lg"
            onClick={() => setPhase('REVEAL_CARD')}
          >
            Tôi là {currentPlayer.name} - Xem từ khóa
          </GlossyButton>
        </div>
      </motion.div>
    </SkyBackground>
  );
}

