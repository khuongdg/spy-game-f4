'use client';

import React from 'react';
import { useGameStore } from '@/store/useGameStore';
import { soundFX } from '@/lib/sound';

type ButtonVariant = 'green' | 'blue' | 'amber' | 'red' | 'teal' | 'cream';

interface GlossyButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  green:
    'bg-gradient-to-b from-emerald-400 to-green-600 border-green-800 text-white shadow-[0_5px_0_#166534] hover:brightness-105',
  blue:
    'bg-gradient-to-b from-sky-400 to-blue-600 border-blue-900 text-white shadow-[0_5px_0_#1e3a8a] hover:brightness-105',
  amber:
    'bg-gradient-to-b from-amber-300 to-orange-500 border-amber-900 text-amber-950 shadow-[0_5px_0_#78350f] hover:brightness-105',
  red:
    'bg-gradient-to-b from-rose-400 to-red-600 border-red-900 text-white shadow-[0_5px_0_#7f1d1d] hover:brightness-105',
  teal:
    'bg-gradient-to-b from-cyan-400 to-teal-600 border-teal-900 text-white shadow-[0_5px_0_#134e4a] hover:brightness-105',
  cream:
    'bg-gradient-to-b from-amber-50 to-amber-100 border-amber-800/40 text-amber-950 shadow-[0_4px_0_#b45309] hover:bg-amber-100',
};

const SIZE_CLASSES = {
  sm: 'py-2 px-4 text-sm rounded-xl border-2',
  md: 'py-3 px-5 text-base rounded-2xl border-[2.5px]',
  lg: 'py-3.5 px-6 text-lg rounded-2xl border-[3px]',
};

export function GlossyButton({
  variant = 'green',
  fullWidth = true,
  size = 'lg',
  className = '',
  disabled,
  onClick,
  children,
  ...props
}: GlossyButtonProps) {
  const soundEnabled = useGameStore((s) => s.settings.soundEnabled);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled) {
      soundFX.click(soundEnabled);
    }
    onClick?.(e);
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleClick}
      className={`relative shrink-0 overflow-hidden font-extrabold tracking-wide transition-all duration-100 select-none flex items-center justify-center gap-2 ${
        fullWidth ? 'w-full' : ''
      } ${SIZE_CLASSES[size]} ${
        disabled
          ? 'bg-slate-300 border-slate-400 text-slate-500 shadow-[0_4px_0_#94a3b8] cursor-not-allowed opacity-75'
          : `${VARIANT_CLASSES[variant]} active:translate-y-1 active:shadow-[0_1px_0_rgba(0,0,0,0.4)] cursor-pointer`
      } ${className}`}
      {...props}
    >
      {/* Top glossy highlight */}
      {!disabled && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-2 top-1 h-1/3 rounded-full bg-white/30"
        />
      )}
      <span className="relative z-10 flex items-center justify-center gap-2">
        {children}
      </span>
    </button>
  );
}

