// Figures on the map: they stand, walk, attack, cast, get hit and fall.
import * as THREE from 'three';
import { every, wait } from './world.js';
import { PPU } from './sprites.js';

// movements: [picture, seconds]. push = how far the figure jumps forward (in squares), kick = shaken by a hit
const MOVES = {
  idle: { p: [[0, .30], [1, .24], [2, .30], [3, .24]], loop: true }, walk: { p: [[4, .095], [5, .095], [6, .095], [7, .095], [8, .095], [9, .095]], loop: true },
  throw: { p: [[10, .66], [11, .24], [12, .80]] }, ward: { p: [[10, .42], [11, 1.10]] }, push: { p: [[10, .26], [11, .26], [12, .80]] },
  shoot: { p: [[20, .30], [21, .46], [22, .55]] }, strike: { p: [[13, .42], [14, .17], [15, .30]], push: .36 }, hurt: { p: [[16, .42]], kick: true }, down: { p: [[19, 1]], loop: true }, fall: { p: [[16, .24], [17, .10], [18, .10], [19, .55]], kick: true },
};
const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from)), still = matchMedia('(prefers-reduced-motion: reduce)');
export class Figure {
  constructor(world, sheet, { size = 1, ring = '#fff', offset = 0, wide = 1 } = {}) {
    this.world = world; this.size = size; this.wide = wide; this.lift = 0; this.air = 0; this.sheet = sheet; this.pic = 0; this.root = new THREE.Group(); world.scene.add(this.root); this.t = offset; this.now = MOVES.idle; this.shift = new THREE.Vector3(); this.spot0 = new THREE.Vector3();
    this.old = (sheet.cols || 20) < 23; const ringMesh = this.ring = new THREE.Mesh(new THREE.RingGeometry(.38, .43, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: ring, transparent: true, opacity: .55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); ringMesh.position.y = .045; ringMesh.scale.set(wide, 1, wide); ringMesh.renderOrder = 2; this.root.add(ringMesh);
    const dark = this.dark = new THREE.Mesh(new THREE.PlaneGeometry(1.25 * size * (sheet.shade || 1), .95 * size * (sheet.shade || 1)).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, uniforms: { k: { value: .62 } }, vertexShader: 'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 p;uniform float k;void main(){gl_FragColor=vec4(.01,.008,.02,smoothstep(1.,.15,length(p))*k);}' })); dark.position.y = .035; dark.renderOrder = 1; this.root.add(dark);
    world.sprites.add(this, sheet, size); this.stop = every(dt => { this.step(dt); return true; });
  }
  step(dt) {
    this.t += dt; const m = this.now, all = m.p.reduce((s, q) => s + q[1], 0); let t = m.loop ? this.t % all : Math.min(this.t, all - .001); for (const [pic, s] of m.p) { if (t < s) { this.pic = pic; break; } t -= s; }
    // a jump toward the enemy with the blow, and a shake when hit: only the picture moves, never the place on the map
    let k = 0, s = 0; if (m.push) { const a = m.p[0][1], T = this.t; k = T < a * .8 ? -.16 * Math.min(1, T / .2) : T < a + .06 ? -.16 + (m.push + .16) * (T - a * .8) / (a * .2 + .06) : m.push * Math.max(0, 1 - Math.max(0, T - a - .22) / .24); } if (m.kick && !still.matches) { const l = Math.max(0, 1 - this.t / .34); k = -.22 * Math.sin(Math.min(1, this.t / .34) * Math.PI); s = Math.sin(this.t * 95) * .07 * l; }
    const y = this.root.rotation.y, c = this.u.cr.value; this.shift.set(Math.sin(y) * k + c.x * s, 0, Math.cos(y) * k + c.z * s); this.lift += (this.air - this.lift) * Math.min(1, dt * 5); if (this.lift > .01) this.shift.y = this.lift + Math.sin(this.t0 = (this.t0 || 0) + dt * 2.6) * .05; this.u.at.value = this.spot0.copy(this.root.position).add(this.shift); this.dark.position.set(0, .035, k);
  }
  // plays a movement; for one-time movements the promise ends when it is finished
  play(name, { speed = 1, hold = false } = {}) {
    if (name === 'shoot' && this.old) name = 'push'; if (name === 'idle') name = this.rest || 'idle'; const m = MOVES[name]; if (m.loop && this.now === m) return Promise.resolve(); this.now = m; this.t = 0; if (m.loop) return Promise.resolve();
    return wait(m.p.reduce((s, q) => s + q[1], 0) / speed).then(() => { if (!hold && this.now === m) this.play('idle'); });
  }
  where(q) { const k = this.wide / 2; return this.world.point(q.x + k, q.y + k); }
  place(square) { this.root.position.copy(this.where(square)); this.square = square; this.step(0); }
  get at() { return this.root.position; }
  // where the staff's crystal is in the picture that you see now
  mark() { const u = this.u, [x, y] = this.sheet.tip?.[this.see ?? 1][this.pic] ?? [0, 34], k = this.size / PPU, up = y * k / Math.max(.45, u.pit.value.y); return this.spot0.clone().addScaledVector(u.cr.value, x * k * u.grow.value * u.cell.value.z).setY(this.at.y + this.lift + up * u.grow.value); }
  face(p, time = .16) { const to = Math.atan2(p.x - this.at.x, p.z - this.at.z), from = this.root.rotation.y, d = turnTo(from, to); every((dt, age) => { const k = Math.min(age / time, 1); this.root.rotation.y = from + d * k * (2 - k); return k < 1; }); return wait(time); }
  // walks through all squares in one flowing move: rounded corners, steady speed, soft turns
  async walk(steps, onStep) {
    if (steps.length < 2) return; const w = this.world, P = steps.map(q => this.where(q)), L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].z - P[i - 1].z) + (Math.abs(P[i].y - P[i - 1].y) > .5 ? .7 : 0));
    const all = L.at(-1), T = all * .29 + .16, seg = s => { let i = 1; while (i < P.length - 1 && s > L[i]) i++; return [i, Math.min(1, Math.max(0, (s - L[i - 1]) / (L[i] - L[i - 1])))]; }, on = s => { const [i, k] = seg(s); return [P[i - 1].x + (P[i].x - P[i - 1].x) * k, P[i - 1].z + (P[i].z - P[i - 1].z) * k]; }, way = s => { const r = Math.min(.42, s, all - s), a = on(s - r), b = on(s + r), c = on(s); return [(a[0] + b[0] + c[0] * 2) / 4, (a[1] + b[1] + c[1] * 2) / 4]; };
    this.face(P[1], .12); this.play('walk'); let done = 0;
    await new Promise(end => every((dt, age) => {
      const k = Math.min(age / T, 1), e = .12, s = all * (k < e ? k * k / (2 * e) : k > 1 - e ? 1 - e - (1 - k) ** 2 / (2 * e) : k - e / 2) / (1 - e), [x, z] = way(Math.min(all, s)), [i, u] = seg(s), up = Math.abs(P[i].y - P[i - 1].y) > .5; this.at.set(x, up ? THREE.MathUtils.lerp(P[i - 1].y, P[i].y, u) + Math.sin(u * Math.PI) * .45 : w.board.height(x + w.board.w / 2, z + w.board.d / 2), z);
      if (age > .1 && k < 1) { const f = way(Math.min(all, s + .2)), to = Math.atan2(f[0] - x, f[1] - z); if (Math.hypot(f[0] - x, f[1] - z) > .02) this.root.rotation.y += turnTo(this.root.rotation.y, to) * (1 - Math.exp(-dt * 12)); }
      while (done < P.length - 1 && s >= L[done + 1] - .02) { done++; this.square = steps[done]; onStep?.(steps[done]); } if (k === 1) { this.at.copy(P.at(-1)); end(); return false; } return true; }));
    this.play('idle');
  }
  flash(color = '#ff5533', time = .42) { const c = new THREE.Color(color), h = this.u.hot.value; every((dt, age) => { const k = Math.max(0, 1 - age / time); h.set(c.r, c.g, c.b, k * 1.6); return k > 0; }); }
  char(to = 1) { const b = this.u.burn, from = b.value; every((dt, age) => { b.value = from + (to - from) * Math.min(age / .4, 1); return age < .4; }); }
  slide(square, time = .28) { const from = this.at.clone(), to = this.where(square); this.square = square; every((dt, age) => { const k = Math.min(age / time, 1); this.at.lerpVectors(from, to, k * (2 - k)); this.at.y += Math.sin(k * Math.PI) * .12; return k < 1; }); return wait(time); }
  scaleTo(v) { if (this.big === v) return; const g = this.u.grow, a = g.value; this.big = v; every((dt, age) => { const k = Math.min(1, age / .5); g.value = a + (v - a) * k * (2 - k); return k < 1; }); }
  veil(v) { this.u.veil.value = v; }
  stand() { this.u.gone.value = 0; this.card.visible = this.shade.visible = true; this.ring.visible = true; this.dark.material.uniforms.k.value = .62; }
  // a beaten enemy breaks up into glowing pixels
  vanish(time = .9) { this.ring.visible = false; const d = this.dark.material.uniforms.k; every((dt, age) => { const k = Math.min(age / time, 1); this.u.gone.value = k * 1.05; d.value = .62 * (1 - k); if (k === 1) this.card.visible = this.shade.visible = false; return k < 1; }); return wait(time); }
  // Mage Armor: a thin shining line around the figure that stays
  shell() { this.shellMat ??= { on: this.u.ward, sweep: this.u.sweep }; }
  unshell() { this.shellMat = null; this.u.ward.value = 0; this.u.sweep.value = -9; }
  remove() { this.stop(); this.world.sprites.remove(this); this.root.removeFromParent(); }
}
