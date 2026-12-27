// The living place: birds, butterflies, small animals that run away, falling leaves, pollen, smoke over the fire, dust and rings under the feet.
import * as THREE from 'three';
import { clock } from '../world.js';
import { Bits } from './bits.js';
import { bend, push, blow } from './wind.js';
import { Mirror, drip, flow } from './water.js';
import { marks, age, wipe } from './scenery.js';
import { Q } from './rich.js';

const rnd = (a, b) => a + Math.random() * (b - a), V = (x, y, z) => new THREE.Vector3(x, y, z);
// tiny pictures, one letter = one pixel
const ART = {
  rabbit: ['........', '....aa..', '....ab..', '.bbbbbb.', 'cbbbbkb.', '.bbbbb..', '.b.b.b..'], rabbit2: ['.....aa.', '....abb.', '..bbbbkb', 'cbbbbbb.', '.bbbb...', 'b....b..', '........'],
  bird: ['........', '........', '.....dd.', '..dddkde', '.dfddd..', 'dd.dd...', '...e....'], bird1: ['..d.....', '..dd....', '..ddddd.', 'dddddkde', '..ddff..', '........', '........'], bird2: ['........', '........', '...dddd.', 'dddddkde', '..dddf..', '..dd....', '..d.....'],
  fly1: ['g...g', 'gg.gg', '.gkg.', '.g.g.'], fly2: ['..g..', '..gg.', '..kg.', '..g..'], squirrel: ['.hh.....', 'hhh..h..', 'hh..hkh.', 'hh.hhh..', '.hhhhi..', '..hhh...', '..h.h...'], squirrel2: ['........', 'hhh...h.', '.hhhhhkh', '...hhhh.', '..h...h.', '........', '........'],
};
const INK = { a: '#d8a89a', b: '#b8977a', c: '#f4ece0', d: '#4a5a78', e: '#e0a040', f: '#d8c8b0', g: '#ffffff', h: '#a8602c', i: '#f0dcc0', k: '#16121c' }, TINT = ['#ffd84a', '#7ab8ff', '#ff8a5a', '#ffffff', '#c89aff'], BIRDS = ['#ffffff', '#ff9a80', '#b8c8ff'];
const cache = {}, pic = n => cache[n] ??= (() => { const L = ART[n], c = Object.assign(document.createElement('canvas'), { width: L[0].length, height: L.length }), g = c.getContext('2d'); L.forEach((r, y) => [...r].forEach((k, x) => { if (INK[k]) { g.fillStyle = INK[k]; g.fillRect(x, y, 1, 1); } })); const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; t.big = [c.width / 42, c.height / 42]; return t; })();

export class Nature {
  constructor(world) {
    this.w = world; this.bits = new Bits(world); this.t = {}; this.pets = []; wipe(); for (const b of bend.blast.value) b.z = 9; const T = world.land.T, out = !T.in, wood = ['forest', 'road', 'village', 'swamp'].includes(world.data.theme || 'forest'); this.out = out; this.wood = wood; this.wetMap = world.data.plan.some(r => r.includes('w'));
    if (out && wood) { for (let i = 0; i < 3; i++) this.pet('rabbit', 'rabbit2'); for (let i = 0; i < 2; i++) this.pet('squirrel', 'squirrel2'); for (let i = 0; i < 5; i++) this.pet('bird', 'bird1', 'bird2'); for (let i = 0; i < 9; i++) this.pet('fly1', 'fly2'); this.flock = Array.from({ length: 9 }, () => this.make('bird1', 1.5)); this.flockT = -8; }
    if (Q().mirror && this.wetMap) this.mirror = new Mirror(world, world.land.waterY);
  }
  make(n, k = 1) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: pic(n), alphaTest: .5, transparent: false })); const [a, b] = m.material.map.big; m.k = k * 1.25; m.scale.set(a * m.k, b * m.k, 1); m.center.set(.5, 0); this.w.scene.add(m); m.tint = new THREE.Color('#fff'); return m; }
  show(m, n, dir) { if (m.was !== n + dir) { m.was = n + dir; const t = m.pics?.[n + dir] ?? ((m.pics ??= {})[n + dir] = (() => { const q = pic(n).clone(); q.big = pic(n).big; q.wrapS = THREE.RepeatWrapping; if (dir < 0) { q.repeat.x = -1; q.offset.x = 1; } return q; })()); m.material.map = t; m.scale.set(t.big[0] * m.k, t.big[1] * m.k, 1); } }
  spot() { const { w, d } = this.w.board, L = this.w.land; for (let i = 0; i < 40; i++) { const x = rnd(-2.5, w + 2.5), y = rnd(-2.5, d + 2.5), a = Math.floor(x), b = Math.floor(y); if (L.look(L.wet, x, y) > .08 || L.lake(x, y) > .1 || this.w.board.inside(a, b) && !this.w.board.free(a, b)) continue; return [x, y]; } return [-3, -3]; }
  pet(...n) { const m = this.make(n[0], n[0] === 'fly1' ? .8 : 1), [x, y] = this.spot(); m.n = n; m.x = x; m.y = y; m.z = 0; m.next = rnd(0, 5); m.mode = 'sit'; m.dir = 1; if (n[0] === 'fly1') { m.tint.set(TINT[Math.floor(rnd(0, 5))]); m.s = rnd(0, 99); } if (n[0] === 'bird') m.tint.set(BIRDS[Math.floor(rnd(0, 3))]); this.pets.push(m); }
  ground(x, y) { return this.w.land.h(x, y); }
  put(m) { const { w, d } = this.w.board; m.position.set(m.x - w / 2, this.ground(m.x, m.y) + m.z, m.y - d / 2); }
  animals(dt) {
    const W = this.w, { w, d } = W.board, t = clock.t, folk = W.sprites.list, L = W.look, night = W.night, K = night ? .34 : .95, base = this.base ??= new THREE.Color(); base.set(L.sun).lerp(new THREE.Color(L.up), night ? .7 : .25).multiplyScalar(K * (1 - .6 * W.act.k)); const rain = ['rain', 'storm'].includes(W.sky4?.kind);
    for (const m of this.pets) {
      m.material.color.copy(m.tint).multiply(base); const k = m.n[0]; if (k === 'fly1') { m.visible = !night && !rain; m.s += dt; m.x += Math.sin(m.s * .7 + m.k) * dt * .7; m.y += Math.cos(m.s * .53) * dt * .7; m.z = .55 + .3 * Math.sin(m.s * 2.1) + .15 * Math.sin(m.s * 5.3); m.x = Math.max(-2, Math.min(w + 2, m.x)); m.y = Math.max(-2, Math.min(d + 2, m.y)); this.show(m, Math.floor(m.s * 9) % 2 ? 'fly1' : 'fly2', 1); this.put(m); continue; }
      let near = null, best = 2.3; for (const f of folk) { if (!f.card.visible) continue; const q = Math.hypot(f.at.x + w / 2 - m.x, f.at.z + d / 2 - m.y); if (q < best) { best = q; near = f; } } const b = bend.blast.value.find(b => b.z < .8 && b.w > .5 && Math.hypot(b.x + w / 2 - m.x, b.y + d / 2 - m.y) < 9); if ((near || b) && m.mode !== 'run') { const cx = near ? near.at.x : b.x, cz = near ? near.at.z : b.y, a = Math.atan2(m.y - cz - d / 2, m.x - cx - w / 2) + rnd(-.5, .5), l = b ? 9 : rnd(4, 6); m.mode = 'run'; m.a = a; m.left = l; m.up = k === 'bird'; m.tz = rnd(3, 5); }
      m.next -= dt; if (m.mode === 'sit') { if (m.next < 0) { m.next = rnd(.8, 4); m.mode = 'hop'; m.a = rnd(0, 6.283); m.left = rnd(.25, .8); } this.show(m, k, m.dir); m.z = k === 'bird' && Math.sin(t * 7 + m.x * 9) > .9 ? .02 : 0; }
      if (m.mode !== 'sit') { const v = (m.mode === 'run' ? (m.up ? 4.4 : 3.6) : 1.1) * dt, nx = m.x + Math.cos(m.a) * v, ny = m.y + Math.sin(m.a) * v, D = this.w.land; if (!m.up && (D.look(D.wet, nx, ny) > .25 || Math.max(-nx, -ny, nx - w, ny - d) > 9)) { m.a += 1.7; } else { m.x = nx; m.y = ny; } m.left -= v; const s = W.view.yaw, side = Math.cos(m.a) * Math.cos(s) - Math.sin(m.a) * Math.sin(s); if (Math.abs(side) > .15) m.dir = side > 0 ? 1 : -1; if (m.up) { m.z += (m.tz - m.z) * dt * 1.6; this.show(m, Math.floor(t * 11) % 2 ? 'bird1' : 'bird2', m.dir); } else { m.z = Math.abs(Math.sin(t * 13 + m.k)) * (m.mode === 'run' ? .20 : .10); this.show(m, m.z > .07 ? m.n[1] : k, m.dir); }
        if (m.left < 0) { if (m.up) { m.tz -= dt * 3; m.left = 0; if (m.z < .12) { m.mode = 'sit'; m.up = false; m.next = rnd(1, 4); if (Math.max(-m.x, -m.y, m.x - w, m.y - d) > 5) [m.x, m.y] = this.spot(); } } else { m.mode = 'sit'; m.next = rnd(.6, 4); } } } this.put(m);
    }
    if (this.flock) { this.flockT += dt; if (this.flockT > 26) { this.flockT = 0; this.flockY = rnd(-6, 10); this.flockH = rnd(6.5, 9); } const T = this.flockT; this.flock.forEach((m, i) => { m.visible = !night && T > 0 && T < 14; if (!m.visible) return; const r = (i + 1) >> 1, s = i % 2 ? 1 : -1; m.position.set(-22 + T * 3.4 - r * .75, this.flockH + Math.sin(T * 1.3 + i) * .15, this.flockY - 12 + s * r * .55 + T * .3); m.material.color.copy(base).multiplyScalar(.55); this.show(m, Math.floor(T * 6 + i * .7) % 2 ? 'bird1' : 'bird2', 1); }); }
  }
  // a foot on the ground: dust on earth, small green bits in the grass, rings in the water
  kick(at, k = 1, yaw = 0) {
    const W = this.w, { w, d } = W.board, x = at.x + w / 2, y = at.z + d / 2, L = W.land, p = V(at.x, at.y + .04, at.z), back = V(-Math.sin(yaw), .5, -Math.cos(yaw)); if (L.look(L.wet, x, y) > .3) { drip(at.x, at.z, Math.min(1.3, k)); this.bits.throw('drop', 7 * k, { at: V(at.x, L.waterY + .05, at.z), speed: [.8, 2], up: .5, life: [.3, .5], size: [.025, .05], gravity: 7, color: '#cfeaf2' }); return 'water'; }
    const [e, s] = L.earth(x, y), th = W.data.theme || 'forest', c = th === 'snow' ? '#eef4fb' : th === 'desert' ? '#e0c090' : L.T.in ? '#8a8694' : '#a88e68', hard = s > .1; this.bits.throw('puff', (hard || e > .1 ? 3 : 1.4) * k, { at: p, dir: back, cone: .6, speed: [.3, .9], life: [.4, .8], size: [.05, .10], to: 2.4, color: c, end: c, gravity: -.2, drag: 3, must: 1 }); if (e < .1 && !hard && !L.T.in && th !== 'snow') this.bits.throw('leaf', 3 * k, { at: p, dir: back, cone: .9, speed: [.7, 1.8], life: [.4, .9], size: [.025, .045], color: '#7f9234', end: '#4d6a26', gravity: 4, spin: [2, 8] }); return hard ? 'stone' : e > .1 ? 'earth' : L.T.in ? 'stone' : 'grass';
  }
  every(k, s, dt) { this.t[k] = (this.t[k] ?? Math.random() * s) + dt; if (this.t[k] < s) return false; this.t[k] %= s; return true; }
  // called for every picture
  frame(dt) {
    const W = this.w, B = this.bits, at = W.view.at, night = W.night, kind = W.sky4?.kind || 'clear', wind = kind === 'wind' || kind === 'storm' ? 2.6 : 1; bend.wind.value += (wind - bend.wind.value) * Math.min(1, dt); blow(dt); flow(dt); age(dt); const F = bend.folk.value, L = W.sprites.list; for (let i = 0; i < 10; i++) { const f = L[i]; if (f?.card.visible) F[i].set(f.spot0.x, f.at.y + f.lift, f.spot0.z, .62 + .22 * (f.size || 1)); else F[i].set(0, -50, 0, 0); }
    if (W.quiet && !globalThis.oathbookFull) return; this.animals(dt); const over = (r, h) => V(at.x + rnd(-r, r), at.y + h, at.z + rnd(-r, r));
    if (this.wood && this.every('leaf', .16 / wind, dt)) { const c = Math.random() < .5 ? '#c9a23a' : Math.random() < .5 ? '#8a9a3a' : '#b8682a'; B.throw('leaf', 1, { must: 1, at: over(8, rnd(3, 5.5)), speed: .2, life: [5, 8], size: [.045, .075], color: c, gravity: .7, drag: 1.4, turb: .45, wind: 1.6 * wind, spin: [.5, 2] }); }
    if (this.out && !night && kind === 'clear' && this.every('pollen', .07, dt)) B.throw('dot', 1, { must: 1, at: over(7, rnd(.3, 3)), speed: .05, life: [4, 7], size: [.018, .035], color: '#fff0b8', heat: .8, gravity: -.01, turb: .5, wind: .8 });
    if (W.campAt) { if (this.every('smoke', .24, dt)) B.throw('puff', 1, { must: 1, at: W.campAt.clone().setY(W.campAt.y + .95), spread: .08, dir: V(.2, 1, 0), cone: .15, speed: [.5, .8], life: [2.6, 3.8], size: [.10, .15], to: 3.4, color: '#4a4650', end: '#77737c', gravity: -.12, drag: .5, turb: .16, wind: .9, floor: false }); if (this.every('ember', .13, dt)) B.throw('dot', 1, { must: 1, at: W.campAt.clone().setY(W.campAt.y + .5), spread: .12, dir: V(.1, 1, 0), cone: .35, speed: [.7, 1.6], life: [1.2, 2.6], size: [.025, .045], color: '#ffb04a', end: '#ff4a12', heat: 1.6, gravity: -.25, turb: .35, wind: .8, floor: false }); }
    for (const [v, k] of W.land.fires || []) if (this.every('f' + v.x + v.z, .3, dt)) B.throw('dot', 1, { must: 1, at: v, spread: .06, dir: V(0, 1, 0), cone: .4, speed: [.4, 1], life: [.8, 1.6], size: [.02 * k + .015, .03 * k + .02], color: '#ffb04a', end: '#ff4a12', heat: 1.5, gravity: -.2, turb: .2, floor: false });
    if (this.wetMap && this.every('fish', rnd(2.5, 5), dt)) { const { w, d } = W.board; for (let i = 0; i < 20; i++) { const x = rnd(0, w), y = rnd(-8, d); if (W.land.look(W.land.wet, x, y) > .7 || W.land.lake(x, y) > .8) { drip(x - w / 2, y - d / 2, .7); if (Math.random() < .3) B.throw('drop', 6, { at: V(x - w / 2, W.land.waterY + .05, y - d / 2), speed: [.8, 1.8], up: .6, life: [.3, .5], size: [.025, .04], gravity: 7, color: '#d8f0f6' }); break; } } }
    if (this.wetMap && ['rain', 'storm'].includes(kind) && this.every('rain', .12, dt)) { const { w, d } = W.board, x = rnd(0, w), y = rnd(0, d); if (W.land.look(W.land.wet, x, y) > .5) drip(x - w / 2, y - d / 2, .5); }
    B.frame();
  }
  // just before the picture is drawn
  draw() { const W = this.w, U = W.uWater, L = W.look; U.sunD.value.copy(W.sunDir); U.sunC.value.copy(W.sun.color).multiplyScalar(W.sun.intensity * .5); U.eye.value.copy(W.camera.position); U.fP.value.copy(W.flash.position); U.fC.value.copy(W.flash.color).multiplyScalar(W.flash.intensity * .08); U.sky.value.set(L.sky[1]).multiplyScalar(1 - .6 * W.act.k); if (W.land.farU) W.land.farU.uT.value = clock.t; this.mirror?.render([W.land.water, W.leaves4, ...(W.land.low || []), this.bits.mesh]); }
  blast(at, power) { push(at, power); const { w, d } = this.w.board; void w; void d; for (let i = 0; i < 3; i++) if (this.wetMap) drip(at.x + rnd(-3, 3), at.z + rnd(-3, 3), .8 * power); }
  dispose() { this.bits.mesh.geometry.dispose(); this.bits.mesh.material.dispose(); this.mirror?.dispose(); for (const m of [...this.pets, ...(this.flock || [])]) m.material.dispose(); }
}
export { marks };
