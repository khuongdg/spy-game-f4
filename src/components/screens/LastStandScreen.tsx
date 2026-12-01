'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { AlarmClock } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { GlossyButton } from '@/components/ui/GlossyButton';
import { soundFX } from '@/lib/sound';

export function LastStandScreen() {
  const players = useGameStore((s) => s.players);
  const lastVotedPlayerId = useGameStore((s) => s.lastVotedPlayerId);
  const soundEnabled = useGameStore((s) => s.settings.soundEnabled);
  const submitLastStandGuess = useGameStore((s) => s.submitLastStandGuess);

  const [guess, setGuess] = useState('');
  const [timeLeft, setTimeLeft] = useState(45);
  const submittedRef = useRef(false);

  const mrWhitePlayer = players.find((p) => p.id === lastVotedPlayerId);

  const handleSubmit = (value: string) => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    soundFX.confirm(soundEnabled);
    submitLastStandGuess(value);
  };

  useEffect(() => {
    if (timeLeft <= 0) {
      handleSubmit(guess);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        const next = prev - 1;
        if (next > 0) {
          soundFX.tick(soundEnabled);
        }
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  return (
    <div className="min-h-dvh w-full sunburst-red flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-md flex flex-col items-center gap-6 text-center"
      >
        <h1 className="text-4xl font-black text-amber-300 cartoon-title leading-tight">
          CƠ HỘI
          <span className="block">LẬT KÈO!</span>
        </h1>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit(guess);
          }}
          className="w-full bg-amber-50 border-4 border-amber-900 rounded-3xl p-6 shadow-2xl space-y-4"
        >
          <div className="space-y-1">
            <p className="text-lg font-black text-slate-900">
              {mrWhitePlayer?.name ?? 'Bạn'} là Người Trắng!
            </p>
            <p className="text-sm font-bold text-slate-600">
              Đoán từ khóa của Dân thường:
            </p>
          </div>

          <div
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full font-black text-2xl ${
              timeLeft <= 5
                ? 'bg-rose-100 text-rose-600 animate-pulse'
                : 'bg-amber-100 text-rose-700'
            }`}
          >
            <AlarmClock className="w-7 h-7" />
            <span className="tabular-nums">{timeLeft}s</span>
          </div>

          <input
            type="text"
            value={guess}
            onChange={(e) => setGuess(e.target.value)}
            placeholder="Nhập từ khóa của Dân thường..."
            autoFocus
            className="w-full px-4 py-3.5 rounded-2xl bg-white border-2 border-amber-300 focus:border-rose-500 focus:outline-none text-center text-lg font-extrabold text-slate-900 placeholder:text-slate-400"
          />

          <GlossyButton type="submit" variant="amber" size="lg">
            Chốt đáp án
          </GlossyButton>
        </form>
      </motion.div>
    </div>
  );
}

