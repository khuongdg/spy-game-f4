'use client';

import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronDown,
  Check,
  Plus,
  Trash2,
  Minus,
  Clock,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useGameStore } from '@/store/useGameStore';
import { PRESET_TOPICS } from '@/types/game';
import { SkyBackground } from '@/components/ui/SkyBackground';
import { GlossyButton } from '@/components/ui/GlossyButton';
import { ChibiAvatar } from '@/components/ui/ChibiAvatar';
import { AddPlayerModal } from '@/components/screens/AddPlayerModal';
import { soundFX } from '@/lib/sound';

const PILL_COLORS = [
  'bg-teal-100 border-teal-300',
  'bg-orange-100 border-orange-300',
  'bg-lime-100 border-lime-300',
  'bg-amber-100 border-amber-300',
  'bg-sky-100 border-sky-300',
  'bg-rose-100 border-rose-300',
];

export function LobbyScreen() {
  const players = useGameStore((s) => s.players);
  const settings = useGameStore((s) => s.settings);
  const isLoadingKeywords = useGameStore((s) => s.isLoadingKeywords);
  const setPhase = useGameStore((s) => s.setPhase);
  const removePlayer = useGameStore((s) => s.removePlayer);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const canStartGame = useGameStore((s) => s.canStartGame);
  const startGame = useGameStore((s) => s.startGame);

  const [showAddModal, setShowAddModal] = useState(false);
  const [topicMenuOpen, setTopicMenuOpen] = useState(false);
  const topicMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!topicMenuOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        topicMenuRef.current &&
        !topicMenuRef.current.contains(e.target as Node)
      ) {
        setTopicMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [topicMenuOpen]);

  const mrWhiteDisabled = players.length < 5;
  const isReady = canStartGame();
  const mrWhiteCount = settings.hasMrWhite && players.length >= 5 ? 1 : 0;
  const civilianCount = players.length - settings.spyCount - mrWhiteCount;
  const maxSpies = Math.max(
    1,
    Math.floor((players.length - 1) / 2) - mrWhiteCount
  );

  const handleTopicChange = (val: string) => {
    soundFX.click(settings.soundEnabled);
    if (val === '__CUSTOM__') {
      updateSettings({ isCustomTopic: true });
    } else {
      updateSettings({ isCustomTopic: false, topic: val });
    }
  };

  return (
    <SkyBackground>
      <div className="bg-amber-50/95 border-4 border-amber-800 rounded-3xl p-4 shadow-2xl flex flex-col gap-3.5 max-h-[92dvh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b-2 border-amber-200 shrink-0">
          <button
            type="button"
            onClick={() => {
              soundFX.click(settings.soundEnabled);
              setPhase('HOME');
            }}
            className="flex items-center gap-0.5 text-xs sm:text-sm font-extrabold text-amber-900 bg-amber-200/80 hover:bg-amber-300 px-2.5 py-1.5 rounded-xl cursor-pointer whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="w-4 h-4 shrink-0" />
            Quay lại
          </button>
          <h1 className="text-sm sm:text-base font-black text-amber-950 tracking-wide whitespace-nowrap truncate text-center">
            CHƠI CHUNG 1 MÁY
          </h1>
          <span className="text-xs font-extrabold bg-amber-200 text-amber-900 px-2.5 py-1 rounded-full whitespace-nowrap shrink-0">
            {players.length} người
          </span>
        </div>

        {/* Player List */}
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1 shrink-0">
          {players.map((player, idx) => (
            <div
              key={player.id}
              className={`flex items-center justify-between px-3 py-2 rounded-2xl border-2 ${
                PILL_COLORS[idx % PILL_COLORS.length]
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <ChibiAvatar avatarId={player.avatarId} size={38} />
                <span className="font-extrabold text-slate-800 truncate">
                  {player.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundFX.click(settings.soundEnabled);
                  removePlayer(player.id);
                }}
                aria-label={`Xóa ${player.name}`}
                className="p-1.5 rounded-xl text-rose-600 hover:bg-rose-200/70 transition-colors cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}

          {players.length === 0 && (
            <p className="text-center text-sm font-bold text-slate-500 py-4">
              Chưa có người chơi nào. Hãy thêm ít nhất 4 người!
            </p>
          )}
        </div>

        {/* Add Player Button */}
        <button
          type="button"
          onClick={() => {
            soundFX.click(settings.soundEnabled);
            setShowAddModal(true);
          }}
          className="w-full py-2.5 rounded-2xl border-2 border-dashed border-sky-500 bg-sky-50 hover:bg-sky-100 text-sky-700 font-extrabold text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          Thêm người chơi
        </button>

        {/* Configuration Panel */}
        <div className="bg-white/90 border-2 border-amber-200 rounded-2xl p-3.5 space-y-3">
          {/* Spy Count */}
          <div className="flex items-center justify-between">
            <div>
              <span className="font-extrabold text-slate-800 text-sm">
                Gián điệp
              </span>
              <span className="block text-[11px] font-bold text-slate-500">
                Dân thường hiện tại: {Math.max(0, civilianCount)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={settings.spyCount <= 1}
                onClick={() => {
                  soundFX.click(settings.soundEnabled);
                  updateSettings({ spyCount: settings.spyCount - 1 });
                }}
                className="w-8 h-8 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center font-black text-amber-900 disabled:opacity-40 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-6 text-center font-black text-base text-slate-900">
                {settings.spyCount}
              </span>
              <button
                type="button"
                disabled={settings.spyCount >= maxSpies || players.length < 4}
                onClick={() => {
                  soundFX.click(settings.soundEnabled);
                  updateSettings({ spyCount: settings.spyCount + 1 });
                }}
                className="w-8 h-8 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center font-black text-amber-900 disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mr. White Toggle */}
          <div className="flex items-center justify-between pt-2 border-t border-amber-100">
            <div>
              <span className="font-extrabold text-slate-800 text-sm">
                Người trắng (Mr. White)
              </span>
              {mrWhiteDisabled && (
                <span className="block text-[11px] font-bold text-amber-600">
                  Cần tối thiểu 5 người chơi
                </span>
              )}
            </div>
            <button
              type="button"
              disabled={mrWhiteDisabled}
              onClick={() => {
                soundFX.click(settings.soundEnabled);
                updateSettings({ hasMrWhite: !settings.hasMrWhite });
              }}
              className={`w-13 h-7 rounded-full p-1 transition-colors ${
                mrWhiteDisabled
                  ? 'bg-slate-200 cursor-not-allowed opacity-60'
                  : settings.hasMrWhite
                  ? 'bg-emerald-500 cursor-pointer'
                  : 'bg-slate-300 cursor-pointer'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  settings.hasMrWhite && !mrWhiteDisabled
                    ? 'translate-x-6'
                    : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Topic Selector */}
          <div className="pt-2 border-t border-amber-100 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-extrabold text-slate-800 text-sm shrink-0">
                Chủ đề
              </span>
              <div ref={topicMenuRef} className="relative flex-1 max-w-[215px]">
                <button
                  type="button"
                  onClick={() => {
                    soundFX.click(settings.soundEnabled);
                    setTopicMenuOpen((o) => !o);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border-2 border-amber-400 hover:border-emerald-500 font-bold text-sm text-amber-950 transition-colors cursor-pointer"
                >
                  <span className="truncate">
                    {settings.isCustomTopic
                      ? 'Ngẫu nhiên'
                      : settings.topic}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-amber-800 shrink-0 transition-transform ${
                      topicMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {topicMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.96 }}
                      transition={{ duration: 0.14 }}
                      className="absolute right-0 bottom-full mb-1.5 w-56 z-30 bg-amber-50 border-3 border-amber-800 rounded-2xl p-1.5 shadow-2xl space-y-1"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          handleTopicChange('__CUSTOM__');
                          setTopicMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-extrabold transition-colors cursor-pointer ${
                          settings.isCustomTopic
                            ? 'bg-emerald-500 text-white shadow-xs'
                            : 'text-amber-950 hover:bg-amber-200/70'
                        }`}
                      >
                        <span>Ngẫu nhiên</span>
                        {settings.isCustomTopic && (
                          <Check className="w-4 h-4 shrink-0" />
                        )}
                      </button>
                      {PRESET_TOPICS.map((t) => {
                        const active =
                          !settings.isCustomTopic && settings.topic === t;
                        return (
                          <button
                            key={t}
                            type="button"
                            onClick={() => {
                              handleTopicChange(t);
                              setTopicMenuOpen(false);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-extrabold transition-colors cursor-pointer ${
                              active
                                ? 'bg-emerald-500 text-white shadow-xs'
                                : 'text-amber-950 hover:bg-amber-200/70'
                            }`}
                          >
                            <span>{t}</span>
                            {active && <Check className="w-4 h-4" />}
                          </button>
                        );
                      })}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Discussion Timer Toggle & Slider */}
          <div className="pt-2 border-t border-amber-100 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-sky-600" />
                <span className="font-extrabold text-slate-800 text-sm">
                  Thời gian thảo luận
                </span>
              </div>
              <div className="flex items-center gap-2">
                {settings.timerEnabled && (
                  <span className="text-xs font-black text-sky-700 bg-sky-100 px-2 py-0.5 rounded-lg">
                    {settings.timerDuration}s
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => {
                    soundFX.click(settings.soundEnabled);
                    updateSettings({ timerEnabled: !settings.timerEnabled });
                  }}
                  className={`w-13 h-7 rounded-full p-1 transition-colors cursor-pointer ${
                    settings.timerEnabled ? 'bg-emerald-500' : 'bg-slate-300'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      settings.timerEnabled ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {settings.timerEnabled && (
              <div className="px-1">
                <input
                  type="range"
                  min={60}
                  max={180}
                  step={15}
                  value={settings.timerDuration}
                  onChange={(e) =>
                    updateSettings({ timerDuration: Number(e.target.value) })
                  }
                  className="w-full accent-rose-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-bold text-slate-400">
                  <span>60s</span>
                  <span>120s</span>
                  <span>180s</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Validation hint */}
        {!isReady && (
          <div className="flex items-center gap-2 text-xs font-bold text-rose-700 bg-rose-100 border border-rose-300 rounded-xl px-3 py-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>
              {players.length < 4
                ? `Cần tối thiểu 4 người chơi (hiện có ${players.length}).`
                : 'Số lượng Dân thường phải nhiều hơn phe Gián điệp + Người trắng.'}
            </span>
          </div>
        )}

        {/* Start Game Button */}
        <GlossyButton
          variant="green"
          size="lg"
          disabled={!isReady || isLoadingKeywords}
          onClick={() => startGame()}
        >
          {isLoadingKeywords ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              ĐANG TẠO TỪ KHÓA...
            </>
          ) : (
            'BẮT ĐẦU VÁN'
          )}
        </GlossyButton>
      </div>

      <AnimatePresence>
        {showAddModal && (
          <AddPlayerModal onClose={() => setShowAddModal(false)} />
        )}
      </AnimatePresence>
    </SkyBackground>
  );
}

