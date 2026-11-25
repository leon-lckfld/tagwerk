/* Signaltöne, direkt im Browser erzeugt (keine Audiodateien nötig). */

const SOUND_LABELS = {
  none: "Aus", bell: "Glocke", chime: "Klangspiel", gong: "Gong",
  ping: "Ping", digital: "Digital", soft: "Sanft", fanfare: "Fanfare",
};

// Jede Note: [Frequenz in Hz, Startzeit in s, Dauer in s, Wellenform, Lautstärke]
const SOUND_DEFS = {
  bell: [[880, 0, 1.8, "sine", 0.5], [1760, 0, 1.2, "sine", 0.2], [2640, 0, 0.7, "sine", 0.1]],
  chime: [[1047, 0, 0.9, "sine", 0.35], [1319, 0.18, 0.9, "sine", 0.35], [1568, 0.36, 1.2, "sine", 0.35]],
  gong: [[110, 0, 3.2, "sine", 0.6], [220, 0, 2.6, "sine", 0.35], [331, 0, 1.8, "triangle", 0.15]],
  ping: [[1320, 0, 0.6, "sine", 0.45]],
  digital: [[1000, 0, 0.12, "square", 0.12], [1000, 0.2, 0.12, "square", 0.12], [1000, 0.4, 0.12, "square", 0.12], [1400, 0.6, 0.2, "square", 0.12]],
  soft: [[523, 0, 1.6, "triangle", 0.35], [659, 0.05, 1.6, "triangle", 0.3]],
  fanfare: [[523, 0, 0.25, "triangle", 0.4], [659, 0.22, 0.25, "triangle", 0.4], [784, 0.44, 0.25, "triangle", 0.4],
    [1047, 0.66, 1.2, "triangle", 0.45], [784, 0.66, 1.2, "triangle", 0.25]],
};

let _soundCtx = null;

async function playSound(name, volume = 60) {
  const def = SOUND_DEFS[name];
  if (!def) return;
  const ctx = _soundCtx || (_soundCtx = new AudioContext());
  if (ctx.state === "suspended") { try { await ctx.resume(); } catch (e) { /* ignorieren */ } }
  const master = ctx.createGain();
  master.gain.value = Math.min(1, Math.max(0, volume / 100));
  master.connect(ctx.destination);
  const t0 = ctx.currentTime + 0.03;
  for (const [freq, at, dur, type, gain] of def) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0 + at);
    g.gain.setValueAtTime(0.0001, t0 + at);
    g.gain.exponentialRampToValueAtTime(gain, t0 + at + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur);
    o.connect(g); g.connect(master);
    o.start(t0 + at); o.stop(t0 + at + dur + 0.05);
  }
}
