'use client';

import React, { useState } from 'react';
import { BookOpen, Settings, Volume2, VolumeX, X, Wifi, Users, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/store/useGameStore';
import { GlossyButton } from '@/components/ui/GlossyButton';
import { DetectiveMascot } from '@/components/ui/ChibiAvatar';
import { SkyBackground } from '@/components/ui/SkyBackground';
import { soundFX } from '@/lib/sound';

export function HomeScreen() {
  const setPhase = useGameStore((s) => s.setPhase);
  const soundEnabled = useGameStore((s) => s.settings.soundEnabled);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const usedWordsCount = useGameStore((s) => s.usedWords.length);
  const clearUsedWordsHistory = useGameStore((s) => s.clearUsedWordsHistory);

  const [showRules, setShowRules] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [onlineToast, setOnlineToast] = useState(false);

  const handleOnlineClick = () => {
    setOnlineToast(true);
    setTimeout(() => setOnlineToast(false), 2600);
  };

  return (
    <SkyBackground>
      <div className="flex flex-col items-center justify-between min-h-[580px] py-4 px-2">
        {/* Mascot & Logo */}
        <motion.div
          initial={{ y: -16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 18 }}
          className="flex flex-col items-center text-center mt-2"
        >
          <DetectiveMascot className="mb-1" />
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-amber-400 cartoon-title leading-none">
            SPYFALL
          </h1>
          <p className="mt-1.5 text-lg sm:text-xl font-black tracking-wide text-white cartoon-subtitle">
            - AI LÀ GIÁN ĐIỆP? -
          </p>
        </motion.div>

        {/* Main Action Buttons */}
        <motion.div
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="w-full space-y-3.5 my-6"
        >
          <GlossyButton
            variant="green"
            size="lg"
            onClick={() => setPhase('LOBBY')}
          >
            {/* <Users className="w-6 h-6" /> */}
            <span className="leading-tight text-center">
              CHƠI CHUNG 1 MÁY
              <span className="block text-xs font-bold opacity-90">
                (PASS &amp; PLAY)
              </span>
            </span>
          </GlossyButton>

          <GlossyButton
            variant="blue"
            size="lg"
            onClick={handleOnlineClick}
          >
            {/* <Wifi className="w-6 h-6" /> */}
            <span className="leading-tight text-center">
              PHÒNG TRỰC TUYẾN
              <span className="block text-xs font-bold opacity-90">
                (ONLINE)
              </span>
            </span>
          </GlossyButton>

          <AnimatePresence>
            {onlineToast && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="bg-slate-900/90 text-white text-sm font-bold text-center py-2.5 px-4 rounded-xl shadow-lg border border-sky-400/40"
              >
                🚧 Tính năng đang phát triển! Hãy chơi chế độ Pass &amp; Play nhé.
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Bottom Small Buttons */}
        <div className="w-full flex flex-col items-center gap-3">
          <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
            <GlossyButton
              variant="cream"
              size="sm"
              onClick={() => setShowRules(true)}
              className="flex-col py-2.5"
            >
              <BookOpen className="w-5 h-5 text-amber-700" />
              <span>Luật chơi</span>
            </GlossyButton>

            <GlossyButton
              variant="cream"
              size="sm"
              onClick={() => setShowSettings(true)}
              className="flex-col py-2.5"
            >
              <Settings className="w-5 h-5 text-slate-700" />
              <span>Cài đặt</span>
            </GlossyButton>
          </div>

          <p className="text-xs font-bold text-slate-700/80 text-center">
            &copy; 2026 Spyfall - Ai là gián điệp? by KD
          </p>
        </div>
      </div>

      {/* Rules Modal */}
      <AnimatePresence>
        {showRules && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setShowRules(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md bg-amber-50 border-4 border-amber-800 rounded-3xl p-5 shadow-2xl text-slate-800 max-h-[85dvh] overflow-y-auto"
            >
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xl font-black text-amber-900 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-amber-700" />
                  LUẬT CHƠI NHANH
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.click(soundEnabled);
                    setShowRules(false);
                  }}
                  className="p-1.5 rounded-full bg-amber-200 hover:bg-amber-300 text-amber-900 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-sm leading-relaxed font-semibold text-slate-700">
                <div className="bg-white rounded-2xl p-3 border border-amber-200">
                  <p className="font-extrabold text-emerald-700 mb-1">
                    1. Nhận từ khóa bí mật
                  </p>
                  <p>
                    Chuyền điện thoại lần lượt. Mỗi người nhấn giữ thẻ bài để xem từ khóa của mình:
                  </p>
                  <ul className="list-disc pl-5 mt-1 space-y-0.5">
                    <li>
                      <strong>Dân thường:</strong> Cùng chung một từ khóa chuẩn.
                    </li>
                    <li>
                      <strong>Gián điệp:</strong> Nhận từ khóa gần giống nhưng khác biệt.
                    </li>
                    <li>
                      <strong>Người trắng (tùy chọn ≥5 người):</strong> Không có từ khóa nào!
                    </li>
                  </ul>
                </div>

                <div className="bg-white rounded-2xl p-3 border border-amber-200">
                  <p className="font-extrabold text-sky-700 mb-1">
                    2. Mô tả &amp; Bỏ phiếu
                  </p>
                  <p>
                    Lần lượt từng người mô tả 1 câu gợi ý về từ khóa của mình (không nói trực tiếp từ khóa). Sau đó cả nhóm thảo luận và chọn ra người đáng nghi nhất để loại.
                  </p>
                </div>

                <div className="bg-white rounded-2xl p-3 border border-amber-200">
                  <p className="font-extrabold text-rose-700 mb-1">
                    3. Điều kiện thắng &amp; Điểm
                  </p>
                  <ul className="list-disc pl-5 space-y-0.5">
                    <li>
                      <strong>Dân thường (+100đ):</strong> Loại hết Gián điệp &amp; Người trắng.
                    </li>
                    <li>
                      <strong>Gián điệp (+150đ):</strong> Sống sót đến khi trên bàn chỉ còn 2 người.
                    </li>
                    <li>
                      <strong>Người trắng (+200đ):</strong> Nếu bị loại, có 45s đoán đúng từ khóa Dân thường để lật kèo thắng ngay!
                    </li>
                  </ul>
                </div>
              </div>

              <div className="mt-4">
                <GlossyButton
                  variant="green"
                  size="md"
                  onClick={() => setShowRules(false)}
                >
                  Đã hiểu!
                </GlossyButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setShowSettings(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-amber-50 border-4 border-amber-800 rounded-3xl p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-black text-amber-900 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-slate-700" />
                  CÀI ĐẶT
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.click(soundEnabled);
                    setShowSettings(false);
                  }}
                  className="p-1.5 rounded-full bg-amber-200 hover:bg-amber-300 text-amber-900 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3">
                <div className="bg-white rounded-2xl p-4 border-2 border-amber-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {soundEnabled ? (
                      <Volume2 className="w-6 h-6 text-emerald-600" />
                    ) : (
                      <VolumeX className="w-6 h-6 text-slate-400" />
                    )}
                    <div>
                      <p className="font-extrabold text-slate-800">Âm thanh hiệu ứng</p>
                      <p className="text-xs font-semibold text-slate-500">
                        {soundEnabled ? 'Đang bật' : 'Đang tắt'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      toggleSound();
                      soundFX.click(!soundEnabled);
                    }}
                    className={`w-14 h-8 rounded-full p-1 transition-colors cursor-pointer ${
                      soundEnabled ? 'bg-emerald-500' : 'bg-slate-300'
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full bg-white shadow transition-transform ${
                        soundEnabled ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="bg-white rounded-2xl p-4 border-2 border-amber-200 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-extrabold text-slate-800 text-sm">
                      Lịch sử từ khóa đã chơi
                    </p>
                    <p className="text-xs font-semibold text-slate-500">
                      Đang nhớ {usedWordsCount} từ để tránh lặp lại
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={usedWordsCount === 0}
                    onClick={() => {
                      soundFX.click(soundEnabled);
                      clearUsedWordsHistory();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 text-rose-700 font-extrabold text-xs flex items-center gap-1 disabled:opacity-40 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Xóa
                  </button>
                </div>
              </div>

              <div className="mt-4">
                <GlossyButton
                  variant="blue"
                  size="md"
                  onClick={() => setShowSettings(false)}
                >
                  Đóng
                </GlossyButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </SkyBackground>
  );
}

