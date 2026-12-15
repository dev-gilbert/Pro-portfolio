/**
 * Tiny synthesized UI sounds (no audio files). Off until the visitor turns them on;
 * the choice is remembered in localStorage.
 */
const KEY = "sound";
let ctx: AudioContext | null = null;
let enabled = (() => { try { return localStorage.getItem(KEY) === "on"; } catch { return false; } })();
const listeners = new Set<(on: boolean) => void>();

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

export const sound = {
  get on() { return enabled; },
  set(on: boolean) {
    enabled = on;
    try { localStorage.setItem(KEY, on ? "on" : "off"); } catch { /* ignore */ }
    listeners.forEach((f) => f(on));
    if (on) sound.chime();
  },
  subscribe(f: (on: boolean) => void) { listeners.add(f); return () => { listeners.delete(f); }; },

  /** Soft, short tick for clicks. */
  click() {
    if (!enabled) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime;
    const o = a.createOscillator(), g = a.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(1300, t);
    o.frequency.exponentialRampToValueAtTime(600, t + 0.05);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.06, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + 0.08);
  },

  /** Airy whoosh for opening/closing a case study (band-passed noise sweep). */
  whoosh(up = true) {
    if (!enabled) return;
    const a = audio(); if (!a) return;
    const t = a.currentTime, dur = 0.55;
    const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const src = a.createBufferSource(); src.buffer = buf;
    const f = a.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 0.9;
    f.frequency.setValueAtTime(up ? 300 : 2400, t);
    f.frequency.exponentialRampToValueAtTime(up ? 2400 : 300, t + dur);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + dur * 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(a.destination);
    src.start(t); src.stop(t + dur);
  },

  /** Two-note confirmation when sound is switched on. */
  chime() {
    const a = audio(); if (!a) return;
    [660, 990].forEach((hz, i) => {
      const t = a.currentTime + i * 0.09;
      const o = a.createOscillator(), g = a.createGain();
      o.type = "sine"; o.frequency.value = hz;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.07, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      o.connect(g).connect(a.destination);
      o.start(t); o.stop(t + 0.3);
    });
  },
};

/** Play a click for every press on a link or button while sound is on. */
export function installClickSounds() {
  const down = (e: PointerEvent) => { if ((e.target as Element)?.closest?.("a,button,summary,[data-cursor]")) sound.click(); };
  window.addEventListener("pointerdown", down, { passive: true });
  return () => window.removeEventListener("pointerdown", down);
}
