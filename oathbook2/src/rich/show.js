// What hits look like: sparks, dust and the marks of blades, teeth, claws, tails and wings. Spells are in pixcast.js.
import * as THREE from 'three';
import { wait, every } from '../world.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = (a, b) => a + Math.random() * (b - a), T = Math.PI * 2, UP = V(0, 1, 0), mid = f => f.at.clone().setY(f.at.y + f.lift + .62 * f.size), feet = f => f.at.clone().setY(f.at.y + f.lift + .05);

export class Show {
  constructor(S) { Object.assign(this, S); this.n = S.world.nature; this.b = this.n.bits; }   // world, fx, spells, sound
  cue() {}   // the battle listens here to move the camera: fly, hit
  glow(at, color, power, life) { this.fx.light(at, color, power, life); }
  // keeps throwing something for a while
  keep(time, gap, f) { let t = gap; every((dt, age) => { if (age > time) return false; t += dt; while (t > gap) { t -= gap; f(1 - age / time); } return true; }); }
  dustRing(at, r, k = 1, color = '#a08c72') { const g = at.clone(); this.b.throw('puff', 26 * k, { at: g, from: (i, p, n) => { const a = i / n * T; p.set(g.x + Math.cos(a) * r * .3, g.y + .08, g.z + Math.sin(a) * r * .3); }, out: g, speed: [r * 1.6, r * 2.6], up: [.2, .7], life: [.7, 1.4], size: [.12, .20], to: 3, color, gravity: -.1, drag: 2.6 }); }
  // ---- hits
  strike(A, X, { kind = 'slashing', hit = true, crit = false, armored = false, color } = {}) {
    const p = mid(X), d = p.clone().sub(mid(A)).setY(0).normalize(), side = V(-d.z, 0, d.x), k = crit ? 2 : 1, b = this.b, spot = p.clone().addScaledVector(d, -.22 * X.size); if (!hit) { b.throw('streak', 8, { at: spot, dir: side.clone().add(d), cone: .25, speed: [2, 4], life: [.12, .25], size: [.05, .09], color: '#dfe6f2', floor: false }); return; }
    const hot = armored ? '#d8f0ff' : '#fff0c0', deep = color || (armored ? '#5ab0ff' : '#ff9a3a'); this.glow(spot, deep, crit ? 1.6 : 3, crit ? .08 : .2); b.throw('ring', 1, { must: 1, at: spot, life: .2, size: .12, to: 5, color: hot, floor: false });
    if (kind === 'piercing') { b.throw('streak', 26 * k, { at: spot, dir: d, cone: .16, speed: [4, 9], life: [.18, .40], size: [.05, .10], color: hot, end: deep, drag: 3, gravity: 2 }); b.throw('streak', 12 * k, { at: spot, dir: d.clone().negate(), cone: .55, speed: [1.5, 4], life: [.2, .4], size: [.04, .07], color: hot, end: deep, gravity: 5 }); b.throw('star', 3 * k, { must: 1, at: spot, life: [.18, .3], size: [.25, .42], to: .3, color: hot, floor: false }); }
    else if (kind === 'bludgeoning') { b.throw('rock', 12 * k, { at: feet(X), disc: .35, speed: [1.4, 3], up: .5, life: [.7, 1.2], size: [.035, .075], color: '#6a5a4a', end: '#000', gravity: 8, spin: [3, 9] }); b.throw('streak', 16 * k, { at: spot, speed: [2, 5], life: [.16, .34], size: [.06, .10], color: hot, end: deep, drag: 4 }); b.throw('star', 5 * k, { must: 1, at: spot, spread: .16, life: [.2, .35], size: [.22, .40], to: .4, color: hot, floor: false }); this.dustRing(feet(X), .9 * k, .7); this.n.blast(X.at, .25 * k); }
    else { const L = side.clone().add(V(0, .55, 0)); b.throw('streak', 34 * k, { at: spot, from: (i, q, n) => q.copy(spot).addScaledVector(L, (i / n - .5) * .8), dir: L.clone().addScaledVector(d, .8), cone: .32, speed: [2.5, 7], life: [.18, .45], size: [.05, .10], color: hot, end: deep, drag: 2.5, gravity: 4 }); b.throw('star', 2, { must: 1, at: spot, life: [.12, .2], size: [.25, .4], to: .3, color: hot, floor: false }); }
    b.throw('puff', 7 * k, { at: spot, spread: .12, dir: d, cone: .6, speed: [.5, 1.4], life: [.35, .7], size: [.08, .14], to: 2.2, color: '#b8a890', drag: 3 }); if (crit) { b.throw('dot', 40, { at: spot, spread: .25, speed: [2, 6], life: [.4, .9], size: [.03, .06], color: '#ffd890', end: deep, heat: 1.2, gravity: 3, drag: 1.5 }); this.dustRing(feet(X), 1.4, 1); this.n.blast(X.at, .6); }
  }
  // teeth, claws, tails, wings and long arms each leave their own picture in the air. gives false for everything else
  paw(how, A, T, color) {
    if (!how) return false; const b = this.b, s = T.size, at = T.at.clone().setY(T.at.y + T.lift + .5 * s), dir = T.at.clone().sub(A.at).setY(0).normalize(), side = V(dir.z, 0, -dir.x), W = this.world;
    if (how === 'claw') { for (const k of [-1, 0, 1]) wait((k + 1) * .035).then(() => this.fx.slash(A.at.clone().setY(A.at.y + k * .17 * s), T.at.clone().setY(T.at.y + k * .17 * s), color)); return true; }
    if (how === 'bite') { for (const up of [1, -1]) b.throw('shard', 7, { must: 1, at: at.clone(), from: (i, p) => { const a = (i / 6 - .5) * 2; p.copy(at).addScaledVector(side, a * .42 * s).addScaledVector(dir, -.12 - (1 - a * a) * .12).setY(at.y + up * (.42 - .10 * Math.abs(a)) * s); }, dir: V(0, -up, 0), cone: .01, speed: 2.6 * s, life: .17, size: .11 * Math.sqrt(s), color: '#fffaf0', heat: 1.3, spin: 0, gravity: 0, floor: false }); return true; }
    if (how === 'tail') { b.throw('puff', 26, { at: A.at.clone(), from: (i, p, n) => { const a = i / n * 6.2832; p.set(A.at.x + Math.cos(a) * 1.0 * A.size, A.at.y + .1, A.at.z + Math.sin(a) * 1.0 * A.size); }, out: A.at.clone(), speed: [1, 2.4], up: .3, life: [.4, .9], size: [.09, .16], to: 2.4, color: '#a8987c', drag: 2.6 }); this.fx.slash(A.at, T.at, color); W.punch(.4); return true; }
    if (how === 'slam') { this.dustRing(T.at.clone(), .9 * s, 1); b.throw('rock', 14, { at: T.at.clone(), disc: .5 * s, dir: UP, cone: .6, speed: [1.4, 3.4], life: [.5, 1], size: [.03, .08], color: '#7a6e62', gravity: 8 }); W.punch(.5 + .25 * A.size); return true; }
    if (how === 'wing') { b.throw('puff', 24, { at: A.at.clone().setY(A.at.y + .5 * A.size), spread: .5 * A.size, dir, cone: .5, speed: [3, 6], life: [.3, .7], size: [.08, .16], to: 2.6, color: '#dfe6ee', drag: 1.5, floor: false }); this.n?.blast?.(T.at, 3); return true; }
    if (how === 'lash') { const a = A.at.clone().setY(A.at.y + .7 * A.size), e = at; for (let k = 0; k < 14; k++) { const u = k / 13, p = a.clone().lerp(e, u).addScaledVector(side, Math.sin(u * 5.5) * .28 * (1 - u)).setY(a.y + (e.y - a.y) * u + Math.sin(u * 3.1) * .35); b.throw('dot', 2, { must: 1, at: p, speed: .15, life: [.18 + u * .14, .34 + u * .16], size: [.06, .10], color, heat: 1.2, floor: false }); } return true; }
    return false;
  }

}
