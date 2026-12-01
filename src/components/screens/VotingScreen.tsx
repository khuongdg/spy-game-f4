'use client';

import React, { useState, useEffect } from 'react';
import { Clock, Target, Lock, Scale, MessageCircle } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { GlossyButton } from '@/components/ui/GlossyButton';
import { ChibiAvatar } from '@/components/ui/ChibiAvatar';
import { soundFX } from '@/lib/sound';

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function VotingScreen() {
  const players = useGameStore((s) => s.players);
  const settings = useGameStore((s) => s.settings);
  const submitVote = useGameStore((s) => s.submitVote);
  const submitTieVote = useGameStore((s) => s.submitTieVote);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(settings.timerDuration);

  useEffect(() => {
    if (!settings.timerEnabled) return;
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1;
        if (next <= 10 && next > 0) {
          soundFX.tick(settings.soundEnabled);
        }
        if (next === 0) {
          soundFX.alert(settings.soundEnabled);
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [settings.timerEnabled, settings.soundEnabled, timeLeft]);

  const firstSpeaker = players.find((p) => p.isAlive);
  const isUrgent = settings.timerEnabled && timeLeft <= 10;

  return (
    <div className="min-h-dvh w-full bg-gradient-to-b from-sky-500 via-cyan-500 to-sky-700 flex flex-col items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-md flex flex-col justify-between min-h-[580px] gap-4">
        {/* Top Title & Dynamic Timer */}
        <div className="text-center space-y-2 pt-2">
          <h1 className="text-3xl font-black text-amber-300 cartoon-title tracking-wide">
            AI LÀ GIÁN ĐIỆP?
          </h1>

          {settings.timerEnabled && (
            <div
              className={`inline-flex items-center gap-2 px-5 py-1.5 rounded-2xl border-2 shadow-md transition-colors ${
                isUrgent
                  ? 'bg-rose-600 border-rose-200 text-white animate-pulse'
                  : 'bg-slate-900/75 border-sky-300/60 text-white'
              }`}
            >
              <Clock className="w-5 h-5" />
              <span className="text-2xl font-black tabular-nums">
                {formatTime(timeLeft)}
              </span>
            </div>
          )}

          {firstSpeaker && (
            <div className="flex justify-center">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold bg-white/90 text-sky-900 px-3 py-1 rounded-full shadow-xs">
                <MessageCircle className="w-3.5 h-3.5 text-sky-600" />
                Lượt mô tả đầu: {firstSpeaker.name}
              </span>
            </div>
          )}
        </div>

        {/* Players Grid */}
        <div className="grid grid-cols-3 gap-2.5 my-auto">
          {players.map((player) => {
            const isSelected = selectedId === player.id;
            const isDead = !player.isAlive;

            return (
              <button
                key={player.id}
                type="button"
                disabled={isDead}
                onClick={() => {
                  soundFX.click(settings.soundEnabled);
                  setSelectedId(isSelected ? null : player.id);
                }}
                className={`relative h-28 w-full rounded-2xl p-2.5 flex flex-col items-center justify-center gap-1.5 border-[3px] transition-all ${
                  isDead
                    ? 'bg-slate-800/45 border-slate-600/50 opacity-55 grayscale cursor-not-allowed'
                    : isSelected
                    ? 'bg-gradient-to-b from-fuchsia-500 to-pink-600 border-white text-white scale-105 shadow-[0_0_20px_rgba(236,72,153,0.7)] cursor-pointer'
                    : 'bg-amber-50/95 border-amber-800/40 text-slate-800 hover:bg-white shadow-md cursor-pointer'
                }`}
              >
                {isDead && (
                  <span className="absolute top-1.5 right-1.5 text-[9px] font-extrabold uppercase bg-slate-900/80 text-slate-200 px-1.5 py-0.5 rounded-full">
                    Đã loại
                  </span>
                )}

                <div className="relative">
                  <ChibiAvatar avatarId={player.avatarId} size={52} />
                  {isSelected && (
                    <div className="absolute inset-0 rounded-full bg-pink-600/40 flex items-center justify-center">
                      <Target className="w-8 h-8 text-white drop-shadow" />
                    </div>
                  )}
                  {isDead && (
                    <div className="absolute inset-0 rounded-full bg-slate-900/60 flex items-center justify-center">
                      <Lock className="w-6 h-6 text-slate-200" />
                    </div>
                  )}
                </div>

                <span className="text-xs font-black truncate w-full text-center">
                  {player.name}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bottom Actions */}
        <div className="space-y-2.5 pb-2">
          <GlossyButton
            variant="amber"
            size="lg"
            disabled={!selectedId}
            onClick={() => {
              if (selectedId) {
                soundFX.confirm(settings.soundEnabled);
                submitVote(selectedId);
              }
            }}
          >
            Xác nhận phiếu bầu
          </GlossyButton>

          <GlossyButton
            variant="teal"
            size="lg"
            onClick={() => submitTieVote()}
          >
            {/* <Scale className="w-5 h-5" /> */}
            Báo hòa phiếu
          </GlossyButton>
        </div>
      </div>
    </div>
  );
}

