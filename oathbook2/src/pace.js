// Keeps the 3D picture smooth. It watches how long every picture takes. When the device cannot keep up it takes away
// what you see least, one step at a time, and it remembers for the next time how much this device can do.

// sharp: part of the full sharpness. edge: smoothing of the edges. sun, lamp: how often a second the shadows are drawn again. plain: without mist and soft focus
export const STEPS = [
  { sharp: 1, edge: 4, sun: 60, lamp: 20 },
  { sharp: .85, edge: 2, sun: 30, lamp: 15 },
  { sharp: .72, edge: 2, sun: 30, lamp: 8 },
  { sharp: .62, edge: 2, sun: 20, lamp: 5 },
  { sharp: .52, edge: 0, sun: 20, lamp: 4 },
  { sharp: .5, edge: 0, sun: 12, lamp: 3, plain: true },
];
const LAST = STEPS.length - 1, WINDOW = 40;
export class Pace {
  constructor() { this.step = 0; this.limit = 60; this.tact = 1000 / 60; this.drawn = 0; this.rec = null; this.clear(); }
  get now() { return STEPS[this.step]; }
  clear() { this.list = []; this.wait = 1500; this.strikes = 0; this.calm = 0; this.at = 0; }
  // how often this screen shows a picture: list = milliseconds between the first quiet pictures of the app
  screen(list) { const L = list.filter(v => v > 2).sort((a, b) => a - b); if (L.length > 9) this.tact = Math.min(34, L[Math.floor(L.length * .2)]); }
  // limit: the most pictures a second, from the settings (30, 60 or 120). An even step looks smoother than a fast one that stumbles
  get every() { return Math.max(1, Math.floor(1000 / this.tact / (this.limit * .95))); }
  // the picture only gets softer when it falls behind 60 (or 30): everything above 60 is a bonus and costs no beauty
  get goal() { return Math.max(this.every * this.tact, this.limit > 60 ? 1000 / 60 : 0); }
  // is it time for the next picture?
  due(now) { if (this.at && now - this.at > 0 && now - this.at < (this.every - .5) * this.tact) return false; this.at = now; return true; }
  // rec: what the app remembers of this device: { s: step that ran well, hold: how many more fights before it tries a finer one }
  start(rec, first = 0) { const r = this.rec = { s: first, hold: 1, ...rec }; if (r.hold > 0) r.hold--; else if (r.s > 0) { this.step = Math.min(LAST, r.s) - 1; this.clear(); return this.rec; } this.step = Math.min(LAST, Math.max(0, r.s)); this.clear(); return this.rec; }
  // ms: how long the last picture took. true = the step has changed
  tick(ms) {
    this.drawn++; if (!(ms > 0) || ms > 250) return false; if (this.wait > 0) { this.wait -= ms; return false; } this.list.push(ms); if (this.list.length < WINDOW) return false;
    const L = this.list.sort((a, b) => a - b), mid = L[WINDOW >> 1], late = L.filter(v => v > this.goal * 1.6).length / WINDOW, time = L.reduce((a, b) => a + b, 0); this.list = [];
    const far = mid > this.goal * 2.2, bad = mid > this.goal * 1.3 || late > .25; if (!bad) { this.strikes = 0; this.calm += time; if (this.calm > 20000 && this.rec && this.step < this.rec.s) { this.rec.s = this.step; this.news = true; } return false; }
    this.calm = 0; if (++this.strikes < 2 && !far) return false; if (this.step >= LAST) return false; this.step = Math.min(LAST, this.step + (far ? 2 : 1)); this.strikes = 0; this.wait = 600; if (this.rec) { this.rec.s = this.step; this.rec.hold = 5; this.news = true; } return true;
  }
}
export const pace = new Pace();
// measure the screen while the app is still quiet
if (typeof requestAnimationFrame === 'function' && !globalThis.oathbookTest) { const L = []; let t0 = 0; const f = t => { if (t0) L.push(t - t0); t0 = t; if (L.length < 40) requestAnimationFrame(f); else pace.screen(L); }; requestAnimationFrame(f); }
