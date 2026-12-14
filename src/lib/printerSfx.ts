// Pure Web Audio API synthesized micro-SFX for tactile thermal receipt printer feel
// Zero external audio files, zero copyright risk, safe no-op in headless test runners.

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedCtx) {
    try {
      sharedCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function playRegisterClick(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.035);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  } catch {
    // Ignore audio errors
  }
}

export function playThermalPrintStart(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    // Subtle stepper-motor thermal feed pulses ("bzz-bzz-bzz")
    for (let i = 0; i < 5; i++) {
      const t = now + i * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(190 + (i % 2) * 35, t);
      osc.frequency.linearRampToValueAtTime(245, t + 0.05);

      gain.gain.setValueAtTime(0.035, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.06);
    }
  } catch {
    // Ignore audio errors
  }
}

export function playTearAndStamp(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    // 1. Crisp paper tear white-noise burst (0.0s -> 0.11s)
    const bufferSize = Math.floor(ctx.sampleRate * 0.11);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(2400, now);
    bandpass.Q.setValueAtTime(1.1, now);

    const tearGain = ctx.createGain();
    tearGain.gain.setValueAtTime(0.09, now);
    tearGain.gain.exponentialRampToValueAtTime(0.002, now + 0.11);

    noise.connect(bandpass);
    bandpass.connect(tearGain);
    tearGain.connect(ctx.destination);
    noise.start(now);

    // 2. Satisfying rubber stamp thud + cash drawer bell chime (0.13s)
    const stampTime = now + 0.13;
    const thudOsc = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thudOsc.type = 'sine';
    thudOsc.frequency.setValueAtTime(150, stampTime);
    thudOsc.frequency.exponentialRampToValueAtTime(48, stampTime + 0.09);
    thudGain.gain.setValueAtTime(0.14, stampTime);
    thudGain.gain.exponentialRampToValueAtTime(0.001, stampTime + 0.1);
    thudOsc.connect(thudGain);
    thudGain.connect(ctx.destination);
    thudOsc.start(stampTime);
    thudOsc.stop(stampTime + 0.11);

    const bellOsc = ctx.createOscillator();
    const bellGain = ctx.createGain();
    bellOsc.type = 'sine';
    bellOsc.frequency.setValueAtTime(1568, stampTime + 0.02); // G6 subtle register ding
    bellGain.gain.setValueAtTime(0.045, stampTime + 0.02);
    bellGain.gain.exponentialRampToValueAtTime(0.0008, stampTime + 0.32);
    bellOsc.connect(bellGain);
    bellGain.connect(ctx.destination);
    bellOsc.start(stampTime + 0.02);
    bellOsc.stop(stampTime + 0.34);
  } catch {
    // Ignore audio errors
  }
}
