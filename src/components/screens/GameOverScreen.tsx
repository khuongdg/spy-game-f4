'use client';

import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, RotateCcw, LogOut, Loader2 } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { SkyBackground } from '@/components/ui/SkyBackground';
import { GlossyButton } from '@/components/ui/GlossyButton';
import { ChibiAvatar } from '@/components/ui/ChibiAvatar';
import { Role } from '@/types/game';
import { soundFX } from '@/lib/sound';

const ROLE_LABEL: Record<Role, { text: string; badgeClass: string }> = {
  CIVILIAN: {
    text: 'Dân thường',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  },
  SPY: {
    text: 'Gián điệp',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-300',
  },
  MR_WHITE: {
    text: 'Người trắng',
    badgeClass: 'bg-purple-100 text-purple-800 border-purple-300',
  },
};

export function GameOverScreen() {
  const players = useGameStore((s) => s.players);
  const currentKeywordPair = useGameStore((s) => s.currentKeywordPair);
  const winningFaction = useGameStore((s) => s.winningFaction);
  const isLoadingKeywords = useGameStore((s) => s.isLoadingKeywords);
  const soundEnabled = useGameStore((s) => s.settings.soundEnabled);
  const nextRound = useGameStore((s) => s.nextRound);
  const quitToHome = useGameStore((s) => s.quitToHome);

  useEffect(() => {
    soundFX.win(soundEnabled);
  }, [soundEnabled]);

  const bannerConfig =
    winningFaction === 'CIVILIANS'
      ? {
          title: 'PHE DÂN THƯỜNG THẮNG!',
          bg: 'from-emerald-500 to-green-700 border-green-900',
        }
      : winningFaction === 'MR_WHITE'
      ? {
          title: 'NGƯỜI TRẮNG LẬT KÈO THẮNG!',
          bg: 'from-purple-500 to-indigo-700 border-indigo-950',
        }
      : {
          title: 'PHE GIÁN ĐIỆP THẮNG!',
          bg: 'from-rose-500 to-red-700 border-red-950',
        };

  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);

  return (
    <SkyBackground>
      <motion.div
        initial={{ scale: 0.94, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-amber-50/95 border-4 border-amber-800 rounded-3xl p-4 shadow-2xl flex flex-col gap-3.5 max-h-[92dvh] overflow-y-auto"
      >
        {/* Winner Banner */}
        <div
          className={`bg-gradient-to-b ${bannerConfig.bg} border-3 rounded-2xl py-3 px-4 text-center shadow-lg`}
        >
          <div className="flex items-center justify-center gap-2 text-amber-200 mb-0.5">
            <Trophy className="w-5 h-5" />
            <span className="text-xs font-black uppercase tracking-widest">
              Tổng kết ván đấu
            </span>
          </div>
          <h1 className="text-xl font-black text-white drop-shadow">
            {bannerConfig.title}
          </h1>
        </div>

        {/* Keyword Reveal Side-by-Side */}
        {currentKeywordPair && (
          <div className="grid grid-cols-2 gap-2.5">
            <div className="bg-emerald-500 border-2 border-emerald-800 rounded-2xl p-3 text-center text-white shadow-md">
              <p className="text-[11px] font-black uppercase opacity-90">
                Dân thường
              </p>
              <p className="text-base font-black mt-0.5 break-words">
                {currentKeywordPair.civilianWord}
              </p>
            </div>
            <div className="bg-rose-500 border-2 border-rose-800 rounded-2xl p-3 text-center text-white shadow-md">
              <p className="text-[11px] font-black uppercase opacity-90">
                Gián điệp
              </p>
              <p className="text-base font-black mt-0.5 break-words">
                {currentKeywordPair.spyWord}
              </p>
            </div>
          </div>
        )}

        {/* Scoreboard */}
        <div className="bg-white border-2 border-amber-200 rounded-2xl p-3 space-y-2 max-h-60 overflow-y-auto">
          {sortedPlayers.map((player) => {
            const roleInfo = player.role ? ROLE_LABEL[player.role] : null;
            return (
              <div
                key={player.id}
                className="flex items-center justify-between gap-2 py-1.5 px-2 rounded-xl bg-amber-50/60 border border-amber-100"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <ChibiAvatar avatarId={player.avatarId} size={36} />
                  <div className="min-w-0">
                    <p className="font-extrabold text-sm text-slate-800 truncate">
                      {player.name}
                    </p>
                    {roleInfo && (
                      <span
                        className={`inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${roleInfo.badgeClass}`}
                      >
                        {roleInfo.text}
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className={`block text-sm font-black ${
                      player.lastRoundDelta > 0
                        ? 'text-emerald-600'
                        : 'text-slate-400'
                    }`}
                  >
                    +{player.lastRoundDelta}đ
                  </span>
                  <span className="block text-[11px] font-bold text-slate-500">
                    Tổng: {player.score}đ
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Navigation Buttons */}
        <div className="space-y-2.5 pt-1">
          <GlossyButton
            variant="green"
            size="lg"
            disabled={isLoadingKeywords}
            onClick={() => nextRound()}
          >
            {isLoadingKeywords ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                ĐANG TẠO TỪ KHÓA...
              </>
            ) : (
              <>
                <RotateCcw className="w-5 h-5" />
                TIẾP TỤC VÒNG MỚI
              </>
            )}
          </GlossyButton>

          <GlossyButton
            variant="red"
            size="lg"
            onClick={() => quitToHome()}
          >
            <LogOut className="w-5 h-5" />
            THOÁT GAME
          </GlossyButton>
        </div>
      </motion.div>
    </SkyBackground>
  );
}

