'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Eye, Sparkles, Hand } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { GlossyButton } from '@/components/ui/GlossyButton';
import { ChibiAvatar, MrWhiteGhost } from '@/components/ui/ChibiAvatar';
import { soundFX } from '@/lib/sound';

export function RevealCardScreen() {
  const players = useGameStore((s) => s.players);
  const currentRevealIndex = useGameStore((s) => s.currentRevealIndex);
  const currentKeywordPair = useGameStore((s) => s.currentKeywordPair);
  const hasViewedCurrentCard = useGameStore((s) => s.hasViewedCurrentCard);
  const soundEnabled = useGameStore((s) => s.settings.soundEnabled);
  const markCardViewed = useGameStore((s) => s.markCardViewed);
  const confirmCardViewed = useGameStore((s) => s.confirmCardViewed);

  const [isHolding, setIsHolding] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const currentPlayer = players[currentRevealIndex];
  const isLastPlayer = currentRevealIndex + 1 >= players.length;

  const handleHoldStart = useCallback(() => {
    setIsHolding((prev) => {
      if (!prev) {
        soundFX.flip(soundEnabled);
        if (!hasViewedCurrentCard) {
          markCardViewed();
        }
      }
      return true;
    });
  }, [soundEnabled, hasViewedCurrentCard, markCardViewed]);

  const handleHoldEnd = useCallback(() => {
    setIsHolding(false);
  }, []);

  // Attach non-passive touchstart so iOS Safari never triggers text selection / copy callout
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const onTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      handleHoldStart();
    };
    const onTouchEnd = (e: TouchEvent) => {
      e.preventDefault();
      handleHoldEnd();
    };
    const onContextMenu = (e: Event) => {
      e.preventDefault();
    };

    el.addEventListener('touchstart', onTouchStart, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: false });
    el.addEventListener('touchcancel', onTouchEnd, { passive: false });
    el.addEventListener('contextmenu', onContextMenu);

    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
      el.removeEventListener('contextmenu', onContextMenu);
    };
  }, [handleHoldStart, handleHoldEnd]);

  if (!currentPlayer || !currentKeywordPair) return null;

  const isMrWhite = currentPlayer.role === 'MR_WHITE';
  const secretWord =
    currentPlayer.role === 'SPY'
      ? currentKeywordPair.spyWord
      : currentKeywordPair.civilianWord;

  return (
    <div className="min-h-dvh w-full bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 flex flex-col items-center justify-center p-4 no-touch-callout">
      <div className="w-full max-w-md flex flex-col items-center justify-between min-h-[580px] py-4">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-black text-white tracking-wider">
            LẬT THẺ BÍ MẬT
          </h1>
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-4 py-1.5 rounded-full">
            <ChibiAvatar avatarId={currentPlayer.avatarId} size={28} />
            <span className="text-sm font-extrabold text-amber-300">
              {currentPlayer.name}
            </span>
          </div>
        </div>

        {/* 3D Press & Hold Card */}
        <div className="w-full max-w-[290px] my-6 perspective-1000">
          <motion.div
            ref={cardRef}
            onPointerDown={handleHoldStart}
            onPointerUp={handleHoldEnd}
            onPointerLeave={handleHoldEnd}
            onPointerCancel={handleHoldEnd}
            onContextMenu={(e) => e.preventDefault()}
            animate={{ rotateY: isHolding ? 180 : 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="relative w-full h-80 preserve-3d cursor-pointer no-touch-callout"
          >
            {/* Front Face (Face-Down Secret Card) */}
            <div className="pointer-events-none absolute inset-0 backface-hidden rounded-3xl bg-gradient-to-br from-slate-800 via-indigo-900 to-slate-800 border-4 border-emerald-400/70 shadow-[0_0_35px_rgba(16,185,129,0.25)] flex flex-col items-center justify-center p-6 text-center">
              <div className="w-20 h-20 rounded-full bg-emerald-500/20 border-2 border-emerald-400/60 flex items-center justify-center mb-5">
                <Eye className="w-10 h-10 text-emerald-300" />
              </div>
              <p className="text-xl font-black text-white mb-2">
                THẺ BÍ MẬT
              </p>
              <div className="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-200 px-3.5 py-1.5 rounded-full text-sm font-bold animate-pulse">
                <Hand className="w-4 h-4" />
                Nhấn và giữ để xem
              </div>
            </div>

            {/* Back Face (Revealed Keyword or Mr. White) */}
            <div className="pointer-events-none absolute inset-0 backface-hidden rotate-y-180 rounded-3xl bg-gradient-to-br from-amber-50 via-white to-sky-50 border-4 border-amber-400 shadow-[0_0_40px_rgba(251,191,36,0.45)] flex flex-col items-center justify-center p-6 text-center">
              {isMrWhite ? (
                <>
                  <MrWhiteGhost className="mb-3" />
                  <p className="text-xl font-black text-purple-900 leading-snug">
                    Bạn là Người Trắng
                  </p>
                  <p className="mt-1.5 text-sm font-bold text-purple-600 bg-purple-100 px-3 py-1 rounded-full">
                    (Không có từ khóa)
                  </p>
                </>
              ) : (
                <>
                  <div className="w-14 h-14 rounded-2xl bg-amber-100 border-2 border-amber-300 flex items-center justify-center mb-4">
                    <Sparkles className="w-8 h-8 text-amber-500" />
                  </div>
                  <p className="text-xs font-extrabold uppercase tracking-widest text-slate-400 mb-1">
                    Từ khóa của bạn
                  </p>
                  <p className="text-3xl font-black text-slate-900 leading-tight break-words">
                    {secretWord}
                  </p>
                </>
              )}
              <p className="mt-6 text-xs font-bold text-slate-400">
                Thả tay ra để úp thẻ lại
              </p>
            </div>
          </motion.div>
        </div>

        {/* Confirm Button */}
        <div className="w-full space-y-2">
          {!hasViewedCurrentCard && (
            <p className="text-center text-xs font-bold text-sky-300">
              Hãy nhấn giữ thẻ ở trên ít nhất 1 lần trước khi tiếp tục
            </p>
          )}
          <GlossyButton
            variant="teal"
            size="lg"
            disabled={!hasViewedCurrentCard}
            onClick={() => confirmCardViewed()}
          >
            {isLastPlayer ? 'Bắt đầu thảo luận' : 'Đã nhớ - Chuyển máy'}
          </GlossyButton>
        </div>
      </div>
    </div>
  );
}

