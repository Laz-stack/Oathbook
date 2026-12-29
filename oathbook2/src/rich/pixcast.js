// All spells of the game in the pixel look: brings the shows of pixbook.js into the 3D battle.
// A show is painted on two small pictures that always face the camera, one behind the figures and one in front of them. Every dot is as large as a dot of the figures.
import * as THREE from 'three';
import { every, wait, clock } from '../world.js';
import { DAMAGE } from '../data/core.js';
import { PPU } from '../sprites.js';
import { rich, Q } from './rich.js';
import { Pix, Stage, pack } from './pix.js';
import { tell, rowsOf, edge } from './pixbook.js';
import { stays, LASTING } from './pixzones.js';
import { family, kinOf, byType } from './kin.js';
import { RichSpells, ZONE } from './spells.js';
import { STAYS } from '../spellfx.js';
import { VERT, FRAG } from './pixshow.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), P3 = v => ({ x: v.x, y: v.y, z: v.z }), STEP = 1 / 30, small = f => (f.sheet?.h ? f.sheet.h / 88 : 1) * (f.size || 1);
// how the caster moves
const POSE = { throw: 'bolt darts fireball storm daggers floatblade web puddle stormbolt ball mist', push: 'ray rays cone spray beamline arc hand whip line chain eyes smoke shatter wind lift size hearts notes mark blink floathand', slam: 'quake wave rise vines tentacles bloom wallfx burst' }, poseOf = (s, own) => own ? 'pray' : Object.keys(POSE).find(k => POSE[k].split(' ').includes(s.fx?.[0]?.kind)) || 'pray';

class Window {   // the two pictures
  constructor(world, w, h) {
    this.w = world; this.pix = new Pix(w, h); this.W = w; this.H = h; const cam = world.camera;
    this.cards = this.pix.planes.map((p, i) => { const map = new THREE.DataTexture(p.out, w, h); map.colorSpace = THREE.SRGBColorSpace; map.magFilter = map.minFilter = THREE.NearestFilter; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, vertexShader: VERT, fragmentShader: FRAG, uniforms: { map: { value: map }, fa: { value: V(0, 0, 0) }, fb: { value: V(0, 0, 0) }, sx: { value: new THREE.Vector4(0, 1, i ? -.75 : .12, i ? .2 : .06) }, nf: { value: new THREE.Vector2(cam.near, cam.far) }, hot: { value: 1.2 } } })); m.frustumCulled = false; m.renderOrder = 20 + i; m.scale.set(w / PPU, h / PPU, 1); m.visible = false; return { m, map, p }; });
  }
  show(on) { for (const q of this.cards) { q.m.visible = false; on ? this.w.scene.add(q.m) : q.m.removeFromParent(); } }
  // where the pictures hang, and how deep in the scene they are: near a, near c, and between them
  put(eye, a, c, B) {
    const cam = this.w.camera, o = eye.o; eye.see(a.x, a.y, a.z, o); let l = o[0] / this.W; eye.see(B.x, B.y, B.z, o); let r = o[0] / this.W; if (Math.abs(r - l) < .02) { l -= 9; r += 9; }
    for (const q of this.cards) { q.m.visible = q.p.any; if (!q.p.any) continue; q.map.needsUpdate = true; const u = q.m.material.uniforms; u.fa.value.copy(a); u.fb.value.set(c.x, c.y, c.z); u.sx.value.x = l; u.sx.value.y = r; q.m.quaternion.copy(cam.quaternion); q.m.position.set(eye.ox / PPU, -eye.oy / PPU, -eye.near).applyMatrix4(cam.matrixWorld); }
  }
  free() { for (const q of this.cards) { q.m.removeFromParent(); q.m.geometry.dispose(); q.m.material.dispose(); q.map.dispose(); } }
}

class Eye {   // turns places of the battle into dots of the pictures; the pictures are as large as the points in all need
  constructor(w, all, { near = all, up = 1.5, wide = 300, more = 20 }) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const p of all) [p.x, p.y, p.z].forEach((c, i) => { lo[i] = Math.min(lo[i], c); hi[i] = Math.max(hi[i], c); }); Object.assign(this, { cam: w.camera, M: new THREE.Matrix4(), v: V(0, 0, 0), o: [0, 0, 0], W: 0, H: 0, ox: 0, oy: 0, close: near, G: { x: (lo[0] + hi[0]) / 2, y: (lo[1] + hi[1]) / 2 + up, z: (lo[2] + hi[2]) / 2 } });
    this.see = (x, y, z, o) => { this.raw(x, y, z, o); o[0] += this.W / 2 - this.ox; o[1] += this.H / 2 - this.oy; return o; };
    this.place(); const m = [1e9, 1e9, -1e9, -1e9], o = this.o, up32 = (n, top) => Math.min(top, Math.ceil(n / 64) * 64); for (const p of all) { this.raw(p.x, p.y, p.z, o); m[0] = Math.min(m[0], o[0]); m[1] = Math.min(m[1], o[1]); m[2] = Math.max(m[2], o[0]); m[3] = Math.max(m[3], o[1]); } this.W = up32((m[2] - m[0]) * 1.15 + wide, 960); this.H = up32((m[3] - m[1]) * 1.3 + wide + more, 704);
  }
  raw(x, y, z, o) { const v = this.v.set(x, y, z).applyMatrix4(this.M), q = Math.max(.4, -v.z), c = this.near / q * PPU; o[0] = v.x * c; o[1] = -v.y * c; o[2] = q; return o; }
  place() { const { cam, G, M, v } = this; cam.updateMatrixWorld(); M.copy(cam.matrixWorldInverse); let d = 1e9; for (const p of this.close) d = Math.min(d, -v.set(p.x, p.y + .9, p.z).applyMatrix4(M).z); this.near = Math.max(3, d); this.raw(G.x, G.y, G.z, this.o); this.ox = Math.round(this.o[0]); this.oy = Math.round(this.o[1]); }
}

export class PixSpells extends RichSpells {
  pool = []; live = 0; made = 0;   // made: how many dots were drawn so far, for the tests

  body(f) { const F = P3(f.at), k = small(f); F.y += f.lift || 0; return { F, B: { x: F.x, y: F.y + .95 * k, z: F.z }, h: 1.85 * k, w: .5 * Math.max(f.wide || 1, k * .9), f }; }
  window(W, H) { const i = this.pool.findIndex(q => q.W === W && q.H === H); return i >= 0 ? this.pool.splice(i, 1)[0] : new Window(this.w, W, H); }
  shelve(win) { win.show(false); this.pool.push(win); if (this.pool.length > 6) this.pool.shift().free(); }
  // plays one show. Gives back { S, X, hit, end }: hit and end are promises
  run(s, f, { targets = [], at = null, squares, r = 1, part, quick, miss, pick, lv = s.level || 0, point, kin, sound = true, look = true, k = 1 } = {}) {
    const w = this.w, me = this.body(f), T = targets.map(t => t === f ? me : this.body(t)), P = this.points(squares).map(P3), own = T.length > 0 && T.every(t => t === me) || !T.length && !at && !P.length, mid = at ? P3(at) : T[0] ? T[0].F : P.length ? P.reduce((a, p) => ({ x: a.x + p.x / P.length, y: a.y + p.y / P.length, z: a.z + p.z / P.length }), { x: 0, y: 0, z: 0 }) : me.F; if (!own && s.range === 'Self' && !point && squares && this.round(P, me.F)) Object.assign(mid, me.F);
    const aim = own ? me.F : T.find(t => t !== me)?.F || mid, B = T[0] ? { ...T[0].B } : { ...mid, y: mid.y + .6 }; let dx = aim.x - me.F.x, dz = aim.z - me.F.z, len = Math.hypot(dx, dz); if (len < .1) { const a = f.root.rotation.y; dx = Math.sin(a); dz = Math.cos(a); len = 1; } const dir = { x: dx / len, z: dz / len }; if (own) len = 1.4; if (miss) for (const t of T) { const a = Math.random() < .5 ? -1 : 1; t.B = { x: t.B.x + dir.z * a * .7, y: t.B.y + .35, z: t.B.z - dir.x * a * .7 }; Object.assign(B, t.B); }
    const big = lv >= 6 && !quick && part !== 'touch', eye = new Eye(w, [me.F, mid, ...T.map(t => t.F), ...(P.length ? [P[0], P[P.length >> 1], P.at(-1)] : [])], { near: [me.F, mid, ...T.slice(0, 6).map(t => t.F)], up: big ? 2 : quick ? 1.1 : 1.5, wide: big ? 420 : quick || part === 'touch' ? 200 : 300 + Math.min(120, r * 30), more: big ? 60 : 20 }), win = this.window(eye.W, eye.H), { see } = eye, { w: bw, d: bd } = w.board; win.show(true); this.live++;
    const S = new Stage(win.pix, { see, floor: (x, z) => w.board.height(x + bw / 2, z + bd / 2), A: P3(f.mark()), B, C: me.F, F: aim === mid || T[0] ? { ...(T[0]?.F || mid) } : { ...aim }, dir, sd: { x: -dir.z, z: dir.x }, len, more: T.length > 1 ? T : null }, 7 + Math.floor(Math.random() * 1e6)); S.k = 1.15 * Q().bits * k;
    const spot = at ? P3(at) : null, X = tell(S, s, { T, at: mid, P, r, lv, pick, part, quick, miss, self: own || s.range === 'Self' && !point, point: !!point, spot, kin }), K = kin || family(s, pick), color = K.c1; let left = 0, struck, over, gone = false; const hit = new Promise(q => { struck = q; }), end = new Promise(q => { over = q; });
    const paint = () => { eye.place(); S.frame(rowsOf(X), edge(X)); if (look && rich.bounce) this.lamp(S, K.s === 'fire' ? '#ff8636' : color, S.t >= S.hit && !miss, K.s === 'heal' ? .55 : 1); this.made += S.L.length + S.jobs.length; win.put(eye, me.F, S.F, B); };
    const close = () => { if (gone) return; gone = true; this.lamp(S); this.live--; this.shelve(win); struck(); over(); };
    if (sound && part !== 'go' && !quick) this.s.magic?.(K.s, big ? 'omen' : 'gather', lv >= 8 ? 'great' : undefined); if (sound && (part === 'go' || quick)) this.s.magic?.(K.s, 'fly');
    if (look && !rich.bounce) this.fx.light(f.mark().clone(), color, 3, .8);
    let flew = part === 'go' || quick, done = false; every(dt => {
      if (this.off || !this.scene) { close(); return false; } left += dt; if (left < STEP * .8) return true; if (S.t < S.hit - .1) { const m = f.mark(); S.A.x += (m.x - S.A.x) * .6; S.A.y += (m.y - S.A.y) * .6; S.A.z += (m.z - S.A.z) * .6; } const n = Math.min(4, Math.max(1, Math.round(left / STEP))), q = Math.min(.05, left / n); left = 0; for (let j = 0; j < n; j++) S.step(q);
      if (!flew && part !== 'gather' && S.t > S.hit - .35) { flew = true; if (sound) this.s.magic?.(K.s, 'fly'); }
      if (!done && S.t >= S.hit) { done = true; struck(); if (part !== 'gather' && !miss) { if (sound) this.s.magic?.(K.s, 'hit'); if (look && !rich.bounce) this.fx.light(V(B.x, B.y + .3, B.z), color, X.harm ? Math.min(14, 4 + lv * 1.2) : 3.5, .7); if (X.harm) w.punch(Math.min(1.4, .15 + lv * .11)); } }
      paint(); if (S.t < S.end + .25) return true; close(); return false; });
    return { S, X, hit, end };
  }
  // with bounced light a spell is a lamp of its own: it grows in the hand, flies along, flares up and burns down with the fire that is still there
  lamps = new Map();
  lamp(S, color, struck, soft = 1) {
    const F = this.w.flash, L = this.lamps, g = color && S.shine(); if (!color) L.delete(S); else { const p = g ? Math.min(62, Math.sqrt(g.w) * (struck ? .75 : .9) * soft) : 0, o = L.get(S) || { p: 0 }; o.p += (p - o.p) * (p > o.p ? .75 : .22); if (g) Object.assign(o, { x: g.x, y: Math.max(g.y, S.floor(g.x, g.z) + (struck ? 1.25 : .7)), z: g.z }); o.c = color; L.set(S, o); }
    let b = null; for (const o of L.values()) if (o.x != null && (!b || o.p > b.p)) b = o; if (!b) { F.intensity = 0; return; } F.color.set(b.c); F.position.set(b.x, b.y, b.z); F.intensity = b.p * this.w.bounce.constructor.tune.spell * (.93 + .07 * Math.sin(S.t * 31) * Math.sin(S.t * 17));
  }
  // does the area lie around the caster?
  round(P, c) { if (!P.length) return false; const m = P.reduce((a, p) => [a[0] + p.x / P.length, a[1] + p.z / P.length], [0, 0]); return Math.hypot(m[0] - c.x, m[1] - c.z) < .8; }
  feel(s, pick, f, k = 1) { const c = this.soft(family(s, pick).c1); this.w.mood(.55 * k, c, f.at); }

  // ---- what the battle calls
  // a spell with an attack roll: first the power gathers, then the dice, then it flies
  async gather(f, s) { const lv = this.up4?.slot || s.level, pick = this.up4?.pick; this.who = f; if (s.do.tags.has('weapon')) { const r = this.run({ ...s, fx: s.fx }, f, { targets: [f], part: 'go', lv }); f.play('ward'); await r.hit; await wait(.25); return; } this.feel(s, pick, f); f.play('throw'); await this.run(s, f, { targets: [f], part: 'gather', lv, pick }).hit; wait(.7).then(() => this.w.mood(0)); }
  async shot(A, B, s, { hit = true, type, quick } = {}) { if (!quick && A.now.loop) { A.play('push'); await wait(.42); } this.who = A; await this.run(s, A, { targets: [B], part: 'go', miss: !hit, pick: s.do.dmg?.type === 'pick' ? type : null, lv: this.up4?.slot || s.level }).hit; }
  at(f, s) { const A = this.who && !this.who.gone ? this.who : f; this.run(s, A, { targets: [f], part: 'go' }); }
  async play(B, f, s, { targets = [], at, point, squares, x = {}, react, smite } = {}) {
    const lv = x.slot || s.level || 0, quick = react || smite, own = !at && (!targets.length || targets.every(t => t === f)); this.who = f; this.feel(s, x.pick, f, quick ? .6 : lv >= 6 ? 1.6 : 1); if (react) { this.s.ward(); f.play('block'); }
    const go = this.run(s, f, { targets: targets.length || at || squares ? targets : [f], at, squares, r: x.area?.r || 1, quick, pick: x.pick, lv, point, look: true, k: 1 }), h = go.S.hit; if (!quick) { const pose = poseOf(s, own), first = Math.max(0, h - .95); if (first > .3) f.play('pray'); wait(first > .3 ? first : 0).then(() => f.play(pose)); }
    if (!quick) wait(Math.max(.1, h - .45)).then(() => this.show?.cue?.('hit', { from: f, targets, at: at || null, squares, s })); await go.hit; if (s.do.heal) this.cured = clock.t; wait(.8).then(() => this.w.mood(0)); await wait(react ? .15 : lv >= 6 ? .7 : .3);
  }
  // small shows that are not a spell of their own
  mini(name, fx, f, o = {}) { if (this.live > 5 && !o.must) return { hit: wait(.1), end: wait(.1) }; return this.run({ name, level: o.lv || 0, do: { tags: new Set(), ...o.do }, fx: fx.map(([kind, color, shape]) => ({ kind, color, shape })) }, f, { targets: [f], part: 'go', sound: false, ...o }); }
  async burst(at, s, r = 1.5) { const q = s?.fx?.find(q => ['burst', 'shatter', 'fireball'].includes(q.kind)) || { ...(s?.fx?.[0] || { color: '#ffb04a' }), kind: 'burst' }, f = this.who || [...(this.show?.figs?.values() || [])][0]; if (!f) return; await this.run({ ...(s || { name: 'Burst', do: { tags: new Set() } }), name: (s?.name || '') + ' burst', fx: [q] }, f, { at, r, part: 'go', point: true }).hit; await wait(.25); }
  async breath(f, to, squares, type) { this.who = f; await this.run({ name: 'Breath of ' + type, level: 5, do: { tags: new Set(), dmg: { type } }, fx: [{ kind: type === 'lightning' ? 'beamline' : 'breath', color: DAMAGE[type] || '#ff8a3a' }, ...(type === 'lightning' ? [{ kind: 'beamline', color: DAMAGE[type] }, { kind: 'beamline', color: DAMAGE[type] }] : [])] }, f, { at: to, squares, r: 3, part: 'go', point: true, k: Math.min(1.6, .8 + .2 * (f.wide || 1)) }).hit; await wait(.4); }
  async flask(A, B, type) { this.who = A; await this.run({ name: 'Flask of ' + type, level: 1, do: { tags: new Set(), dmg: { type: DAMAGE[type] ? type : 'acid' } }, fx: [{ kind: 'bolt', color: DAMAGE[type] || '#a8e0ff', shape: 'drop' }, { kind: 'puddle', color: DAMAGE[type] || '#a8e0ff', shape: 'drop' }] }, A, { targets: [B], part: 'go' }).hit; await wait(.15); }
  touch(f, type) { if (DAMAGE[type]) this.hurt(f, type); }
  hurt(f, type, k = 1) { if (this.live > 2) return; this.mini('Hit by ' + type, [['burst', DAMAGE[type]]], f, { do: { dmg: { type } }, k: .55 * k, part: 'go' }); }
  blink(at) { const f = this.who || this.show?.figs?.values().next().value; if (f) this.run({ name: 'Blink away', level: 1, do: { tags: new Set() }, fx: [{ kind: 'blink', color: '#c8d8ff', shape: 'star' }] }, f, { at, part: 'go', sound: false, point: true }); }
  arrive(f) { this.mini('Arrive', [['summon', '#a0f0c8']], f, { must: 1, lv: 2 }); }
  healed(f) { if (clock.t - (this.cured ?? -9) < 1.5) return; this.mini('Healed', [['bloom', '#7af0a0', 'petal'], ['sparkle', '#7af0a0', 'heart']], f, { do: { heal: { n: 1 } }, must: 1, lv: 1 }); }
  cond(f, n, off) { if (off) return void this.mini('Free again', [['sparkle', '#dff0ff', 'star']], f, { k: .5 }); const m = SIGN[n] || (n === 'Prone' ? null : ['star', '#e0d0ff']); if (m) this.mini('State ' + n, [['mark', m[1], m[0]]], f, { do: { cond: n }, k: .6 }); else this.mini('Falls', [['quake', '#c0b090', 'stone']], f, { k: .4 }); }
  power(f, kind, big) { const L = POWER[kind] || POWER.light; this.s[kind === 'rage' ? 'boom' : 'ward'](); this.w.mood(.6, L[0][1], f.at); wait(1).then(() => this.w.mood(0)); this.mini('Power ' + kind, L, f, { must: 1, lv: big ? 5 : 2 }); f.flash(L[0][1], .5); }
  // ---- what stays on the map
  lasting(z) {
    const L = LASTING[z.kind]; if (!L && STAYS.includes(z.kind)) return super.lasting(z); const a = this.staying(z), b = L?.[1]?.base ? super.lasting(z) : null; if (!a) return b;
    return { amb: true, move: z2 => (!b || !!b.move?.(z2)) && a.move(z2), end() { a.end(); b?.end(); } };
  }
  staying(z) {
    const L = LASTING[z.kind] || LASTING.other; if (!z.squares.length && !z.at && z.aura == null) return null; const w = this.w, { w: bw, d: bd } = w.board, floor = (x, z) => w.board.height(x + bw / 2, z + bd / 2), figs = () => [...(this.show?.figs?.values() || [])].filter(f => !f.gone && f.card.visible), P = this.points(z.squares).map(P3), who = () => z.aura != null ? w.battleFig?.(z.aura) : null;
    const at = { x: 0, y: 0, z: 0 }, goal = { x: 0, y: 0, z: 0 }, aim = z => { const f = who(), p = f ? f.at : z.at2 || z.at ? w.point((z.at2 ? z.at2.x + .5 : z.at.x), (z.at2 ? z.at2.y + .5 : z.at.y)) : P.length ? P.reduce((a, p) => ({ x: a.x + p.x / P.length, y: 0, z: a.z + p.z / P.length }), { x: 0, y: 0, z: 0 }) : at; goal.x = p.x; goal.z = p.z; goal.y = floor(p.x, p.z); }; aim(z); Object.assign(at, goal);
    const r = z.r || (P.length ? Math.max(.7, ...P.map(p => Math.hypot(p.x - at.x, p.z - at.z))) : .8), fam = ZONE[z.kind]?.[0], kin = z.type && (!fam || fam[0] === 'type' || z.kind === 'guardians') ? kinOf(byType(z.type)) : kinOf(fam?.[0] || 'star', fam?.[1] || undefined); let eye, win, S, X, left = 0, ended = false, gone = false, n = 0;
    const open = () => { const L = P.length ? P : [[-r, 0], [r, 0], [0, -r], [0, r]].map(([x, z]) => V(at.x + x, at.y, at.z + z)), e = new Eye(w, L, { near: [at], up: 1, wide: 190, more: 40 }); if (win && win.W === e.W && win.H === e.H) { eye = e; return; } if (win) this.shelve(win); eye = e; win = this.window(e.W, e.H); win.show(true); if (S) S.p = win.pix; };
    open(); S = new Stage(win.pix, { see: (...a) => eye.see(...a), floor, A: at, B: at, C: at, F: at, dir: { x: 1, z: 0 }, sd: { x: 0, z: 1 }, len: 1, more: null }, 7 + Math.floor(Math.random() * 1e6)); S.k = .55 * Q().bits; X = stays(S, z, kin, [kin.c1], { P, r, at });
    every(dt => {
      if (this.off || !this.scene) { gone = true; } if (gone) { if (win) this.shelve(win); win = null; return false; } const f = who(); if (f) { goal.x = f.at.x; goal.y = f.at.y; goal.z = f.at.z; } const q = f ? 1 : 1 - Math.exp(-dt * 5); at.x += (goal.x - at.x) * q; at.y += (goal.y - at.y) * q; at.z += (goal.z - at.z) * q; left += dt; if (left < 1 / 24) return true;
      const m = Math.min(3, Math.ceil(left / .05)), d = Math.min(.06, left / m); left = 0; for (let i = 0; i < m; i++) S.step(d); const all = figs().map(f => this.body(f)).filter(b => Math.hypot(b.F.x - at.x, b.F.z - at.z) < r + 3).slice(0, 8); S.more = all.length ? all : null; const a = all[0]; if (a) { S.B = a.B; S.C = a.F; } if (!P.length) Object.assign(eye.G, { x: at.x, y: at.y + 1, z: at.z }); if (++n % 30 === 0) open();
      eye.place(); S.frame(X.rows, pack(X.ink)); win.put(eye, at, at, at); if (ended && S.t >= S.end) gone = true; return true;
    });
    return { move: z2 => { if (P.length && z2.squares.length) return false; aim(z2); return true; }, end() { if (ended) return; ended = true; X.leave(); } };
  }
  close() { this.off = true; for (const w of this.pool) w.free(); this.pool = []; }
}
const SIGN = { Poisoned: ['skull', '#8fd05a'], Frightened: ['skull', '#9a7ad0'], Charmed: ['heart', '#ff8ab8'], Blinded: ['eye', '#8a8a9a'], Paralyzed: ['bolt', '#ffe07a'], Stunned: ['star', '#ffe07a'], Unconscious: ['zed', '#cfd8ff'], Restrained: ['rope', '#d8b070'], Grappled: ['hand', '#ffcf9a'], Hidden: ['mask', '#9ab0d0'], Temp: ['shield', '#8fd0ff'], Petrified: ['stone', '#a0a0a8'], Exhausted: ['zed', '#a0a0b0'] };
const POWER = { light: [['pillar', '#fff0a0', 'star'], ['sparkle', '#fff0a0', 'star']], vines: [['vines', '#7ad05a', 'leaf']], wave: [['wave', '#6ac8ff', 'drop']], rage: [['orbit', '#ff4a2a', 'flame'], ['wave', '#ff4a2a', 'flame']], size: [['size', '#ffd08a']], song: [['notes', '#ff9ad8', 'note']], surge: [['orbit', '#c07aff', 'star'], ['sparkle', '#c07aff', 'star']], weapon: [['weaponglow', '#ffe9a0', 'star']], wings: [['wings', '#fff6d8']], flare: [['sunburst', '#fff6c0']], arc: [['orbit', '#9fc4ff', 'bolt'], ['wave', '#9fc4ff', 'bolt']], force: [['shell', '#c99bff', 'star']], thunder: [['wave', '#b8d4ff', 'note']] };
