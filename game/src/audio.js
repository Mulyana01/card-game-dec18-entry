// Tiny WebAudio bleeps, synthesized live — no sound files, no network.

let ctx = null;
let muted = false;

export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }

function tone(freq, dur, type = "sine", gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* audio is decoration; never break the game for it */ }
}

export const sfx = {
  play:   () => tone(520, 0.12, "triangle", 0.10, 780),
  hit:    () => tone(160, 0.18, "sawtooth", 0.10, 70),
  shield: () => tone(340, 0.16, "sine", 0.10, 520),
  heal:   () => { tone(660, 0.14, "sine", 0.09); tone(880, 0.18, "sine", 0.09, null, 0.1); },
  draw:   () => tone(740, 0.08, "triangle", 0.07, 980),
  turn:   () => tone(440, 0.12, "triangle", 0.08, 560),
  win:    () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.24, "triangle", 0.11, null, i * 0.13)),
  lose:   () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.28, "triangle", 0.11, null, i * 0.15)),
};
