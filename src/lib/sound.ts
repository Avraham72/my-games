// Short synthesized beeps (Web Audio) - no sound files, works offline.
let ctx: AudioContext | null = null;

/** iPhone only lets sound start from a tap: main.tsx calls this on the first touch, so later beeps from timers play. */
export function unlockAudio() {
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
  } catch {
    /* no audio */
  }
}

export function tone(freq: number, ms = 180, type: OscillatorType = "sine", volume = 0.18) {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + ms / 1000);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + ms / 1000 + 0.02);
  } catch {
    /* no audio on this device: play silently */
  }
}

export const sounds = {
  good: () => tone(880, 120, "triangle"),
  bad: () => tone(140, 300, "sawtooth", 0.12),
  click: () => tone(520, 50, "square", 0.06),
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 160, "triangle"), i * 110)),
};
