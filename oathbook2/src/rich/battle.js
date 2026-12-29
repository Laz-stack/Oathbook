// A fight in the richer look. The rules are the same; only what you see and hear is richer: camera, hits, dodges, magic.
import { PPU, CELL } from '../sprites.js';
import * as THREE from 'three';
import { wait, every } from '../world.js';
import { Battle } from '../battle.js';
import { SPELLS } from '../data/spells.js';
import { DAMAGE } from '../data/core.js';
import { Show } from './show.js';
import { SOUNDS } from './sounds.js';
import { AURA } from './spells.js';
import { kinOf } from './kin.js';

const still = matchMedia('(prefers-reduced-motion: reduce)'), weapon = t => ['slashing', 'piercing', 'bludgeoning'].includes(t), up5 = f => f.at.clone().setY(f.at.y + f.lift + .45 * f.size);
// how wide (half) and how high the drawn body stands in its picture, in squares; thin parts like a sword or a tail do not count
const bodyOf = sheet => { if (sheet.body4) return sheet.body4; const C = sheet.cell || CELL, ft = sheet.feet ?? 0; let w = .4, h = 1.4; try { const c = Object.assign(document.createElement('canvas'), { width: C, height: C }).getContext('2d', { willReadFrequently: true }); c.drawImage(sheet.canvas, 0, 0, C, C, 0, 0, C, C); const D = c.getImageData(0, 0, C, C).data, X = new Array(C).fill(0); let all = 0, top = C; for (let y = 0; y < C; y++) { let n = 0; for (let x = 0; x < C; x++) if (D[(y * C + x) * 4 + 3] > 100) { X[x]++; n++; } all += n; if (n > 3 && top === C) top = y; } if (all > 60) { let a = 0, b = C - 1, q = 0; while ((q += X[a]) < all * .08) a++; q = 0; while ((q += X[b]) < all * .08) b--; w = (b - a + 1) / 2 / PPU; h = Math.max(.4, (C - top - ft) / PPU); } } catch { /* the guess is fine */ } return sheet.body4 = { w, h }; };
export class RichBattle extends Battle {
  constructor(S, B) { super(S, B); for (const k in SOUNDS) this.sound[k] ??= SOUNDS[k]; this.fine = new Show(this); this.spells.show = this.fine; this.world.steady = !this.moves('shake'); this.auras(); }
  // a state is seen on the figure as long as it lasts: green bubbles, golden sparks, hearts...
  auras() { let t = 0; const S = this.spells, K = {}; every(dt => { if (this.shut) return false; if ((t += dt) < .16) return true; t = 0; for (const [id, f] of this.figs) { const c = this.engine?.cs.find(x => x.id === id); if (!c?.eff?.length || f.gone || c.dead || !f.card.visible) continue; let n = 0; for (const e of c.eff) { const a = AURA[e.n]; if (!a || ++n > 3) continue; const k = K[e.n] ??= kinOf(a[0], a[1]); S.put(k.stay, S.on(f), k, 1.6 * a[2]); } } return true; }); }
  moves(k) { return this.pref(k === 'shake' ? 'camshake' : 'cammove', !still.matches); }
  // ---- the camera follows the action and comes back
  cam(list, { zoom = .6, yaw = 0, pitch = 0, fast = 5, up = 0 } = {}) { const Z = this.world.cine; if (!this.moves('move') || this.world.view.pitch > 1.1) return; const P = list.map(x => x?.isVector3 ? x : up5(x)), at = P.reduce((a, p) => a.add(p), new THREE.Vector3()).multiplyScalar(1 / P.length); at.y += up - .45; const far = Math.max(0, ...P.map(p => p.distanceTo(at))), need = Math.max(5.2, far * 1.9 + 3.6) / this.world.view.dist; if (Z.k < .05) Z.at.copy(at); this.aim4 = at; yaw = this.clearest(list, P, at, yaw, pitch, Math.max(zoom, Math.min(1, need)) * this.world.view.dist); const id = this.camId = (this.camId || 0) + 1; every(dt => { if (id !== this.camId) return false; Z.at.lerp(at, 1 - Math.exp(-dt * 6)); return Z.to > 0; }); this.star = list.filter(x => !x?.isVector3); this.clearing ??= every(dt => this.aside(dt)) || 1; document.body.classList.add('cine'); Object.assign(Z, { to: 1, zoom: Math.max(zoom, Math.min(1, need)), yaw, pitch, fast }); }
  // the angle from which nobody stands in the way
  clearest(list, P, at, yaw, pitch, dist) {
    const V = this.world.view, p = pitch || V.pitch, Z = this.world.cine, now = Z.k * Z.yaw, O = [...this.figs.values()].filter(f => !list.includes(f) && !f.gone && f.card.visible), c = new THREE.Vector3(), d = new THREE.Vector3(), q = new THREE.Vector3(); let best = yaw, low = 1e9; for (const y of [yaw, -yaw, 0, .3, -.3, .55, -.55, .8, -.8]) { const a = V.yaw + y; c.set(at.x + Math.sin(a) * Math.cos(p) * dist, at.y + Math.sin(p) * dist + .5, at.z + Math.cos(a) * Math.cos(p) * dist); let s = Math.abs(y - yaw) * .35 + Math.abs(y - now) * .3; for (const f of P) { d.copy(f).sub(c); const L = d.length(); d.divideScalar(L); for (const o of O) { q.copy(o.at).setY(o.at.y + .5 * o.size).sub(c); const t = q.dot(d); if (t > 0 && t < L - .25) { q.addScaledVector(d, -t); const r = q.length(), w = .45 * o.size + .28; if (r < w) s += 1.6 * (1 - r / w) + .4; } } } for (const o of O) if (o.at.distanceTo(c) < 2.6) s += .8; d.copy(at).sub(c); { const L = d.length(); d.divideScalar(L); for (const o of this.world.land.trees) { q.copy(o.at).setY(o.at.y + o.h * .5).sub(c); const t = q.dot(d); if (t < 0 || t > L) continue; q.addScaledVector(d, -t); if (Math.hypot(q.x, q.z) < o.r + .5) s += .45; } } if (s < low) { low = s; best = y; } } return best;
  }
  // before the camera looks at everybody: when one figure hides another, it steps aside a little. A camera you moved yourself stays yours
  frameAll() { this.around(); super.frameAll(); }
  frame1(c) { this.around(); super.frame1(c); }
  // how much of every figure lies behind another one, seen from this side: [figure, 0 to 1]
  behind(yaw, pitch) {
    const cs = Math.cos(yaw), sn = Math.sin(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch), B = [...this.figs.values()].filter(f => !f.gone && f.card.visible && f.c?.hp > 0).map(f => { const s = f.size * (f.big || 1), m = bodyOf(f.sheet), p = f.at, near = p.x * sn + p.z * cs; return { f, x: p.x * cs - p.z * sn, y: (p.y + f.lift) * cp - near * sp, near, w: m.w * s, h: m.h * s }; });
    return B.map(b => { let most = 0; for (const a of B) { if (a === b || a.near <= b.near + .3) continue; const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x - a.w, b.x - b.w), h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); if (w > 0 && h > 0) most = Math.max(most, w * h / (2 * b.w * b.h)); } return [b.f, most]; });
  }
  around() {
    if (this.B.demo) return; this.peek ??= every(dt => this.hints(dt)) || 1; const V = this.world.view; if (V.own || V.pitchTo > .8) return; const home = this.B.flip ? .45 : -.45, hid = yaw => this.behind(yaw, V.pitchTo).reduce((s, [, k]) => s + Math.max(0, k - .3), 0), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), now = hid(V.yawTo); if (now < .15) return;
    let best = V.yawTo, low = now - .12; for (const d of [.4, .2, 0, -.2, -.4]) { const y = home + d, s = hid(y) + Math.abs(d) * .1 + Math.abs(wrap(y - V.yawTo)) * .08; if (s < low) { low = s; best = y; } } V.yawTo = V.yaw + wrap(best - V.yaw);
  }
  // whoever is still hidden shows as an outline in the colour of the side
  hints(dt) {
    if (this.shut) return false; this.peekIn = (this.peekIn || 0) - dt; if (this.peekIn <= 0) { this.peekIn = .2; const V = this.world.view, L = new Map(this.world.cine.to ? [] : this.behind(V.yaw, V.pitch)); for (const f of this.figs.values()) this.world.sprites.glimpse(f, (L.get(f) || 0) > .4 && !f.base, f.c.side === 'party' ? '#7ff0b4' : '#ff6a4a'); }
    for (const f of this.figs.values()) { const h = f.hint; if (!h) continue; const k = h.material.uniforms.k; k.value += (h.want - k.value) * (1 - Math.exp(-dt * 8)); h.visible = k.value > .02 && f.card.visible && !f.u.gone.value; } return true;
  }
  // whoever stands between the camera and the action turns nearly see-through for that moment
  aside(dt) {
    const Z = this.world.cine, on = Z.to > 0 && Z.k > .15, c = this.world.camera.position, d = new THREE.Vector3(), q = new THREE.Vector3(); let busy = Z.to > 0; for (const f of this.figs.values()) { if (!f.u?.veil) continue; let hide = 0; if (on && !this.star.includes(f)) for (const s of this.star) { d.copy(up5(s)).sub(c); const L = d.length(); d.divideScalar(L); q.copy(up5(f)).sub(c); const t = q.dot(d); if (t > 0 && t < L - .2 && q.addScaledVector(d, -t).length() < .52 * (f.size + s.size) * Math.max(.35, t / L)) hide = .94; } const a = f.away || 0; if (a === hide) continue; busy = true; f.away = Math.abs(hide - a) < .03 ? hide : a + (hide - a) * (1 - Math.exp(-dt * 11)); f.veil(f.base || 0); } if (!busy) this.clearing = null; return busy;
  }
  back() { document.body.classList.remove('cine'); this.world.cine.to = 0; this.camId = (this.camId || 0) + 1; }
  slow(pace, time) { const w = this.world; if (still.matches || !this.moves('move')) return; w.paceTo = pace; const id = this.slowId = (this.slowId || 0) + 1; wait(time).then(() => { if (id === this.slowId) w.paceTo = 1; }); }
  close() { this.shut = true; this.spells.show = null; this.back(); this.world.pace = this.world.paceTo = 1; this.world.steady = false; return super.close(); }
  final(t) { return !this.engine.cs.some(c => c.side === t.side && c.id !== t.id && !c.dead && !c.gone && c.hp > 0); }
  pop(f, text, cls = 'small', color) { super.pop(f, text, cls.includes('crit') ? cls + ' mega' : cls, color); }

  async on_walk({ c, steps }) { const f = this.fig(c); if (!f || steps.length < 2) return; f.air = c.air ? .75 : 0; await f.walk(steps, (s, fast) => { if (!c.air) this.sound.foot(this.under(f), fast); }); }
  under(f) { const L = this.world.land, { w, d } = this.world.board, x = f.at.x + w / 2, y = f.at.z + d / 2, [e, s] = L.earth(x, y); return !L.T.lava && L.look(L.wet, x, y) > .3 ? 'water' : L.T.in || L.T.hard || s > .1 ? 'stone' : e > .1 ? 'earth' : 'grass'; }

  // damage on one creature: it is thrown forward or back, and what hurt it stays on it for a moment
  async wound(x, { crit, color, i = 0, from, plain } = {}) {
    const f = this.fig(x?.c); if (!f) return; await wait(i * .1); const t = x.parts?.at(-1)?.type, col = color || DAMAGE[t] || '#ff8a22'; if (x.amount > 0) { this.pop(f, x.amount, crit ? 'dmg crit' : 'dmg'); f.flash(t && weapon(t) ? '#ff4a2a' : col, crit ? .16 : .3); if (t && !weapon(t) && !plain && !this.shown) this.spells.hurt(f, t, crit ? 1.5 : 1); } else this.pop(f, x.ward ? 'Ward holds' : x.temp ? 'Shielded' : 'No damage'); this.sync();
    const beast = x.c.m && !/^(humanoid|construct|ooze|plant)/i.test(x.c.m.type) && x.c.m; if (beast && x.down) this.sound.voice?.(beast, { rate: .8, vol: .7 }); else if (beast && x.amount >= x.c.max * .25) this.sound.cry?.(beast, ['Large', 'Huge', 'Gargantuan'].includes(beast.size));
    if (x.down) { if (this.final(x.c)) { this.cam([f], { zoom: .42, yaw: .5, pitch: .22, fast: 9 }); if (this.striker) this.star.push(this.striker); this.slow(.16, .32); wait(1.1).then(() => this.back()); } this.sound.fall(); await f.play('fall', { hold: true }); this.fine.dustRing(f.at.clone(), .8 * f.size, .7); } else if (x.amount > 0) await f.hurt(from);
  }
  // a spell that was just shown needs no second show on everybody it hurts
  async on_saves(ev) { this.shown = !!ev.spell; try { await super.on_saves(ev); } finally { this.shown = false; } }
  // one blow
  async blow(A, T, { type = 'slashing', hit = true, crit = false, armored = false, color, elem, land, name = '' } = {}) {
    const wild = A.c?.kind === 'monster' || A.c?.beast, how = !wild ? '' : /tail|sweep|whirl|flail/i.test(name) ? 'tail' : /slam|stomp|crush|pound|hoo[fv]|trample|fist|ram/i.test(name) ? 'slam' : /wing/i.test(name) ? 'wing' : /bite|jaw|fang|beak|gnash|devour|tooth|teeth/i.test(name) ? 'bite' : /claw|rend|talon|rake|scratch|paw/i.test(name) ? 'claw' : /tentacle|tendril|vine|lash|pseudopod|whip/i.test(name) ? 'lash' : ''; this.striker = A; const kind = weapon(type) ? type : 'slashing', side = Math.random() < .5 ? 1 : -1; this.cam([A, T], { zoom: crit ? .46 : .6, yaw: (crit ? .55 : .24) * side, pitch: crit ? .24 : 0, fast: crit ? 6 : 4.5 }); this.world.mood(crit ? .4 : .3, color || '#8f7bff', T.at.clone().add(new THREE.Vector3(0, A.wide > 2 ? -.2 : 1.5 + .5 * T.size, 0)), .8); const big = how === 'slam' && !A.sheet.plain, move = A.play(big ? 'slam' : how === 'wing' ? 'raise' : 'strike'); if (how === 'tail') wait(.14).then(() => A.spin(.5)); await wait(big ? .46 : .34); this.sound.weapon(kind); await wait(.07); this.fine.paw(how, A, T, elem || color || '#ffe0b0') || this.fx.slash(A.at, T.at, elem || color || '#ffe0b0'); await wait(.05);
    this.fine.strike(A, T, { kind, hit, crit, armored, color: elem }); let done = null; if (hit) { this.sound.strikes(kind, crit, armored); this.world.punch(crit ? 1.5 : .55); if (crit) wait(.07).then(() => this.slow(.14, .13)); done = land?.(); } else { const shield = armored || T.sheet?.shield; T.play(shield ? 'block' : 'dodge'); if (shield) { this.sound.blocked(); this.fine.strike(A, T, { kind: 'piercing', hit: true, armored: true, color: '#8ac8ff' }); } else { this.sound.miss(); T.puff(1); } done = land?.(); } await Promise.all([move, done]); this.back(); this.world.mood(0);
  }
  async on_attack(ev) {
    const { a, t, atk, r, spell, name, dmg, dice, extra } = ev, A = this.fig(a), T = this.fig(t); if (!A || !T) return; const s = spell && SPELLS[spell], melee = r.how?.melee && !atk.ranged, armored = !!T.shellMat; this.see([A, T], 1.3); await Promise.all([A.face(T.at), t.hp > 0 && !this.engine.off(t) ? T.face(A.at) : null]); const word = r.crit ? 'Critical hit!' : r.hit ? 'Hit!' : r.die === 1 ? 'A natural 1. Miss!' : 'Miss';
    const filmed = !a.ai && await this.roll(a, r, name, { sub: `Armor ${r.ac}. ${this.why(r)}`.trim(), verdict: { text: word, good: r.hit, crit: r.crit }, big: r.crit }), color = a.side === 'party' ? '#8f7bff' : '#ff4a2a'; if (!filmed) this.news(`${a.name}: ${name}`, { dice: r.rolls, note: `${r.total} against armor ${r.ac}. ${this.why(r)}${word}${word.endsWith('!') ? '' : '.'}`, bad: a.side !== 'party' }); else if (dmg) this.news(`${r.crit ? 'Critical hit! ' : ''}${dmg.amount} damage`, { dice: dice?.flat?.() || [], note: extra?.length ? `With ${extra.join(', ')}.` : name });
    const missed = () => { this.pop(T, r.mirror ? 'Only an image' : 'Miss'); }, land = () => r.hit && dmg ? this.wound(dmg, { crit: r.crit, from: A.at, plain: !!s?.fx }) : missed();
    if (melee) { if (s?.fx) wait(.46).then(() => this.spells.at(T, s)); await this.blow(A, T, { name: atk.name || name, type: atk.type, hit: r.hit && !!dmg, crit: r.crit, armored, color, elem: atk.type && !weapon(atk.type) ? DAMAGE[atk.type] : null, land }); }
    else {
      if (s?.fx) { this.cam([A, T], { zoom: r.crit ? .4 : .47, yaw: .42, pitch: .27, fast: 4 }); await this.spells.shot(A, T, s, { hit: r.hit, type: atk.type }); this.world.punch(r.hit ? .25 + s.level * .06 : 0); } else { this.cam([A, T], { zoom: r.crit ? .4 : .45, yaw: .45, pitch: .26, fast: 4 }); const hand = atk.thrown || !A.sheet.tip; A.play(hand ? 'throw' : 'shoot'); await wait(hand ? .84 : .6); this.sound.weapon(hand ? 'piercing' : 'bow'); await this.spells.arrow(A, T, { hit: r.hit, thrown: atk.thrown, type: atk.type, color: s?.fx?.[0]?.color }); }
      if (r.hit && dmg) { if (!s) { this.sound.strikes('piercing', r.crit, armored); this.fine.strike(A, T, { kind: 'piercing', crit: r.crit, armored }); } if (r.crit) { this.world.punch(1.2); wait(.07).then(() => this.slow(.14, .13)); } } else { this.sound.miss(armored); T.play(armored ? 'block' : 'dodge'); T.puff(.8); } await land(); if (s && r.hit) await wait(.35); this.back();
    } await wait(a.ai ? .3 : .1);
  }
  async on_cast(ev) {
    const { c, s, x, react } = ev, f = this.fig(c); if (!f) return; const lv = x.slot || s.level; this.spells.up4 = { slot: lv, pick: x.pick }; if (react) { await super.on_cast(ev); return; } this.fine.cue = (step, X) => this.follow(step, f, X, s); if (!s.do.tags.has('weapon')) this.cam([f], { zoom: lv >= 6 ? .8 : s.do.dmg ? .5 : .74, yaw: -.34, pitch: .23, fast: 3.4, up: lv >= 6 ? .8 : s.do.dmg ? .1 : .7 }); await super.on_cast(ev); if (!s.do.tags.has('atk')) wait(lv >= 6 ? 1.3 : .8).then(() => this.back());
  }
  // the camera for spells: close to the caster, then to those who are hit; far back for big scenes
  follow(step, f, X, s) {
    // spells without harm show their signs above the head: a bit further away and higher, so that nothing hides behind the bars on a phone
    if (step !== 'hit') return; const sky = s.do.dmg || s.do.zdmg ? 0 : 1, T = X.targets || [], P = X.squares || [], at = X.at && up5({ at: X.at, lift: 0, size: 1 }), ends = P.length ? [P[0], P.at(-1)].map(q => up5({ at: this.v({ x: q.x + .5, y: q.y + .5 }), lift: 0, size: 1 })) : [], self = T.length && T.every(t => t === f) || !T.length && !at && !P.length; if (self) return this.cam([f], { zoom: s.level >= 6 ? .85 : sky ? .78 : .5, yaw: .3, pitch: s.level >= 6 ? .24 : .2, fast: 2.6, up: sky * .8 }); if (P.length || at) return this.cam([...(at ? [at] : []), ...ends, ...T.slice(0, 5)], { zoom: s.level >= 6 ? .95 : .74, yaw: .28, pitch: .34, fast: 3 }); this.cam(T.length > 1 ? T.slice(0, 6) : [f, T[0], T[0]], { zoom: s.level >= 6 ? .75 : sky ? .7 : .5, yaw: .4, pitch: .26, fast: 3.2, up: sky * .6 });
  }
  async on_turn(ev) { this.back(); return super.on_turn(ev); }
}
