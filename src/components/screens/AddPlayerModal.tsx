'use client';

import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { X, UserPlus } from 'lucide-react';
import { useGameStore } from '@/store/useGameStore';
import { ChibiAvatar } from '@/components/ui/ChibiAvatar';
import { GlossyButton } from '@/components/ui/GlossyButton';
import { soundFX } from '@/lib/sound';

const AVATAR_IDS = [1, 2, 3, 4, 5, 6, 7, 8];

export function AddPlayerModal({ onClose }: { onClose: () => void }) {
  const addPlayer = useGameStore((s) => s.addPlayer);
  const players = useGameStore((s) => s.players);
  const soundEnabled = useGameStore((s) => s.settings.soundEnabled);

  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState<number>(
    ((players.length % 8) + 1)
  );
  const [addedCount, setAddedCount] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addPlayer(name.trim(), selectedAvatar);
    soundFX.confirm(soundEnabled);
    setName('');
    setAddedCount((c) => c + 1);
    setSelectedAvatar((prev) => (prev % 8) + 1);
    inputRef.current?.focus();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 12, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, y: 12, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm bg-amber-50 border-4 border-amber-800 rounded-3xl p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-black text-amber-950 flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-emerald-600" />
            THÊM NGƯỜI CHƠI
          </h2>
          <button
            type="button"
            onClick={() => {
              soundFX.click(soundEnabled);
              onClose();
            }}
            className="p-1.5 rounded-full bg-amber-200 hover:bg-amber-300 text-amber-900 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Avatar Grid */}
        <p className="text-xs font-extrabold text-amber-800 uppercase tracking-wider mb-2">
          Chọn nhân vật
        </p>
        <div className="grid grid-cols-4 gap-2.5 mb-4 bg-white/80 p-3 rounded-2xl border-2 border-amber-200">
          {AVATAR_IDS.map((id) => {
            const isSelected = selectedAvatar === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  soundFX.click(soundEnabled);
                  setSelectedAvatar(id);
                }}
                className={`flex items-center justify-center p-1 rounded-full transition-transform cursor-pointer ${
                  isSelected
                    ? 'ring-4 ring-emerald-500 scale-110 bg-emerald-100'
                    : 'hover:scale-105 opacity-85'
                }`}
              >
                <ChibiAvatar avatarId={id} size={46} />
              </button>
            );
          })}
        </div>

        {/* Name Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <input
              ref={inputRef}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nhập tên người chơi..."
              maxLength={20}
              autoFocus
              className="w-full px-4 py-3 rounded-2xl bg-white border-2 border-amber-300 focus:border-emerald-500 focus:outline-none font-bold text-slate-800 placeholder:text-slate-400"
            />
          </div>

          {addedCount > 0 && (
            <p className="text-xs font-bold text-emerald-700 text-center">
              ✓ Đã thêm {addedCount} người chơi (Tổng: {players.length} người)
            </p>
          )}

          <div className="flex gap-2.5">
            <GlossyButton
              type="submit"
              variant="green"
              size="md"
              fullWidth={false}
              disabled={!name.trim()}
              className="flex-1 min-w-0"
            >
              Xác nhận thêm
            </GlossyButton>
            {addedCount > 0 && (
              <GlossyButton
                type="button"
                variant="blue"
                size="md"
                fullWidth={false}
                onClick={onClose}
                className="px-5"
              >
                Xong
              </GlossyButton>
            )}
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

