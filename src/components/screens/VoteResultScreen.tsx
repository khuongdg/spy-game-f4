'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { HelpCircle } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { GlossyButton } from '@/components/ui/GlossyButton';
import {
  BalanceScaleIllustration,
  ChibiAvatar,
  MrWhiteGhost,
} from '@/components/ui/ChibiAvatar';

export function VoteResultScreen() {
  const players = useGameStore((s) => s.players);
  const voteOutcome = useGameStore((s) => s.voteOutcome);
  const lastVotedPlayerId = useGameStore((s) => s.lastVotedPlayerId);
  const continueAfterVoteResult = useGameStore(
    (s) => s.continueAfterVoteResult
  );

  const votedPlayer = players.find((p) => p.id === lastVotedPlayerId);

  if (voteOutcome === 'TIE') {
    return (
      <div className="min-h-dvh w-full bg-gradient-to-b from-sky-400 to-blue-600 flex flex-col items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-full max-w-md min-h-[540px] rounded-3xl border-4 border-sky-900/40 bg-gradient-to-b from-sky-300/40 to-sky-700/50 backdrop-blur-xs p-6 shadow-2xl flex flex-col items-center justify-between text-center"
        >
          <h1 className="text-2xl font-black text-white drop-shadow">
            KẾT QUẢ BỎ PHIẾU
          </h1>

          <div className="space-y-5 my-4 w-full">
            <BalanceScaleIllustration />

            <div className="bg-blue-900/85 border-2 border-sky-300/50 rounded-2xl p-4 shadow-lg">
              <p className="text-xl font-black text-white">HÒA PHIẾU</p>
              <p className="text-base font-extrabold text-sky-200 mt-1">
                &rarr; Không ai bị loại
              </p>
            </div>

            <p className="text-sm font-extrabold text-white/95">
              Tiếp tục vòng mô tả tiếp theo
            </p>
          </div>

          <GlossyButton
            variant="blue"
            size="lg"
            onClick={() => continueAfterVoteResult()}
          >
            Tiếp tục
          </GlossyButton>
        </motion.div>
      </div>
    );
  }

  if (voteOutcome === 'MR_WHITE_REVEALED' && votedPlayer) {
    return (
      <div className="min-h-dvh w-full bg-gradient-to-b from-purple-500 to-indigo-800 flex flex-col items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-full max-w-md min-h-[540px] rounded-3xl border-4 border-purple-950/40 bg-gradient-to-b from-purple-400/30 to-purple-900/50 backdrop-blur-xs p-6 shadow-2xl flex flex-col items-center justify-between text-center"
        >
          <h1 className="text-2xl font-black text-white drop-shadow">
            KẾT QUẢ BỎ PHIẾU
          </h1>

          <div className="space-y-4 my-4 w-full">
            <div className="flex items-center justify-center gap-3">
              <div className="ring-4 ring-purple-200 rounded-full">
                <ChibiAvatar avatarId={votedPlayer.avatarId} size={80} />
              </div>
              <div className="w-20 h-24 rounded-2xl bg-white border-3 border-slate-700 shadow-lg flex items-center justify-center rotate-6">
                <MrWhiteGhost className="w-16 h-18" />
              </div>
            </div>

            <p className="text-xl font-black text-white drop-shadow">
              {votedPlayer.name}
            </p>

            <div className="bg-purple-950/85 border-2 border-purple-300/50 rounded-2xl p-4 shadow-lg">
              <p className="text-lg font-black text-white">
                Cao phiếu nhất: {votedPlayer.name}
              </p>
              <p className="text-base font-extrabold text-amber-300 mt-1">
                &rarr; Vai trò: Người trắng
              </p>
            </div>

            <p className="text-sm font-extrabold text-purple-100">
              Kích hoạt quyền đoán từ khóa lật kèo!
            </p>
          </div>

          <GlossyButton
            variant="amber"
            size="lg"
            onClick={() => continueAfterVoteResult()}
          >
            Tiếp tục
          </GlossyButton>
        </motion.div>
      </div>
    );
  }

  // Case 2: ELIMINATED_HIDDEN (Civilian or Spy)
  return (
    <div className="min-h-dvh w-full bg-gradient-to-b from-amber-400 to-orange-600 flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md min-h-[540px] rounded-3xl border-4 border-amber-950/35 bg-gradient-to-b from-amber-300/30 to-orange-800/40 backdrop-blur-xs p-6 shadow-2xl flex flex-col items-center justify-between text-center"
      >
        <h1 className="text-2xl font-black text-white drop-shadow">
          KẾT QUẢ BỎ PHIẾU
        </h1>

        <div className="space-y-4 my-4 w-full">
          {votedPlayer && (
            <>
              <div className="flex items-center justify-center gap-3">
                <div className="ring-4 ring-amber-100 rounded-full">
                  <ChibiAvatar avatarId={votedPlayer.avatarId} size={80} />
                </div>
                <div className="w-20 h-24 rounded-2xl bg-slate-900 border-3 border-slate-600 shadow-lg flex items-center justify-center rotate-6">
                  <HelpCircle className="w-11 h-11 text-amber-300" />
                </div>
              </div>
              <p className="text-xl font-black text-white drop-shadow">
                {votedPlayer.name}
              </p>
            </>
          )}

          <div className="bg-amber-950/85 border-2 border-amber-300/50 rounded-2xl p-4 shadow-lg">
            <p className="text-lg font-black text-white">
              Cao phiếu nhất: {votedPlayer?.name}
            </p>
            <p className="text-base font-black text-rose-300 mt-1">
              &rarr; BỊ LOẠI
            </p>
          </div>

          <p className="text-sm font-extrabold text-amber-50">
            Thân phận được giữ bí mật! Kiểm tra điều kiện thắng...
          </p>
        </div>

        <GlossyButton
          variant="green"
          size="lg"
          onClick={() => continueAfterVoteResult()}
        >
          Tiếp tục
        </GlossyButton>
      </motion.div>
    </div>
  );
}

