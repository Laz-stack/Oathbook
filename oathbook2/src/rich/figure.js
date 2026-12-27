// Figures of the richer look: many more pictures, their own move for every weapon and every kind of magic, and dust under the feet.
import * as THREE from 'three';
import { every, wait, clock } from '../world.js';
import { Figure } from '../figures.js';
import { AT, DOWN } from './poses.js';

const run = (k, T) => (Array.isArray(T) ? T : Array(T[0]).fill(T[1])).map((s, i) => [AT[k] + i, s]), same = (n, s) => Array(n).fill(s);
const aim = w => run('aim', [...w, .06, .10, .30, .16]);   // five pictures to gather, then the throw
export const MOVES = {
  idle: { p: run('idle', same(12, .135)), loop: true }, walk: { p: run('walk', same(12, .046)), loop: true }, run: { p: run('run', same(8, .052)), loop: true }, start: { p: run('start', [.06, .06]) }, stop: { p: run('stop', [.10, .09, .08]) },
  throw: { p: aim([.10, .12, .16, .22, .30]), hit: .90 }, push: { p: aim([.05, .07, .10, .12, .18]), hit: .52 }, ward: { p: run('raise', [.10, .12, .12, .10, .22, .34, .20, .14]) }, pray: { p: run('pray', [.10, .14, .16, .34, .12, .30, .20, .12]) }, slam: { p: run('slam', [.09, .13, .18, .20, .06, .30, .22, .14]), hit: .60 },
  strike: { p: run('strike', [.05, .06, .08, .10, .13, .04, .05, .11, .10, .09, .08]), push: .42, hit: .44 }, shoot: { p: run('shoot', [.08, .09, .11, .13, .22, .07, .12, .16, .12]), hit: .63 },
  hurt: { p: run('hurtF', [.10, .12, .12, .10]), kick: 1 }, hurtB: { p: run('hurtB', [.10, .12, .12, .10]), kick: -1 }, dodge: { p: run('dodge', [.05, .08, .16, .10, .08]), side: 1 }, block: { p: run('block', [.05, .12, .16, .10]), kick: .35 },
  weak: { p: run('weak', same(8, .19)), loop: true }, fear: { p: run('fear', same(6, .10)), loop: true }, cheer: { p: run('cheer', [.10, .10, .12, .26, .16, .30, .22, .14]) },
  down: { p: [[DOWN, 1]], loop: true }, fall: { p: run('fall', [.10, .09, .07, .06, .05, .06, .08, .5]), kick: 1 }, rise: { p: run('fall', same(8, .07)).reverse() },
};
const still = matchMedia('(prefers-reduced-motion: reduce)');
export class RichFigure extends Figure {
  constructor(world, sheet, o) { super(world, sheet, o); this.now = MOVES.idle; this.rich = true; this.old = false; }
  step(dt) {
    if (!(this.stiff && this.now.loop)) this.t += dt; const m = this.now.p ? this.now : MOVES.idle, all = m.all ??= m.p.reduce((s, q) => s + q[1], 0); let t = m.loop ? this.t % all : Math.min(this.t, all - .001); for (const [pic, s] of m.p) { if (t < s) { this.pic = pic < 0 ? 0 : pic; break; } t -= s; }
    let k = 0, s = 0, x = 0; if (m.push) { const h = m.hit, T = this.t, P = m.push; k = T < h * .75 ? -.20 * Math.sin(Math.min(1, T / (h * .75)) * 1.57) : T < h + .05 ? -.20 + (P + .20) * (T - h * .75) / (h * .25 + .05) : P * Math.max(0, 1 - Math.max(0, T - h - .22) / .26); }
    if (m.kick) { const l = Math.max(0, 1 - this.t / .36), q = Math.sin(Math.min(1, this.t / .36) * Math.PI); k = -.26 * q * m.kick; if (!still.matches) s = Math.sin(this.t * 95) * .05 * l * Math.abs(m.kick); } if (m.side) { const q = Math.sin(Math.min(1, this.t / all) * Math.PI); x = .34 * q * (this.dir || 1); k = -.12 * q; }
    const y = this.root.rotation.y, c = this.u.cr.value; this.shift.set(Math.sin(y) * k + Math.cos(y) * x + c.x * s, 0, Math.cos(y) * k - Math.sin(y) * x + c.z * s); this.lift += (this.air - this.lift) * Math.min(1, dt * 5); if (this.lift > .01) this.shift.y = this.lift + Math.sin(this.t0 = (this.t0 || 0) + dt * 2.6) * .05; this.u.at.value = this.spot0.copy(this.root.position).add(this.shift); this.dark.position.set(x, .035, k);
  }
  play(name, { speed = 1, hold = false } = {}) {
    if (name === 'idle') { name = this.rest || 'idle'; if (name !== 'down' && this.now === MOVES.down) name = 'rise'; } if (this.sheet.plain && (name === 'ward' || name === 'pray' || name === 'slam')) name = 'push'; const m = MOVES[name] || MOVES.idle; if (m.loop && this.now === m) return Promise.resolve(); this.now = m; this.t = 0; this.dir = Math.random() < .5 ? -1 : 1; if (m.loop) return Promise.resolve(); const all = m.all ??= m.p.reduce((s, q) => s + q[1], 0);
    return wait(all / speed).then(() => { if (!hold && this.now === m) this.play('idle'); });
  }
  // hurt from the front or from behind
  hurt(from) { if (from) { const a = Math.atan2(from.x - this.at.x, from.z - this.at.z) - this.root.rotation.y; if (Math.cos(a) < -.2) return this.play('hurtB'); } return this.play('hurt'); }
  veil(v) { this.base = v; this.u.veil.value = Math.max(v, this.away || 0); }
  // a full turn on the spot: tails and sweeping blows
  spin(time = .55) { const y = this.root.rotation.y; every((dt, age) => { const k = Math.min(1, age / time); this.root.rotation.y = y + Math.PI * 2 * k * k * (3 - 2 * k); if (k === 1) this.root.rotation.y = y; return k < 1; }); return wait(time); }
  puff(k = 1) { this.world.nature?.kick(this.at, k * this.size, this.root.rotation.y); }
  async walk(steps, onStep) {
    if (steps.length < 2) return; const w = this.world, P = steps.map(q => this.where(q)), L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z) + (Math.abs(P[i].y - P[i - 1].y) > .5 ? .7 : 0));
    const all = L.at(-1), fast = all > 3.6, T = all * (fast ? .205 : .285) + .22, seg = s => { let i = 1; while (i < P.length - 1 && s > L[i]) i++; return [i, Math.min(1, Math.max(0, (s - L[i - 1]) / (L[i] - L[i - 1])))]; }, on = s => { const [i, k] = seg(s); return [P[i - 1].x + (P[i].x - P[i - 1].x) * k, P[i - 1].z + (P[i].z - P[i - 1].z) * k]; }, way = s => { const r = Math.min(.45, s, all - s), a = on(s - r), b = on(s + r), c = on(s); return [(a[0] + b[0] + c[0] * 2) / 4, (a[1] + b[1] + c[1] * 2) / 4]; }, turn = to => { const d = to - this.root.rotation.y; return Math.atan2(Math.sin(d), Math.cos(d)); };
    this.face(P[1], .12); this.play('start').catch(() => {}); let done = 0, foot = 0; const pace = fast ? .42 : .55;
    await new Promise(end => every((dt, age) => {
      const k = Math.min(age / T, 1), e = Math.min(.25, .16 / T), s = all * (k < e ? k * k / (2 * e) : k > 1 - e ? 1 - e - (1 - k) ** 2 / (2 * e) : k - e / 2) / (1 - e), [x, z] = way(Math.min(all, s)), [i, u] = seg(s), up = Math.abs(P[i].y - P[i - 1].y) > .5; this.at.set(x, up ? THREE.MathUtils.lerp(P[i - 1].y, P[i].y, u) + Math.sin(u * Math.PI) * .45 : w.board.height(x + w.board.w / 2, z + w.board.d / 2), z);
      if (age > .12 && age < T - .14 && this.now !== MOVES.walk && this.now !== MOVES.run) this.play(fast ? 'run' : 'walk'); if (age > T - .14 && this.now !== MOVES.stop) { this.play('stop'); if (fast) this.puff(1.4); }
      if (s > foot) { foot += pace; if (age > .05) { this.puff(fast ? .8 : .45); this.world.nature?.print(this.at, this.size, this.root.rotation.y, this.air); if (onStep) onStep(steps[done], fast); } }
      if (age > .1 && k < 1) { const f = way(Math.min(all, s + .25)); if (Math.hypot(f[0] - x, f[1] - z) > .02) this.root.rotation.y += turn(Math.atan2(f[0] - x, f[1] - z)) * (1 - Math.exp(-dt * 12)); }
      while (done < P.length - 1 && s >= L[done + 1] - .02) { done++; this.square = steps[done]; } if (k === 1) { this.at.copy(P.at(-1)); end(); return false; } return true; }));
    if (this.now === MOVES.walk || this.now === MOVES.run) this.play('stop');
  }
} void clock;
