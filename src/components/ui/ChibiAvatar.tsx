'use client';

import React from 'react';

interface AvatarPalette {
  bg: string;
  hair: string;
  skin: string;
  shirt: string;
  accessory: 'none' | 'glasses' | 'bow' | 'cap' | 'cat' | 'beanie';
}

export const AVATAR_PALETTES: Record<number, AvatarPalette> = {
  1: { bg: '#99f6e4', hair: '#451a03', skin: '#fde68a', shirt: '#0d9488', accessory: 'none' },
  2: { bg: '#fecdd3', hair: '#7c2d12', skin: '#ffedd5', shirt: '#e11d48', accessory: 'bow' },
  3: { bg: '#fde68a', hair: '#1e293b', skin: '#fed7aa', shirt: '#2563eb', accessory: 'glasses' },
  4: { bg: '#ddd6fe', hair: '#3b0764', skin: '#ffedd5', shirt: '#7c3aed', accessory: 'none' },
  5: { bg: '#bae6fd', hair: '#78350f', skin: '#fde68a', shirt: '#0284c7', accessory: 'cap' },
  6: { bg: '#fbcfe8', hair: '#be185d', skin: '#ffedd5', shirt: '#db2777', accessory: 'cat' },
  7: { bg: '#bbf7d0', hair: '#14532d', skin: '#fed7aa', shirt: '#16a34a', accessory: 'beanie' },
  8: { bg: '#fed7aa', hair: '#b45309', skin: '#ffedd5', shirt: '#ea580c', accessory: 'glasses' },
};

export function ChibiAvatar({
  avatarId,
  size = 44,
  className = '',
}: {
  avatarId: number;
  size?: number;
  className?: string;
}) {
  const palette = AVATAR_PALETTES[avatarId] ?? AVATAR_PALETTES[1];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={`rounded-full shrink-0 border-2 border-amber-950/20 shadow-sm ${className}`}
      aria-hidden
    >
      <circle cx="32" cy="32" r="32" fill={palette.bg} />
      {/* Shoulders / Shirt */}
      <path d="M14 62 C14 47, 50 47, 50 62 Z" fill={palette.shirt} />
      {/* Hair Back */}
      <circle cx="32" cy="28" r="18" fill={palette.hair} />
      {palette.accessory === 'cat' && (
        <>
          <polygon points="15,18 20,6 27,15" fill={palette.shirt} />
          <polygon points="49,18 44,6 37,15" fill={palette.shirt} />
        </>
      )}
      {/* Face */}
      <circle cx="32" cy="31" r="15" fill={palette.skin} />
      {/* Bangs */}
      <path
        d="M17 28 C20 17, 44 17, 47 28 C42 23, 22 23, 17 28 Z"
        fill={palette.hair}
      />
      {/* Rosy cheeks */}
      <circle cx="22" cy="34" r="2.5" fill="#fb7185" opacity="0.55" />
      <circle cx="42" cy="34" r="2.5" fill="#fb7185" opacity="0.55" />
      {/* Eyes */}
      <circle cx="26" cy="31" r="2.2" fill="#1e293b" />
      <circle cx="38" cy="31" r="2.2" fill="#1e293b" />
      <circle cx="26.7" cy="30.2" r="0.7" fill="#ffffff" />
      <circle cx="38.7" cy="30.2" r="0.7" fill="#ffffff" />
      {/* Smile */}
      <path
        d="M28.5 36.5 Q32 39.5 35.5 36.5"
        fill="none"
        stroke="#7c2d12"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Accessories */}
      {palette.accessory === 'glasses' && (
        <g stroke="#1e293b" strokeWidth="1.6" fill="none">
          <circle cx="26" cy="31" r="4.5" />
          <circle cx="38" cy="31" r="4.5" />
          <line x1="30.5" y1="31" x2="33.5" y2="31" />
        </g>
      )}
      {palette.accessory === 'bow' && (
        <g fill="#f43f5e">
          <circle cx="43" cy="17" r="3.5" />
          <circle cx="47" cy="20" r="3" />
          <circle cx="43.5" cy="19" r="1.5" fill="#ffe4e6" />
        </g>
      )}
      {palette.accessory === 'cap' && (
        <g>
          <path d="M16 23 C18 11, 46 11, 48 23 Z" fill="#0369a1" />
          <rect x="14" y="21" width="36" height="4" rx="2" fill="#0ea5e9" />
        </g>
      )}
      {palette.accessory === 'beanie' && (
        <g>
          <path d="M16 24 C18 11, 46 11, 48 24 Z" fill="#15803d" />
          <circle cx="32" cy="11" r="3.5" fill="#4ade80" />
        </g>
      )}
    </svg>
  );
}

export function DetectiveMascot({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 150"
      className={`w-36 h-36 drop-shadow-lg ${className}`}
      aria-hidden
    >
      {/* Trench Coat */}
      <path
        d="M42 145 L50 96 Q80 86 110 96 L118 145 Z"
        fill="#334155"
        stroke="#0f172a"
        strokeWidth="3"
      />
      {/* Shirt & Tie */}
      <polygon points="70,94 90,94 80,122" fill="#f8fafc" />
      <polygon points="77,95 83,95 85,120 80,127 75,120" fill="#ef4444" />
      {/* Coat Lapels */}
      <polygon
        points="54,96 72,94 68,118"
        fill="#475569"
        stroke="#0f172a"
        strokeWidth="2"
      />
      <polygon
        points="106,96 88,94 92,118"
        fill="#475569"
        stroke="#0f172a"
        strokeWidth="2"
      />
      {/* Face */}
      <circle
        cx="80"
        cy="66"
        r="27"
        fill="#fed7aa"
        stroke="#0f172a"
        strokeWidth="3"
      />
      {/* Sunglasses */}
      <rect
        x="56"
        y="56"
        width="21"
        height="13"
        rx="4"
        fill="#0f172a"
      />
      <rect
        x="83"
        y="56"
        width="21"
        height="13"
        rx="4"
        fill="#0f172a"
      />
      <line x1="77" y1="61" x2="83" y2="61" stroke="#0f172a" strokeWidth="3" />
      <line x1="60" y1="59" x2="66" y2="59" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
      <line x1="87" y1="59" x2="93" y2="59" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
      {/* Smirk */}
      <path
        d="M72 79 Q82 84 90 77"
        fill="none"
        stroke="#7c2d12"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Fedora Hat */}
      <ellipse
        cx="80"
        cy="45"
        rx="44"
        ry="9"
        fill="#1e293b"
        stroke="#0f172a"
        strokeWidth="3"
      />
      <path
        d="M50 44 L56 18 Q80 12 104 18 L110 44 Z"
        fill="#334155"
        stroke="#0f172a"
        strokeWidth="3"
      />
      <path d="M52 38 Q80 43 108 38" fill="none" stroke="#ef4444" strokeWidth="5" />
    </svg>
  );
}

export function PassPhoneIllustration() {
  return (
    <svg viewBox="0 0 180 130" className="w-44 h-32 mx-auto" aria-hidden>
      {/* Curved pass arrows */}
      <path
        d="M28 50 Q45 18 76 26"
        fill="none"
        stroke="#0284c7"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="6 6"
      />
      <polygon points="78,26 68,20 71,32" fill="#0284c7" />
      <path
        d="M152 80 Q135 112 104 104"
        fill="none"
        stroke="#f97316"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="6 6"
      />
      <polygon points="102,104 112,110 109,98" fill="#f97316" />

      {/* Phone */}
      <rect
        x="62"
        y="22"
        width="56"
        height="88"
        rx="10"
        fill="#1e293b"
        stroke="#0f172a"
        strokeWidth="3"
      />
      <rect x="67" y="30" width="46" height="68" rx="5" fill="#38bdf8" />
      {/* Mystery question mark on phone */}
      <text
        x="90"
        y="74"
        textAnchor="middle"
        fontSize="34"
        fontWeight="900"
        fill="#ffffff"
      >
        ?
      </text>
      {/* Hands */}
      <circle cx="52" cy="76" r="14" fill="#fed7aa" stroke="#7c2d12" strokeWidth="2.5" />
      <circle cx="128" cy="56" r="14" fill="#fde68a" stroke="#7c2d12" strokeWidth="2.5" />
    </svg>
  );
}

export function MrWhiteGhost({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 110" className={`w-20 h-22 ${className}`} aria-hidden>
      <path
        d="M20 92 L20 46 A30 30 0 0 1 80 46 L80 92 L68 82 L56 92 L44 82 L32 92 Z"
        fill="#ffffff"
        stroke="#334155"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* Cute sunglasses / eyes */}
      <rect x="30" y="42" width="16" height="10" rx="3" fill="#0f172a" />
      <rect x="54" y="42" width="16" height="10" rx="3" fill="#0f172a" />
      <line x1="46" y1="46" x2="54" y2="46" stroke="#0f172a" strokeWidth="2.5" />
      <path
        d="M42 62 Q50 68 58 62"
        fill="none"
        stroke="#334155"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BalanceScaleIllustration() {
  return (
    <svg viewBox="0 0 140 120" className="w-32 h-28 mx-auto drop-shadow" aria-hidden>
      {/* Base */}
      <rect x="42" y="102" width="56" height="10" rx="4" fill="#b45309" stroke="#78350f" strokeWidth="2.5" />
      <rect x="66" y="24" width="8" height="80" rx="3" fill="#f59e0b" stroke="#78350f" strokeWidth="2.5" />
      {/* Beam */}
      <rect x="22" y="28" width="96" height="7" rx="3.5" fill="#fbbf24" stroke="#78350f" strokeWidth="2.5" />
      <circle cx="70" cy="24" r="7" fill="#fef08a" stroke="#78350f" strokeWidth="2.5" />
      {/* Left pan */}
      <line x1="30" y1="35" x2="18" y2="72" stroke="#78350f" strokeWidth="2" />
      <line x1="30" y1="35" x2="42" y2="72" stroke="#78350f" strokeWidth="2" />
      <path d="M14 72 Q30 86 46 72 Z" fill="#fbbf24" stroke="#78350f" strokeWidth="2.5" />
      {/* Right pan */}
      <line x1="110" y1="35" x2="98" y2="72" stroke="#78350f" strokeWidth="2" />
      <line x1="110" y1="35" x2="122" y2="72" stroke="#78350f" strokeWidth="2" />
      <path d="M94 72 Q110 86 126 72 Z" fill="#fbbf24" stroke="#78350f" strokeWidth="2.5" />
    </svg>
  );
}

