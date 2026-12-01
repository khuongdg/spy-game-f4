'use client';

import React from 'react';

function CartoonCloud({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 80"
      className={className}
      fill="none"
      aria-hidden
    >
      <path
        d="M36 68 H146 C161 68 172 57 172 44 C172 32 163 22 150 21 C146 9 134 2 120 2 C108 2 98 8 92 17 C86 12 78 9 69 9 C52 9 38 22 37 38 C24 39 14 48 14 54 C14 62 24 68 36 68 Z"
        fill="white"
        fillOpacity="0.88"
      />
      <path
        d="M28 68 H152 C164 68 172 60 172 50 C166 56 155 60 142 60 H36 C25 60 18 57 14 53 C14 62 20 68 28 68 Z"
        fill="#e0f2fe"
        fillOpacity="0.7"
      />
    </svg>
  );
}

function FlyingBird({
  color = '#1e293b',
  sizeClass = 'w-9 h-7',
  flapSpeed = '0.48s',
}: {
  color?: string;
  sizeClass?: string;
  flapSpeed?: string;
}) {
  return (
    <svg viewBox="0 0 48 32" className={sizeClass} fill="none" aria-hidden>
      <g
        style={{
          transformOrigin: '24px 18px',
          animation: `wingFlap ${flapSpeed} ease-in-out infinite`,
        }}
      >
        <path
          d="M4 16 Q14 4 24 17 Q34 4 44 16"
          stroke={color}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function SkyBackground({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-dvh w-full overflow-hidden bg-gradient-to-b from-sky-400 via-sky-300 to-amber-100 flex flex-col items-center justify-center p-3 sm:p-5">
      {/* Warm Cartoon Sun */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-8 -right-8 w-40 h-40 rounded-full bg-amber-300/45 blur-md"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-4 right-6 w-20 h-20 rounded-full bg-gradient-to-br from-yellow-200 to-amber-400 shadow-[0_0_40px_rgba(251,191,36,0.75)] opacity-90"
      />

      {/* Drifting Fluffy Clouds */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-[6%] left-0 w-44 opacity-90"
        style={{ animation: 'cloudDrift 38s linear infinite', animationDelay: '-8s' }}
      >
        <CartoonCloud className="w-full h-auto drop-shadow-sm" />
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute top-[16%] left-0 w-32 opacity-75"
        style={{ animation: 'cloudDrift 52s linear infinite', animationDelay: '-26s' }}
      >
        <CartoonCloud className="w-full h-auto" />
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute top-[28%] left-0 w-52 opacity-80"
        style={{ animation: 'cloudDrift 44s linear infinite', animationDelay: '-18s' }}
      >
        <CartoonCloud className="w-full h-auto drop-shadow-sm" />
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute bottom-[22%] left-0 w-36 opacity-65"
        style={{ animation: 'cloudDrift 48s linear infinite', animationDelay: '-34s' }}
      >
        <CartoonCloud className="w-full h-auto" />
      </div>

      {/* Flying Birds */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-[12%] left-0"
        style={{ animation: 'birdFlyRight 18s linear infinite', animationDelay: '-3s' }}
      >
        <FlyingBird color="#0f172a" sizeClass="w-8 h-6 opacity-75" flapSpeed="0.45s" />
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute top-[18%] left-0"
        style={{ animation: 'birdFlyRight 21s linear infinite', animationDelay: '-6s' }}
      >
        <FlyingBird color="#1e3a8a" sizeClass="w-6 h-5 opacity-65" flapSpeed="0.38s" />
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute top-[24%] left-0"
        style={{ animation: 'birdFlyLeft 24s linear infinite', animationDelay: '-11s' }}
      >
        <FlyingBird color="#334155" sizeClass="w-7 h-5 opacity-70" flapSpeed="0.52s" />
      </div>

      <div
        aria-hidden
        className="pointer-events-none absolute top-[9%] left-0"
        style={{ animation: 'birdFlyLeft 28s linear infinite', animationDelay: '-19s' }}
      >
        <FlyingBird color="#0f172a" sizeClass="w-5 h-4 opacity-55" flapSpeed="0.42s" />
      </div>

      {/* Soft Rolling Cloud Bank at Bottom */}
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-10 -left-12 w-72 h-28 bg-white/60 rounded-full blur-[1px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-12 left-1/3 w-80 h-28 bg-white/55 rounded-full blur-[1px]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-10 -right-12 w-72 h-28 bg-white/60 rounded-full blur-[1px]"
      />

      <div className="relative z-10 w-full max-w-md flex flex-col">
        {children}
      </div>
    </div>
  );
}
