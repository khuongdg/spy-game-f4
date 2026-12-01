// Lightweight Web Audio API sound effects (no external audio files required)

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.12,
  delay = 0
) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);

  gain.gain.setValueAtTime(0.001, ctx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + delay + 0.015);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    ctx.currentTime + delay + duration
  );

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(ctx.currentTime + delay);
  osc.stop(ctx.currentTime + delay + duration + 0.02);
}

export const soundFX = {
  click(enabled: boolean) {
    if (!enabled) return;
    playTone(520, 0.07, 'triangle', 0.1);
  },
  flip(enabled: boolean) {
    if (!enabled) return;
    playTone(330, 0.09, 'sine', 0.1);
    playTone(490, 0.12, 'sine', 0.1, 0.06);
  },
  tick(enabled: boolean) {
    if (!enabled) return;
    playTone(880, 0.05, 'square', 0.04);
  },
  confirm(enabled: boolean) {
    if (!enabled) return;
    playTone(440, 0.1, 'triangle', 0.12);
    playTone(660, 0.16, 'triangle', 0.12, 0.08);
  },
  alert(enabled: boolean) {
    if (!enabled) return;
    playTone(280, 0.15, 'sawtooth', 0.08);
    playTone(220, 0.22, 'sawtooth', 0.08, 0.14);
  },
  win(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.12, 'triangle', 0.12, 0);
    playTone(659.25, 0.12, 'triangle', 0.12, 0.1);
    playTone(783.99, 0.14, 'triangle', 0.12, 0.2);
    playTone(1046.5, 0.3, 'triangle', 0.14, 0.32);
  },
};

