// The fight engine: who is where, whose turn it is, what they can see, and what happens to them. No graphics.
// It changes the state first and then calls  show(event)  so the screen can play it; it calls  ask(creature, question)  when a player has to decide.
import { rnd, roll, rollMany, any } from '../rng.js';
import { sheet, featsOf } from '../hero.js';
import { SKILLS, ABIL } from '../data/core.js';

export const key = (x, y) => x + ',' + y, sum = a => a.reduce((s, x) => s + x, 0), sg = n => (n < 0 ? '−' : '+') + Math.abs(n), cap = s => s[0].toUpperCase() + s.slice(1);
export const parse = s => { const m = /^(\d+)(?:d(\d+))?(?:\s*([+-])\s*(\d+))?/.exec(s); return m && { n: +m[1], d: +m[2] || 1, plus: m[4] ? +(m[3] + m[4]) : 0 }; };
// what a condition does (2024 rules)
export const COND = {
  Blinded: 'Cannot see. Attacks badly and is easier to hit.', Charmed: 'Cannot attack the one who charmed it.', Deafened: 'Cannot hear.', Frightened: 'Attacks and checks badly while it sees what it fears, and cannot come closer.', Grappled: 'Held: speed 0, attacks others badly.', Incapacitated: 'No actions, bonus actions or reactions.', Invisible: 'Cannot be seen. Attacks better and is harder to hit.', Paralyzed: 'Cannot move or act. Hits from close by are critical.', Petrified: 'Turned to stone.', Poisoned: 'Attacks and checks badly.', Prone: 'Lies on the ground. Standing up costs half the speed.', Restrained: 'Speed 0. Attacks badly and is easier to hit.', Stunned: 'Cannot move or act.', Unconscious: 'Asleep or knocked out.', Exhausted: 'Tired: every d20 is lower.', Jinxed: 'Lost in a riddle. Attacks and checks badly.', Singed: 'Afraid of the fire. Attacks badly.', Rallied: 'Rallied by its leader. Attacks and saves better.', Deadly: 'Has found the weak spot: the next hit is much worse.', Banished: 'Away on another plane.', Mazed: 'Lost in a maze on another plane. A clever mind finds the way out.', Confused: 'Nobody knows what it will do next. No bonus actions or reactions.', Dancing: 'Cannot stop dancing: it stays in place, attacks badly and is easier to hit.', Muddled: 'Muddled: its attacks, checks and concentration lose 1d6.', Stoning: 'Turning to stone. Held in place.', Sphered: 'Inside a ball of force: nothing goes in or out.', Ethereal: 'In the grey world beside ours: nothing touches it, and it touches nothing.', Befuddled: 'Its mind is broken: no spells and no magic.', Dominated: 'Fights for someone else. Pain may wake it.', Sickness: 'Badly sick: poisoned, and one kind of save is weak.', Polymorphed: 'Has the body of another creature.', Compelled: 'Must walk where the spell points.', Quiver: 'Two more shots as a bonus action.', Terror: 'Frightened to the bone, and hurt by it every turn.',
};
const NOACT = ['Incapacitated', 'Paralyzed', 'Petrified', 'Stunned', 'Unconscious', 'Laughing', 'Hypnotized', 'Drowsy'], STILL = ['Grappled', 'Restrained', 'Paralyzed', 'Petrified', 'Stunned', 'Unconscious', 'Hypnotized', 'Lifted', 'Dancing', 'Stoning'], HELPLESS = ['Paralyzed', 'Petrified', 'Stunned', 'Unconscious'];

export class Core {
  constructor(board, { light = 'bright', lamps = [], place = 'forest' } = {}) { this.board = board; this.light = light; this.lamps = lamps; this.place = place; this.cs = []; this.zones = []; this.order = []; this.round = 0; this.at = -1; this.n = 0; this.log = []; this.over = ''; this.watch = []; this.show = async () => {}; this.ask = async (c, q) => this.auto(c, q); }
  id(p) { return p + ++this.n; }
  get(id) { return this.cs.find(c => c.id === id); }
  get now() { return this.get(this.order[this.at]); }
  say(w, cls = '') { this.log.push({ r: this.round, w, cls }); if (this.log.length > 400) this.log.shift(); }
  async tell(ev) { if (ev.w) this.say(ev.w, ev.cls); await this.show(ev); }

  // ---- creatures
  addHero(h, { pos, ai = false, side = 'party' } = {}) {
    const s = sheet(h); if (h.hp == null) h.hp = s.max;
    const c = { id: 'h:' + h.id, kind: 'hero', side, name: h.name || 'Hero', h, ai, pos: { ...pos }, sz: 1, eff: [], used: {}, turn: {}, tags: new Set(['humanoid']), hp: Math.min(h.hp, s.max), temp: h.temp || 0 }; this.cs.push(c); this.fit(c); if (c.hp <= 0) c.hp = 1; if (h.tired) c.eff.push({ n: 'Exhausted', v: h.tired }); return c;
  }
  addMonster(m, { pos, side = 'foe', name, ai = true, hp, by } = {}) {   // m = a line of the monster list (data/monsters.js)
    const c = { id: this.id('m'), kind: 'monster', side, m, ai, by, pos: { ...pos }, sz: { Tiny: 1, Small: 1, Medium: 1, Large: 2, Huge: 3, Gargantuan: 4 }[m.size] || 1, eff: [], used: {}, turn: {}, tags: new Set([m.type, ...(m.tags || [])]), temp: 0 };
    const same = this.cs.filter(x => x.m?.name === m.name && x.side === side).length; c.name = name || m.name; c.label = c.name; if (!name && (same || m.many)) { c.no = same + 1; c.name = m.name + ' ' + c.no; if (same === 1) { const f = this.cs.find(x => x.m?.name === m.name && x.side === side && !x.no); if (f) { f.no = 1; f.name = m.name + ' 1'; } } }
    c.max = c.hp = hp ?? m.hp; this.cs.push(c); this.fit(c); return c;
  }
  fit(c) {   // numbers that come from the hero sheet or the monster list
    if (c.kind === 'hero') { const s = c.s = sheet(c.h); c.max = s.max; c.ab = s.m; c.pb = s.pb; c.lv = c.h.level; c.cls = c.h.cls; c.sub = s.sub; c.saves = Object.fromEntries(Object.entries(s.saves).map(([k, v]) => [k, v.mod])); c.res = new Set(s.res); c.vul = new Set(); c.imm = new Set(); c.condImm = new Set(); c.dark = s.dark / 5; c.passive = s.passive; c.size = s.size; c.speed = s.speed / 5; c.fly = 0; c.feats = new Set(featsOf(c.h).map(f => f[0])); c.inv = new Set(c.h.pick.inv || []); c.T = s.tags; }
    else { const m = c.m, mod = v => Math.floor((v - 10) / 2), A = ['str', 'dex', 'con', 'int', 'wis', 'cha']; c.ab = Object.fromEntries(A.map((a, i) => [a, mod(m.abil[i])])); c.pb = m.pb || 2; c.lv = Math.max(1, Math.ceil(m.cr)); c.saves = Object.fromEntries(A.map(a => [a, m.saves?.[a] ?? c.ab[a]])); c.res = new Set(m.res || []); c.vul = new Set(m.vul || []); c.imm = new Set(m.imm || []); c.condImm = new Set(m.condImm || []); c.dark = (m.dark ?? 0) / 5; c.passive = m.passive ?? 10 + c.ab.wis; c.size = m.size; c.speed = Math.max(1, m.speed / 5); c.fly = (m.fly || 0) / 5; c.feats = new Set(); c.inv = new Set(); c.T = {}; }
  }
  // the body of another creature (Polymorph and its relatives): its strength, speed and claws, but your own hit points
  wearBody(c) { const b = c.beast, A = ['str', 'dex', 'con', 'int', 'wis', 'cha'], old = c.ab; c.ab = Object.fromEntries(A.map((a, i) => [a, b.mind && i > 2 ? old[a] : Math.floor((b.abil[i] - 10) / 2)])); c.saves = Object.fromEntries(A.map(a => [a, Math.max(b.saves?.[a] ?? c.ab[a], b.mind ? c.saves[a] - old[a] + c.ab[a] : -9)])); c.speed = Math.max(1, b.speed / 5); c.fly = (b.fly || 0) / 5; c.dark = Math.max(b.mind ? c.dark : 0, (b.dark || 0) / 5); c.size = b.size; }
  morph(c, m, e) { if (c.beast) { c.beast = null; } this.cut(c, 'Polymorphed'); c.temp = 0; if (!this.put(c, { n: 'Polymorphed', ...e })) return false; c.beast = { name: m.name, ac: m.ac, speed: m.speed, fly: m.fly, attacks: m.attacks || [], tags: m.tags || [], look: m.look || m.name, multi: m.multi, size: m.size, abil: m.abil, saves: m.saves, imm: m.imm, res: m.res, dark: m.dark, poly: true, mind: !!e.mind }; this.wearBody(c); this.letGo(c); const z = { Large: 2, Huge: 3, Gargantuan: 4 }[m.size] || 1; c.sz = z; const p = this.canStand(c, c.pos) ? c.pos : this.nearFree(c.pos, c, 4); if (p) c.pos = p; else { c.sz = 1; } c.temp = m.hp; c.air = !!m.fly; return true; }
  get heroes() { return this.cs.filter(c => c.kind === 'hero'); }
  up(c) { return c && !c.dead && !c.gone && c.hp > 0; }
  live(side) { return this.cs.filter(c => this.up(c) && (!side || c.side === side)); }
  foes(c) { return this.cs.filter(x => this.up(x) && x.side !== c.side); }
  friends(c, self) { return this.cs.filter(x => !x.dead && !x.gone && x.side === c.side && (self || x !== c)); }
  onMap(c) { return !c.gone && !c.dead; }

  // ---- places. A big creature stands on sz x sz squares, pos is its first corner
  squares(c, p = c.pos) { const o = []; for (let y = 0; y < c.sz; y++) for (let x = 0; x < c.sz; x++) o.push({ x: p.x + x, y: p.y + y }); return o; }
  mid(c) { return { x: c.pos.x + c.sz / 2, y: c.pos.y + c.sz / 2 }; }
  gap(a, b, pa = a.pos, pb = b.pos) { const f = (p, s, q, t) => Math.max(q - (p + s - 1), p - (q + t - 1), 0); return Math.max(f(pa.x, a.sz || 1, pb.x, b.sz || 1), f(pa.y, a.sz || 1, pb.y, b.sz || 1)); }   // 1 = next to each other
  toSquare(a, p) { return this.gap(a, { pos: p, sz: 1 }); }
  on(x, y, not) { return this.cs.find(c => c !== not && this.onMap(c) && x >= c.pos.x && x < c.pos.x + c.sz && y >= c.pos.y && y < c.pos.y + c.sz); }
  level(p) { return this.board.level[p.y]?.[p.x] ?? 0; }
  canStand(c, p) { const W = this.zones.filter(z => z.solid); return this.squares(c, p).every(q => { if (W.length && W.some(z => z.set.has(key(q.x, q.y)))) return false; if (!this.board.free(q.x, q.y) && !(c.air && this.board.inside(q.x, q.y) && this.board.hide[q.y][q.x] < 2)) return false; return !this.on(q.x, q.y, c); }); }
  nearFree(p, c = { sz: 1 }, far = 6) { for (let r = 0; r <= far; r++) { const all = []; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (Math.max(Math.abs(x), Math.abs(y)) === r) all.push({ x: p.x + x, y: p.y + y }); all.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)); const f = all.find(q => this.canStand(c, q)); if (f) return f; } return null; }

  // ---- sight, cover and light
  // looks along a line, a little above the ground. 0 free, 1 something low, 2 a trunk or pillar, 3 a wall or the ground itself
  line(ax, ay, az, bx, by, bz, skipA, skipB) {
    const B = this.board, W = this.zones.filter(z => z.solid), n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 4) || 1; let worst = 0;
    for (let i = 1; i < n; i++) { const k = i / n, x = ax + (bx - ax) * k, y = ay + (by - ay) * k, X = Math.floor(x), Y = Math.floor(y); if (!B.inside(X, Y)) continue; if (skipA(X, Y) || skipB(X, Y)) continue; const z = az + (bz - az) * k, g = B.level[Y][X]; if (g > z || W.length && W.some(q => q.set.has(key(X, Y)))) return 3; const h = B.hide[Y][X]; if (h === 3 && g + 3 > z) return 3; if (h === 2 && g + 2.5 > z) worst = Math.max(worst, 2); if (h === 1 && g + .6 > z) worst = Math.max(worst, 1); } return worst;
  }
  // cover for b seen from a (a may also be a point): 0 none, 2 half, 5 three quarters, 9 total
  cover(a, b) {
    if (a !== b && (this.shut(b) || a.eff && this.shut(a))) return 9;
    const pa = a.pos ? a : { pos: { x: Math.floor(a.x), y: Math.floor(a.y) }, sz: 0, x: a.x, y: a.y }, inA = (x, y) => a.pos && x >= a.pos.x && x < a.pos.x + a.sz && y >= a.pos.y && y < a.pos.y + a.sz, inB = (x, y) => x >= b.pos.x && x < b.pos.x + b.sz && y >= b.pos.y && y < b.pos.y + b.sz;
    const za = this.level(pa.pos) + .9 + (a.air ? 1 : 0), zb = this.level(b.pos) + .7 + (b.air ? 1 : 0), e = .12, from = a.pos ? [[a.pos.x + e, a.pos.y + e], [a.pos.x + a.sz - e, a.pos.y + e], [a.pos.x + e, a.pos.y + a.sz - e], [a.pos.x + a.sz - e, a.pos.y + a.sz - e]] : [[a.x, a.y]], to = [[b.pos.x + e, b.pos.y + e], [b.pos.x + b.sz - e, b.pos.y + e], [b.pos.x + e, b.pos.y + b.sz - e], [b.pos.x + b.sz - e, b.pos.y + b.sz - e]]; let best = 9;
    for (const [x, y] of from) { let wall = 0, part = 0, low = 0; for (const [u, v] of to) { const r = this.line(x, y, za, u, v, zb, inA, inB); if (r === 3) wall++; else if (r === 2) part++; else if (r === 1) low++; } const hit = wall + part; const c = wall === 4 ? 9 : hit >= 3 ? 5 : hit >= 1 || low >= 2 ? 2 : 0; best = Math.min(best, c); if (!best) break; }
    if (best < 2 && a.pos) { const A = this.mid(a), B = this.mid(b), n = Math.ceil(Math.max(Math.abs(A.x - B.x), Math.abs(A.y - B.y)) * 4); for (let i = 1; i < n; i++) { const o = this.on(Math.floor(A.x + (B.x - A.x) * i / n), Math.floor(A.y + (B.y - A.y) * i / n)); if (o && o !== a && o !== b && this.up(o)) return 2; } }
    return best;
  }
  shut(c) { return !!(c.eff && c.eff.length && this.any(c, ['Sphered', 'Ethereal'])); }   // out of reach of everything
  lit(p) {   // 2 bright, 1 dim, 0 dark
    let l = { bright: 2, dim: 1, dark: 0 }[this.light]; if (l === 2) return 2; const see = (x, y, r) => { const d = Math.hypot(x - p.x - .5, y - p.y - .5); l = Math.max(l, d <= r ? 2 : d <= r * 2 ? 1 : 0); };
    for (const q of this.lamps) see(q.x + .5, q.y + .5, q.r || 4); for (const c of this.cs) if (this.onMap(c)) { const t = this.has(c, 'Light') || this.has(c, 'Torch'); if (t) see(c.pos.x + .5, c.pos.y + .5, t.v || 4); if (this.has(c, 'Outlined')) see(c.pos.x + .5, c.pos.y + .5, 1); } return l;
  }
  zonesAt(p) { return this.zones.filter(z => z.set.has(key(p.x, p.y))); }
  covers(z, c) { return this.squares(c).some(q => z.set.has(key(q.x, q.y))); }
  veil(p) { return this.zonesAt(p).some(z => z.fog); }
  sees(a, b) {   // can a see b?
    if (a === b) return true; if (this.has(a, 'Blinded') || this.has(a, 'Unconscious')) return this.blindsight(a) >= this.gap(a, b); const d = this.gap(a, b), feel = Math.max(this.blindsight(a), a.m?.true ? a.m.true / 5 : 0) >= d; if (this.cover(a, b) === 9) return false; if (feel) return true;
    if (this.has(b, 'Invisible') && !this.has(b, 'Outlined') && !this.has(b, 'Lit') && !this.has(a, 'SeeInvisible')) return false; const ma = { x: a.pos.x, y: a.pos.y }, mb = { x: b.pos.x, y: b.pos.y }, dark = a.inv?.has("Devil's Sight");
    if (this.zones.some(z => z.fog && !(dark && z.kind === 'dark') && this.crosses(z, ma, mb))) return false;
    return this.lit(mb) > 0 || (a.dark || 0) + (this.has(a, 'Darkvision')?.v || 0) >= d || dark && d <= 24;
  }
  blindsight(a) { return Math.max(a.m?.blind ? a.m.blind / 5 : 0, a.T?.blind || a.T?.skulker ? 2 : 0); }
  crosses(z, a, b) { const n = Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)); for (let i = 0; i <= n; i++) { const k = n ? i / n : 0; if (z.set.has(key(Math.round(a.x + (b.x - a.x) * k), Math.round(a.y + (b.y - a.y) * k)))) return true; } return false; }

  // ---- effects on a creature: conditions and spell effects in one list
  // { n: name, by: id, left: rounds, until: [id, 'start'|'end'], save: {ab, dc, when}, conc: id of the one who concentrates, v: value, hurt: ends when damaged }
  has(c, n) { return c.eff.find(e => e.n === n); }
  any(c, list) { return list.find(n => this.has(c, n)); }
  off(c) { return c.hp <= 0 || !!this.any(c, NOACT); }
  still(c) { return !!this.any(c, STILL); }
  helpless(c) { return c.hp <= 0 || !!this.any(c, HELPLESS); }
  put(c, e) {   // returns true when the effect holds
    if (c.condImm.has(e.n) || c.dead) return false; const holds = { Sleep: 'Unconscious' }[e.n]; if (holds && c.condImm.has(holds)) return false; if (e.n === 'Frightened' && this.has(c, 'Heroism')) return false; if (['Restrained', 'Paralyzed', 'Grappled', 'Stoning'].includes(e.n) && this.has(c, 'Freedom')) return false; if (['Dominated', 'Dancing', 'Compelled'].includes(e.n) && c.condImm.has('Charmed') || e.n === 'Stoning' && (c.condImm.has('Petrified') || c.tags.has('construct')) || ['Sickness'].includes(e.n) && c.condImm.has('Poisoned') || e.n === 'Terror' && c.condImm.has('Frightened')) return false; if (this.guarded(c, e.n)) return false;
    if (['Charmed', 'Frightened', 'Dueled', 'Mad'].includes(e.n) && (this.has(c, 'Calm') || this.has(c, 'EvilGood') && this.odd(this.get(e.by)))) return false; if (['Charmed', 'Frightened'].includes(e.n) && this.has(c, 'Rage') && c.sub === 'Path of the Berserker' && c.lv >= 6) return false;
    const old = this.has(c, e.n); if (old && !e.stack) { if ((old.left ?? 1e9) >= (e.left ?? 1e9) && old.conc && old.conc !== e.conc) return true; this.cut(c, old); } c.eff.push({ ...e }); if (this.off(c)) { if (c.conc) this.loose(c); c.eff = c.eff.filter(x => x.n !== 'Rage' || !this.any(c, HELPLESS)); this.letGo(c); } if (['Unconscious'].includes(e.n) && !c.condImm.has('Prone') && !this.has(c, 'Prone')) c.eff.push({ n: 'Prone' }); if (this.still(c)) c.move = 0; this.took(c, e); return true;
  }
  guarded(c, n) { return c.eff.some(e => e.block?.includes(n)) || this.cs.some(p => p.cls === 'Paladin' && p.side === c.side && this.up(p) && !this.off(p) && this.gap(p, c) <= (p.lv >= 18 ? 6 : 2) && (n === 'Frightened' && p.lv >= 10 || n === 'Charmed' && p.sub === 'Oath of Devotion' && p.lv >= 7)); }
  // effects that take someone away or change their side
  took(c, e) {
    if (['Banished', 'Mazed'].includes(e.n)) { this.letGo(c); if (c.conc) this.loose(c); c.gone = c.away = true; (this.later ??= []).push({ k: 'vanish', c }); }
    if (e.n === 'Dominated') { const by = this.get(e.by); if (by && by.side !== c.side) { c.side0 = c.side; c.ai0 = c.ai; c.side = by.side; c.ai = true; } }
  }
  gave(c, e) {
    if (['Banished', 'Mazed'].includes(e.n) && c.away && !this.any(c, ['Banished', 'Mazed'])) { c.gone = c.away = false; if (e.n === 'Banished' && this.fullTerm && c.kind === 'monster' && ['aberration', 'celestial', 'elemental', 'fey', 'fiend'].some(t => c.tags.has(t))) { c.dead = true; this.say(`${c.name} never comes back.`, 'good'); return; } const p = this.nearFree(c.pos, c, 14); if (p) c.pos = p; (this.later ??= []).push({ k: 'blink', c, to: c.pos }); this.say(`${c.name} is back.`); }
    if (e.n === 'Dominated' && c.side0) { c.side = c.side0; c.ai = c.ai0; c.side0 = undefined; this.say(`${c.name} is free again.`); }
    if (e.n === 'Polymorphed' && c.beast) { c.beast = null; c.look = null; c.air = !!c.fly; c.temp = 0; c.sz = c.kind === 'hero' ? 1 : { Large: 2, Huge: 3, Gargantuan: 4 }[c.m.size] || 1; const { hp, max } = c; this.fit(c); if (c.kind !== 'hero') c.max = max; c.hp = hp; if (!this.canStand(c, c.pos)) c.pos = this.nearFree(c.pos, c, 9) || c.pos; (this.later ??= []).push({ k: 'shape', c }); this.say(`${c.name} is back in the old shape.`); }
    if (e.n === 'Lifted' && e.fall && !c.air && this.up(c)) (this.ends ??= []).push({ fall: c, n: e.fall });
  }
  aura(c, kind) { return this.zones.find(z => z.kind === kind && z.side === c.side && this.covers(z, c)); }
  sumOf(c, k) { let v = 0; for (const e of c.eff) if (e[k]) v += e[k]; return v; }
  odd(c) { return !!c && ['aberration', 'celestial', 'elemental', 'fey', 'fiend', 'undead'].some(t => c.tags.has(t)); }
  cut(c, e) { const x = typeof e === 'string' ? this.has(c, e) : e; if (!x) return false; c.eff = c.eff.filter(y => y !== x); if (x.n === 'Aid') c.hp = Math.min(c.hp, this.maxOf(c)); if (x.after) this.put(c, { n: x.after, until: [c.id, 'end'] }); this.gave(c, x); return true; }
  cutBy(id, n) { for (const c of this.cs) c.eff = c.eff.filter(e => !(e.by === id && e.n === n)); }
  letGo(c) { for (const x of this.cs) x.eff = x.eff.filter(e => !(e.n === 'Grappled' && e.by === c.id)); }
  // concentration: one spell at a time; when it breaks, everything it holds ends
  focus(c, spell, left, level = 0) { if (c.conc) this.loose(c, true); c.conc = { spell, left, level }; }
  loose(c, quiet) { const s = c.conc; if (!s) return; c.conc = null; for (const x of this.cs) for (const e of x.eff.filter(e => e.conc === c.id)) this.cut(x, e); for (const z of this.zones) if (z.conc === c.id && z.onEnd) (this.ends ??= []).push({ zone: z }); this.zones = this.zones.filter(z => z.conc !== c.id); for (const x of this.cs) if (x.concBy === c.id && !x.dead) x.gone = true; if (!quiet) { this.say(`${c.name} loses ${s.spell}.`); this.later ??= []; this.later.push({ k: 'lose', c, spell: s.spell }); } }
  async flush() { for (;;) { while (this.later?.length) await this.show(this.later.shift()); const e = this.ends?.shift(); if (!e) return; await this.finish?.(e); } }

  // ---- numbers that effects change
  ac(c) {
    let a = c.kind === 'hero' ? c.s.ac : c.m.ac; const e = n => this.has(c, n); if (c.beast) a = Math.max(c.beast.ac, c.sub === 'Circle of the Moon' ? 13 + c.ab.wis : 0); if (e('MageArmor') && !(c.kind === 'hero' && c.s.armored)) a = Math.max(a, 13 + c.ab.dex + (c.kind === 'hero' && c.h.equip?.shield && c.s.armorTraining.includes('shield') ? 2 : 0)); if (e('Barkskin')) a = Math.max(a, 17);
    if (e('Shielded')) a += 5; if (e('Faith')) a += 2; if (e('Haste')) a += 2; if (e('Bond')) a += 1; if (e('Slowed')) a -= 2; if (e('Cracked')) a -= 2; if (e('Dodgy')) a += e('Dodgy').v; if (e('Banked')) a += e('Banked').v; return a + (c.acUp || 0) + this.sumOf(c, 'ac');
  }
  pace(c) {   // speed in squares
    if (this.still(c)) return 0; let s = c.beast ? c.beast.speed / 5 : c.speed; const e = n => this.has(c, n); if (e('Longstrider')) s += 2; if (c.sub === 'Gloom Stalker' && this.round === 1) s += 2; if (e('LargeForm')) s += 2; s += this.sumOf(c, 'fast'); if (this.cs.some(p => p.sub === 'Oath of Glory' && p.lv >= 7 && p.side === c.side && this.up(p) && this.gap(p, c) <= (p.lv >= 18 ? 6 : 2))) s += 2; for (const x of c.eff) if (x.slow) s -= x.slow === 'half' ? Math.floor(s / 2) : x.slow; if (e('Exhausted')) s -= e('Exhausted').v; if (e('Lullaby')) s = 0; let f = this.flies(c); if (f) s = Math.max(s, f); if (e('Haste')) s *= 2; if (e('Slowed')) s = Math.floor(s / 2); if (e('NoSpeed')) s = 0; return Math.max(0, Math.floor(s));
  }
  flies(c) { return this.has(c, 'Fly') ? (this.has(c, 'Fly').v || 12) : c.beast?.fly ? c.beast.fly / 5 : c.fly || 0; }

  // ---- the d20. adv and dis are lists of reasons
  d20(c, bonus, { adv = [], dis = [], kind = 'check', ab, floor10, conc } = {}) {
    adv = [...adv]; dis = [...dis]; const parts = []; const edge = adv.length && dis.length ? 0 : adv.length ? 1 : dis.length ? -1 : 0, one = () => { let v = roll(20); if (v === 1 && c.kind === 'hero' && c.h.species === 'Halfling') v = roll(20); return v; };
    const rolls = edge ? [one(), one()] : [one()]; let die = edge > 0 ? Math.max(...rolls) : Math.min(...rolls); const por = this.has(c, 'Portent'); if (por) { die = por.v; rolls.unshift(die); parts.push(['Portent', 0]); this.cut(c, por); } if (floor10 && die < 10) die = 10; const more = (n, w, s = 1) => { const v = roll(n) * s; parts.push([w, v]); bonus += v; };
    if (kind !== 'check') { if (this.has(c, 'Bless')) more(4, 'Bless'); if (this.has(c, 'Bane')) more(4, 'Bane', -1); } if (kind === 'save' && this.has(c, 'Slivered')) { more(4, 'Mind Sliver', -1); this.cut(c, 'Slivered'); } if (kind === 'check' && this.has(c, 'Guidance')) more(4, 'Guidance'); if (this.has(c, 'Exhausted')) { const v = -2 * this.has(c, 'Exhausted').v; parts.push(['Exhaustion', v]); bonus += v; } if (this.has(c, 'Muddled') && (kind !== 'save' || conc)) more(6, 'Muddled', -1); if (kind === 'save' && this.has(c, 'Bond')) { bonus++; }
    return { rolls, die, edge, adv, dis, parts, bonus, total: die + bonus };
  }
  saveEdge(c, ab, { cond, spell, by } = {}) {
    const adv = [], dis = [], s = c.s; for (const e of c.eff) { if (e.advSave && (e.advSave === true || e.advSave.includes(ab))) adv.push(e.word || e.spell || e.n); if (e.disSave && (e.disSave === true || e.disSave.includes(ab))) dis.push(e.word || e.spell || e.n); if (e.advCond?.includes(cond)) adv.push(e.word || e.spell || e.n); if (e.advMagic && spell) adv.push(e.word || e.spell || e.n); if (e.once && (e.disSave || e.advSave)) this.cut(c, e); } if (this.aura(c, 'holy')) adv.push('Holy Aura'); if (spell && this.aura(c, 'power')) adv.push('Circle of Power'); if (['Blinded', 'Charmed', 'Deafened', 'Frightened', 'Paralyzed', 'Poisoned', 'Stunned'].includes(cond) && this.aura(c, 'purity')) adv.push('Aura of Purity'); if (s) { if (s.advAbil.has(ab)) adv.push(c.cls === 'Barbarian' ? 'Danger Sense' : 'Gnomish Cunning'); if (cond && s.advSave.has(cond)) adv.push(c.h.species); } if (c.T?.advSpell || (c.m?.tags?.includes('magicres') || c.s?.power?.advSpell) && spell) adv.push('Magic Resistance'); if (this.has(c, 'Rage') && ab === 'str') adv.push('Rage'); if (ab === 'dex' && this.has(c, 'Dodge') && !this.still(c)) adv.push('Dodge'); if (ab === 'dex' && this.has(c, 'Restrained')) dis.push('Restrained'); if (this.has(c, 'Haste') && ab === 'dex') adv.push('Haste'); if (this.has(c, 'Hope') && ab === 'wis') adv.push('Beacon of Hope'); if (this.has(c, 'Antidote') && cond === 'Poisoned') adv.push('Protection from Poison'); if (this.has(c, 'Weak') && ab === 'str') dis.push('Weak'); if (this.has(c, 'Hexed')?.v === ab) dis.push('Hex'); if (this.has(c, 'Fumble')) { dis.push('Brutal Strike'); this.cut(c, 'Fumble'); } if (this.has(c, 'EvilGood') && this.odd(this.get(by)) && ['Charmed', 'Frightened'].includes(cond)) adv.push('Protected');
    const big = this.has(c, 'Size'); if (ab === 'str' && big) (big.v > 0 ? adv : dis).push(big.v > 0 ? 'Enlarged' : 'Reduced'); return { adv, dis };
  }
  async save(c, ab, dc, o = {}) {   // a saving throw
    const auto = ['str', 'dex'].includes(ab) && this.helpless(c), e = this.saveEdge(c, ab, o), aura = this.cs.find(x => x !== c && x.side === c.side && x.cls === 'Paladin' && x.lv >= 6 && this.up(x) && !this.off(x) && this.gap(x, c) <= (x.lv >= 18 ? 6 : 2)); let b = (c.saves[ab] ?? 0) + (aura ? Math.max(1, aura.ab.cha) : 0); if (this.has(c, 'Slowed') && ab === 'dex') b -= 2; if (o.cover) b += o.cover;
    const r = this.d20(c, b, { adv: [...e.adv, ...(o.adv || [])], dis: [...e.dis, ...(o.dis || [])], kind: 'save', ab, conc: o.conc }); r.dc = dc; r.ab = ab; r.ok = !auto && r.total >= dc; if (auto) r.auto = true; else if (!r.ok) await this.rescue(c, r, 'save', o); if (!r.ok && c.m?.legres > (c.used.legend || 0) && o.big !== false) { c.used.legend = (c.used.legend || 0) + 1; r.ok = true; r.legend = true; } return r;
  }
  skill(c, name) { if (c.kind === 'hero') { const s = c.s.skills[name]; return s ? s.mod : c.ab[name] ?? 0; } return c.m.skills?.[name] ?? c.ab[SKILLS[name]] ?? 0; }
  async check(c, name, dc, o = {}) {   // a check with a skill (or an ability)
    const ab = SKILLS[name] || name, adv = [...(o.adv || [])], dis = [...(o.dis || [])]; if (this.any(c, ['Poisoned', 'Sickness'])) dis.push('Poisoned'); for (const e of c.eff) { if (e.advCheck) adv.push(e.word || e.spell || e.n); if (e.disCheck) dis.push(e.word || e.spell || e.n); } const f = this.has(c, 'Frightened'); if (f && this.get(f.by) && this.sees(c, this.get(f.by))) dis.push('Frightened'); if (this.has(c, 'Rage') && ab === 'str') adv.push('Rage'); if (this.has(c, 'Hexed')?.v === ab) dis.push('Hex'); if (this.has(c, 'Enhance')?.v === ab) adv.push('Enhance Ability'); if (this.has(c, 'Weak') && ab === 'str') dis.push('Weak'); if (name === 'Stealth' && c.s?.noisy) dis.push('Noisy armor'); if (c.s?.adv?.has(name)) adv.push('Magic item'); if (name === 'Stealth' && this.has(c, 'Trickster')) adv.push('Blessing of the Trickster'); if (this.has(c, 'LargeForm') && ab === 'str') adv.push('Large Form');
    let b = this.skill(c, name); if (name === 'Stealth' && this.has(c, 'Trace')) b += 10; const r = this.d20(c, b, { adv, dis, ab, floor10: c.cls === 'Rogue' && c.lv >= 7 && c.s.skills[name]?.prof }); if (ab === 'cha' && this.has(c, 'Glib') && r.die < 15) { r.total += 15 - r.die; r.die = 15; } r.dc = dc; r.ok = dc == null || r.total >= dc; r.skill = name; if (!r.ok) await this.rescue(c, r, 'check', o); return r;
  }

  // ---- damage. parts: [{n: amount, type}]
  soak(c, parts, { magic, spell } = {}) {
    const o = []; for (const p of parts) { let n = p.n, w = ''; const t = p.type, phys = ['bludgeoning', 'piercing', 'slashing'].includes(t); if (c.imm.has(t) || c.beast?.imm?.includes(t) || c.eff.some(e => e.imm?.includes(t))) { o.push({ ...p, n: 0, w: 'immune' }); continue; }
      if (phys && c.T?.ham && c.s?.heavy && !spell) n = Math.max(0, n - c.pb); const rage = this.has(c, 'Rage'), half = c.res.has(t) && !p.pierce || c.beast?.res?.includes(t) || c.eff.some(e => e.res && (e.res === 'all' ? t !== 'force' : e.res.includes(t))) || t === 'necrotic' && this.aura(c, 'life') || t === 'poison' && this.aura(c, 'purity') || ['necrotic', 'psychic', 'radiant'].includes(t) && this.cs.some(p => p.sub === 'Oath of the Ancients' && p.lv >= 7 && p.side === c.side && this.up(p) && this.gap(p, c) <= (p.lv >= 18 ? 6 : 2)) || rage && (phys || c.sub === 'Path of the Wild Heart' && rage.v === 'Bear' && !['force', 'necrotic', 'psychic', 'radiant'].includes(t)) || this.has(c, 'Energy')?.v === t || this.has(c, 'Antidote') && t === 'poison' || this.has(c, 'Bond') || this.has(c, 'Petrified') || this.has(c, 'Gas') && phys || c.kind === 'hero' && c.sub === 'Aberrant Sorcery' && c.lv >= 6 && t === 'psychic' || spell && c.sub === 'Abjurer' && c.lv >= 14;
      if (half) { n = Math.floor(n / 2); w = 'halved'; } if (c.vul.has(t)) { n *= 2; w = 'doubled'; } const r = this.has(c, 'Resistance'); if (r && r.v === t && r.turn !== this.stamp) { n = Math.max(0, n - roll(4)); r.turn = this.stamp; } o.push({ ...p, n, w }); } return o;
  }
  get stamp() { return this.round + ':' + this.at; }
  hurt(c, parts, o = {}) {   // changes the hit points and says what happened
    if (c.dead || c.gone || this.shut(c)) return { c, amount: 0, parts: [] }; parts = this.soak(c, parts.filter(p => p.n > 0), o); let n = sum(parts.map(p => p.n)); const r = { c, parts, amount: n, from: c.hp, crit: o.crit }; if (n <= 0) return r; if (c.m?.noregen && parts.some(p => p.n > 0 && c.m.noregen.includes(p.type))) c.noregen = true;
    if (o.min1 && n >= c.hp) n = r.amount = Math.max(0, c.hp - 1); const ward = this.has(c, 'Ward'); if (ward && n > 0) { const w = Math.min(ward.v, n); ward.v -= w; n -= w; r.ward = w; if (ward.v <= 0 && c.cls !== 'Wizard') this.cut(c, ward); } if (c.temp > 0) { const t = Math.min(c.temp, n); c.temp -= t; n -= t; r.temp = t; r.frost = this.has(c, 'Agathys')?.v; if (!c.temp) { this.cut(c, 'Agathys'); if (c.beast?.poly) this.cut(c, 'Polymorphed'); } }
    const was = c.hp; c.hp = Math.max(0, c.hp - n); r.took = was - c.hp; r.over = n - was; const bond = this.has(c, 'Bond'); if (bond) { const p = this.get(bond.by); if (this.up(p) && p !== c) r.also = { c: p, n: r.amount }; }
    if (was > 0 && c.hp === 0) { r.down = true; } else if (was === 0 && c.kind === 'hero') { r.hitDown = true; } for (const e of c.eff.filter(e => e.hurt)) this.cut(c, e); return r;
  }
  // everything that follows damage: concentration, falling, waking up
  async after(list, { by, spell } = {}) {
    for (const r of list) { const c = r.c; if (!r.amount) continue; if (r.also) { const x = this.hurt(r.also.c, [{ n: r.also.n, type: 'bond' }]); await this.tell({ k: 'hurt', list: [x], w: `${x.c.name} shares ${x.amount} damage.` }); await this.after([x], {}); }
      if (r.hitDown) { c.ds.bad += r.crit ? 2 : 1; await this.tell({ k: 'dying', c, w: `${c.name} fails a death save.` }); if (c.ds.bad >= 3 || r.amount >= c.max) await this.die(c, by); continue; }
      if (r.down) { await this.fall(c, r, by); continue; } if (c.conc) await this.hold(c, r.amount, by); const dom = this.has(c, 'Dominated'); if (dom) { const s = await this.save(c, 'wis', dom.dc, { big: false }); await this.tell({ k: 'shake', c, r: s, n: 'Dominated', w: `${c.name} ${s.ok ? 'breaks the spell' : 'still obeys'} (${s.total} against ${s.dc}).` }); if (s.ok) this.cut(c, dom); } const l = this.has(c, 'Laughing'); if (l) { const s = await this.save(c, 'wis', l.save.dc, { adv: ['Damage'], big: false }); if (s.ok) { this.cut(c, l); await this.tell({ k: 'free', c, w: `${c.name} stops laughing.` }); } } if (this.hurtReact) await this.hurtReact(c, r, by, spell); }
    await this.flush(); this.check4end();
  }
  async hold(c, dmg, by) { if (c.cls === 'Ranger' && c.lv >= 13 && c.conc.spell === "Hunter's Mark") return; const dc = Math.min(30, Math.max(10, Math.floor(dmg / 2))), adv = []; if (c.T?.warCaster) adv.push('War Caster'); if (c.inv.has('Eldritch Mind')) adv.push('Eldritch Mind'); const what = c.conc.spell, r = await this.save(c, 'con', dc, { adv, dis: by?.T?.mageSlayer ? ['Mage Slayer'] : [], big: false, conc: true }); await this.tell({ k: 'focus', c, r, spell: what, w: `${c.name} ${r.ok ? 'keeps' : 'loses'} ${what} (${r.total} against ${dc}).` }); if (!r.ok) { this.loose(c, true); await this.show({ k: 'lose', c, spell: what }); } }
  async fall(c, r, by) {
    if (this.stand2) { if (await this.stand2(c, r, by)) return; } if (c.beast) await this.unshape(c, true);
    if (c.kind === 'hero' && c.h.species === 'Orc' && !this.spent(c, 'relentless') && r.over < c.max) { this.spend(c, 'relentless'); c.hp = 1; await this.tell({ k: 'stand', c, w: `${c.name} refuses to fall: 1 hit point.` }); return; }
    if (this.has(c, 'Rage') && c.lv >= 11 && r.over < c.max) { const dc = 10 + 5 * (c.used.relrage || 0); c.used.relrage = (c.used.relrage || 0) + 1; const s = await this.save(c, 'con', dc); if (s.ok) { c.hp = c.lv * 2; await this.tell({ k: 'stand', c, w: `Relentless Rage: ${c.name} stands with ${c.hp} hit points.` }); return; } }
    if (this.has(c, 'DeathWard')) { this.cut(c, 'DeathWard'); c.hp = 1; await this.tell({ k: 'stand', c, w: `Death Ward: ${c.name} stays up with 1 hit point.` }); return; }
    if (c.m?.tags?.includes('fortitude') && !r.crit && !r.parts.some(p => p.type === 'radiant')) { const s = await this.save(c, 'con', 5 + r.amount, { big: false }); if (s.ok) { c.hp = 1; await this.tell({ k: 'stand', c, w: `${c.name} will not stay down (${s.total} against ${s.dc}).` }); return; } }
    if (c.conc) this.loose(c); this.letGo(c); if (c.kind === 'hero') { if (r.over >= c.max) return this.die(c, by); c.eff = c.eff.filter(e => e.conc || e.left > 100 || e.n === 'Hexed'); c.eff.push({ n: 'Unconscious', dying: true }, { n: 'Prone' }); c.ds = { ok: 0, bad: 0 }; c.stable = false; await this.tell({ k: 'down', c, w: `${c.name} falls unconscious.`, cls: 'bad' }); } else await this.die(c, by); if (by && this.killed) await this.killed(by, c); this.check4end();
  }
  async die(c, by) { c.dead = true; c.hp = 0; if (c.side0) { c.side = c.side0; c.side0 = undefined; } c.eff = []; if (c.conc) this.loose(c); this.letGo(c); this.zones = this.zones.filter(z => z.aura !== c.id); for (const x of this.cs) { x.eff = x.eff.filter(e => !(e.by === c.id && ['Grappled', 'Frightened', 'Charmed', 'Dueled', 'Marked', 'Hexed', 'Vowed', 'Linked'].includes(e.n))); if (x.master === c.id && !x.dead) x.gone = true; } await this.tell({ k: 'die', c, w: c.kind === 'hero' ? `${c.name} dies.` : `${c.name} is defeated.`, cls: c.side === 'foe' ? 'good' : 'bad' }); await this.flush(); if (c.kind !== 'hero' && by && this.killed) await this.killed(by, c); if (c.m?.burst && this.deathBurst) await this.deathBurst(c); this.check4end(); }
  heal(c, n, by) { if (c.dead || this.has(c, 'NoHeal')) return { c, amount: 0 }; const was = c.hp, max = this.maxOf(c); c.hp = Math.min(max, c.hp + n); const r = { c, amount: c.hp - was, up: was === 0 && c.hp > 0 }; if (r.up) { c.eff = c.eff.filter(e => !e.dying); c.ds = null; c.stable = false; } return r; }
  maxOf(c) { return c.max + (this.has(c, 'Aid')?.v || 0) - (c.drain || 0); }
  addTemp(c, n) { c.temp = Math.max(c.temp, n); return n; }
  check4end() { if (this.over) return; if (!this.cs.some(c => c.side === 'foe' && (this.up(c) || c.away && !c.dead) && !c.fled)) this.over = 'won'; else if (!this.cs.some(c => (c.side0 || c.side) === 'party' && c.kind === 'hero' && (this.up(c) || c.away && !c.dead))) this.over = 'lost'; }

  // ---- things that run out (kept on the hero between fights)
  bag(c) { return c.kind === 'hero' ? c.h.used : c.used; }
  spent(c, id) { const r = c.s?.res2.find(r => r.id === id), u = this.bag(c)[id] || 0; return u >= (r ? r.max : 1); }
  left(c, id) { const r = c.s?.res2.find(r => r.id === id); return r ? Math.max(0, r.max - (c.h.used[id] || 0)) : 0; }
  useSlot(c, l) { if ((c.extraSlot?.[l] || 0) > 0) c.extraSlot[l]--; else this.spend(c, 'slot' + l); }
  spend(c, id, n = 1) { const b = this.bag(c); b[id] = (b[id] || 0) + n; }
  slots(c, l) { return c.s ? Math.max(0, (c.s.slots[l] || 0) - (c.h.used['slot' + l] || 0)) + (c.extraSlot?.[l] || 0) : c.m?.slots?.[l] ? c.m.slots[l] - (c.used['slot' + l] || 0) : 0; }

  // ---- walking
  stepCost(c, a, b) {   // from square a to its neighbour b, in squares of movement
    const B = this.board; let cost = 1, up = 0; const fly = c.air, sq = this.squares(c, b); for (const q of sq) { if (!B.inside(q.x, q.y)) return Infinity; if (!B.free(q.x, q.y) && !(fly && B.hide[q.y][q.x] < 2)) return Infinity; const o = this.on(q.x, q.y, c); if (o && !this.ghost(c)) { if (o.side !== c.side && !this.off(o) && Math.abs(o.sz - c.sz) < 2 && !(c.h?.species === 'Halfling' && o.sz >= c.sz && this.up(o) && o.size !== 'Small')) return Infinity; cost = 2; } if (!fly) { up = Math.max(up, B.level[q.y][q.x] - B.level[a.y][a.x]); if ((B.water[q.y][q.x] && !this.swims(c) || B.rough?.[q.y][q.x]) && !this.has(c, 'Freedom')) cost = 2; } }
    if (a.x !== b.x && a.y !== b.y && !fly) { const W = this.zones.filter(z => z.solid), p = (x, y) => B.inside(x, y) && (B.hide[y][x] === 3 || W.some(z => z.set.has(key(x, y)))); if (p(a.x, b.y) || p(b.x, a.y)) return Infinity; } for (const z of this.zones) if (z.slow && sq.some(q => z.set.has(key(q.x, q.y))) && !(z.friend === c.side) && !(fly && z.ground) && !this.has(c, 'Freedom')) cost = Math.max(cost, z.slow);
    if (up > 1 && !(up <= 2 && c.speedClimb)) return Infinity; if (up > 0) cost += this.climbs(c) ? up : 2 * up; if (this.has(c, 'Prone')) cost++; const f = this.has(c, 'Frightened'); if (f) { const s = this.get(f.by); if (s && this.gap(c, s, b) < this.gap(c, s, a) && this.sees(c, s)) return Infinity; } for (const z of this.zones) { if (!z.solid && !z.cage && !z.shell) continue; const was = this.squares(c, a).some(q => z.set.has(key(q.x, q.y))), will = sq.some(q => z.set.has(key(q.x, q.y))); if (z.solid && will || z.cage && was !== will || z.cage && sq.some(q => z.set.has(key(q.x, q.y))) && !sq.every(q => z.set.has(key(q.x, q.y))) || z.shell && !was && will && c.id !== z.by && !c.tags.has('undead') && !c.tags.has('construct')) return Infinity; } return cost;
  }
  swims(c) { return !!c.m?.swim || c.cls === 'Ranger' && c.lv >= 6 || c.sub === 'Circle of the Sea' && c.lv >= 6 || c.sub === 'Warrior of the Elements' && c.lv >= 11 || c.h?.pick.aspect?.[0] === 'Salmon'; }
  climbs(c) { return !!(c.m?.climb || c.T?.athlete || this.has(c, 'Spider') || c.sub === 'Thief' || c.cls === 'Ranger' && c.lv >= 6 || c.h?.pick.aspect?.[0] === 'Panther'); }
  ghost(c) { return c.m?.tags?.includes('ghost') || this.has(c, 'Ethereal'); }
  reach(c, budget = c.move, wary = false) {   // every square that can be reached: Map("x,y" -> {x, y, cost, from})
    const seen = new Map(), start = { ...c.pos, cost: 0, go: 0, from: null }, open = [start]; seen.set(key(c.pos.x, c.pos.y), start);
    while (open.length) { let i = 0; for (let j = 1; j < open.length; j++) if (open[j].cost < open[i].cost) i = j; const n = open.splice(i, 1)[0]; if (n.done) continue; n.done = true;
      for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) { if (!dx && !dy) continue; const p = { x: n.x + dx, y: n.y + dy }, k = key(p.x, p.y), old = seen.get(k); if (old?.done) continue; const s = this.stepCost(c, n, p); if (s === Infinity) continue; let extra = 0; if (wary) for (const z of this.zones) if (this.fears(c, z) && z.set.has(k)) extra += 6; const go = n.go + s, cost = n.cost + s + extra + (dx && dy ? .001 : 0); if (go <= budget && (!old || cost < old.cost)) { const q = { ...p, cost, go, from: n }; seen.set(k, q); open.push(q); } } }
    return seen;
  }
  fears(c, z) { return !!(z.dmg || z.cond || z.stink) && z.friend !== c.side; }
  spots(c, budget = c.move) { const m = this.reach(c, budget), o = new Map(); for (const [k, n] of m) if (n.from && this.canStand(c, n)) o.set(k, n); return o; }
  path(n) { const o = []; for (let q = n; q; q = q.from) o.unshift({ x: q.x, y: q.y }); return o; }
  // walks along squares; stops when something catches it. returns true when it arrived
  async walk(c, path, o = {}) { const r = await this.stride(c, path, o); await this.apart(c); return r; }
  // nobody ends in the space of someone else
  async apart(c) { if (!this.onMap(c) || this.canStand(c, c.pos)) return; const p = this.nearFree(c.pos, c, 8); if (p) { c.pos = p; await this.show({ k: 'slide', c, to: p }); } }
  async stride(c, path, { free = false, safe = false } = {}) {
    let seg = [path[0]]; const out = async () => { if (seg.length > 1) await this.show({ k: 'walk', c, steps: seg }); seg = [{ ...c.pos }]; };
    for (let i = 1; i < path.length; i++) { const b = path[i], cost = free ? 0 : this.stepCost(c, c.pos, b); if (cost === Infinity || cost > c.move) break;
      if (!safe && !this.has(c, 'Disengage')) for (const e of this.foes(c)) { const r = this.threat(e); if (r && this.gap(e, c) <= r && this.gap(e, c, e.pos, b) > r && this.canOpp(e, c)) { await out(); const s = await this.opportunity(e, c); if (!this.up(c) || this.still(c) || s) return false; } }
      const was = { ...c.pos }; c.pos = { ...b }; c.move -= cost; c.moved = (c.moved || 0) + 1; c.run = c.dir && c.dir[0] === b.x - was.x && c.dir[1] === b.y - was.y ? c.run + 1 : 1; c.dir = [b.x - was.x, b.y - was.y]; seg.push({ ...b }); for (const z of this.zones) if (z.aura === c.id) this.moveAura(z, c); for (const g of this.cs) { const e = this.has(g, 'Grappled'); if (e && e.by === c.id && this.gap(g, c) > 1) { if (this.canStand(g, was)) { g.pos = was; await this.show({ k: 'slide', c: g, to: was }); } else this.cut(g, e); } }
      if (!c.air) { const drop = this.level(was) - this.level(b); if (drop >= 2 && !free) { await out(); await this.tumble(c, drop); if (!this.up(c)) return false; } }
      if (this.enter) { const stop = await this.enter(c, was, out); if (stop || !this.up(c) || this.still(c)) { await out(); return false; } }
      for (const e of this.foes(c)) if (e.T?.polearm && e.reactLeft && this.gap(e, c) <= 2 && this.gap(e, c, e.pos, was) > 2 && this.canOpp(e, c) && ['Quarterstaff', 'Spear', 'Glaive', 'Halberd', 'Pike', 'Lance'].includes(e.h?.equip?.main)) { await out(); await this.opportunity(e, c, 'Polearm Master'); if (!this.up(c) || this.still(c)) return false; }
      this.spot(c); }
    await out(); return true;
  }
  async tumble(c, drop) { if (this.has(c, 'Fly') || c.cls === 'Monk' && c.lv >= 4 && drop * 5 < c.lv * 5) return; const r = this.hurt(c, [{ n: sum(rollMany(Math.max(1, Math.floor(drop / 2)), 6)), type: 'bludgeoning' }]); if (r.amount) this.put(c, { n: 'Prone' }); await this.tell({ k: 'hurt', list: [r], w: `${c.name} falls and takes ${r.amount} damage.` }); await this.after([r], {}); }
  threat(e) { if (this.off(e) || !e.reactLeft || this.any(e, ['NoReact', 'Slowed'])) return 0; if (e.kind === 'hero') { if (e.beast) return 1; const w = e.s.attacks.find(a => a.name === e.h.equip?.main); return w ? w.reach : 1; } const m = e.m.attacks?.filter(a => a.reach); return m?.length ? Math.max(...m.map(a => a.reach / 5)) : 0; }
  canOpp(e, c) { return e.reactLeft && !(c.air && c.m?.tags?.includes('flyby')) && !this.has(c, 'Safe') && this.sees(e, c) && !(this.has(e, 'Charmed')?.by === c.id); }
  spot(c) {   // a hidden creature in plain sight is found
    const h = this.has(c, 'Hidden'); if (!h) return; if (this.foes(c).some(e => !this.off(e) && !this.has(e, 'Blinded') && this.cover(e, c) < 2 && !this.veil(c.pos) && (this.lit(c.pos) === 2 || (e.dark || 0) >= this.gap(e, c) && this.lit(c.pos) === 1) && e.passive >= h.v)) { this.cut(c, h); this.cut(c, 'Invisible'); this.say(`${c.name} is spotted.`); }
  }
  unhide(c) { if (this.has(c, 'Hidden')) { this.cut(c, 'Hidden'); const i = c.eff.find(e => e.n === 'Invisible' && e.hide); if (i) this.cut(c, i); } }
  async shove(c, from, n, { say = true } = {}) {   // pushed straight away from a point (or pulled when n is negative)
    if (c.dead || c.gone) return 0; const m = this.mid(c), f = from.pos ? this.mid(from) : from; let dx = m.x - f.x, dy = m.y - f.y; const l = Math.max(Math.abs(dx), Math.abs(dy)) || 1, s = Math.sign(n); let moved = 0; const x0 = c.pos.x, y0 = c.pos.y; for (let i = 1; i <= Math.abs(n); i++) { const p = { x: Math.round(x0 + dx / l * i * s), y: Math.round(y0 + dy / l * i * s) }; if (!this.canStand(c, p) || this.level(p) - this.level(c.pos) > 1) break; if (s < 0 && from.pos && this.gap(c, from, p) < 1) break; const drop = this.level(c.pos) - this.level(p); c.pos = p; moved++; if (drop >= 2 && !c.air) { await this.show({ k: 'slide', c, to: { ...c.pos } }); await this.tumble(c, drop); break; } } if (moved) { await this.show({ k: 'slide', c, to: { ...c.pos } }); for (const z of this.zones) if (z.aura === c.id) this.moveAura(z, c); for (const e of c.eff.filter(e => e.n === 'Grappled')) { const g = this.get(e.by); if (!g || this.gap(g, c) > 1) this.cut(c, e); } if (this.enter && this.up(c)) await this.enter(c, null, async () => {}); } return moved;
  }
  async blinkTo(c, p) { p = { x: Math.floor(p.x), y: Math.floor(p.y) }; if (!this.canStand(c, p)) p = this.nearFree(p, c) || c.pos; c.pos = { ...p }; for (const e of c.eff.filter(e => e.n === 'Grappled' || e.n === 'Restrained' && e.zone)) this.cut(c, e); this.letGo(c); for (const z of this.zones) if (z.aura === c.id) this.moveAura(z, c); await this.show({ k: 'blink', c, to: { ...p } }); if (this.enter) await this.enter(c, null, async () => {}); }

  // ---- areas on the map
  disc(at, r, z0) { const o = []; for (let y = 0; y < this.board.d; y++) for (let x = 0; x < this.board.w; x++) { const dz = Math.max(0, Math.abs((this.board.level[y][x]) - (z0 ?? this.level({ x: Math.floor(at.x), y: Math.floor(at.y) }))) - 1); if (Math.hypot(x + .5 - at.x, y + .5 - at.y, dz) <= r + .01) o.push({ x, y }); } return o; }
  shape(area, c, at) {   // the squares of a spell area. at: point for sphere and cube, direction target for cone and line
    const { shape, r } = area, B = this.board, all = f => { const o = []; for (let y = 0; y < B.d; y++) for (let x = 0; x < B.w; x++) if (f(x + .5, y + .5, x, y)) o.push({ x, y }); return o; }; if (shape === 'sphere') return this.disc(at, r); if (shape === 'cube') { const x0 = Math.round(at.x - r / 2), y0 = Math.round(at.y - r / 2); return all((u, v, x, y) => x >= x0 && x < x0 + r && y >= y0 && y < y0 + r); }
    const m = this.mid(c), h = c.sz / 2; if (shape === 'em') return all((u, v, x, y) => { const g = this.toSquare(c, { x, y }); return g > 0 && g <= r; }); const a = Math.atan2(at.y - m.y, at.x - m.x), cos = Math.cos(a), sin = Math.sin(a), k = h / Math.max(Math.abs(cos), Math.abs(sin)), ox = m.x + cos * k, oy = m.y + sin * k; if (shape === 'cone') return all((u, v, x, y) => { if (this.toSquare(c, { x, y }) < 1) return false; const f = (u - ox) * cos + (v - oy) * sin, s = Math.abs(-(u - ox) * sin + (v - oy) * cos); return f > 0 && f <= r + .1 && s <= f / 2 + .3; });
    if (shape === 'line') return all((u, v, x, y) => { if (this.toSquare(c, { x, y }) < 1) return false; const f = (u - ox) * cos + (v - oy) * sin, s = Math.abs(-(u - ox) * sin + (v - oy) * cos); return f > 0 && f <= r + .1 && s <= (area.wide ? 1 : .5); }); if (shape === 'cubeself') { const hx = Math.abs(cos) > .38 ? Math.sign(cos) : 0, hy = Math.abs(sin) > .38 ? Math.sign(sin) : 0, side = (p, s, d) => d > 0 ? p + s : d < 0 ? p - r : Math.floor(p + s / 2 - r / 2); const x0 = side(c.pos.x, c.sz, hx), y0 = side(c.pos.y, c.sz, hy); return all((u, v, x, y) => x >= x0 && x < x0 + r && y >= y0 && y < y0 + r && this.toSquare(c, { x, y }) > 0); }
    if (shape === 'wall') { const px = -sin, py = cos; return all((u, v) => { const f = (u - at.x) * cos + (v - at.y) * sin, s = (u - at.x) * px + (v - at.y) * py; return Math.abs(f) <= .55 && Math.abs(s) <= r / 2; }); } return [];
  }
  inside(squares) { const s = new Set(squares.map(p => key(p.x, p.y))); return this.cs.filter(c => this.onMap(c) && !this.shut(c) && (c.hp > 0 || c.kind === 'hero') && this.squares(c).some(q => s.has(key(q.x, q.y)))); }
  addZone(z) { z.id = this.id('z'); z.set = new Set(z.squares.map(p => key(p.x, p.y))); this.zones.push(z); return z; }
  moveAura(z, c) { z.squares = this.shape({ shape: 'em', r: z.r }, c); if (z.self) z.squares.push(...this.squares(c)); z.set = new Set(z.squares.map(p => key(p.x, p.y))); }

  // ---- turn order
  async begin() {
    for (const c of this.cs) if (c.init == null) { const adv = [], dis = []; if (c.s?.initAdv) adv.push(c.cls === 'Barbarian' ? 'Feral Instinct' : c.sub); if (c.surprised) dis.push('Surprised'); if (this.has(c, 'Invisible')) adv.push('Invisible'); if (this.off(c)) dis.push('Incapacitated'); const r = this.d20(c, c.kind === 'hero' ? c.s.init : c.m.init ?? c.ab.dex, { adv, dis }); c.init = r.total; c.initRoll = r; c.tie = rnd(); if (c.cls === 'Monk' && c.lv >= 2 && !this.spent(c, 'metab') && (c.h.used.focus || 0) >= Math.ceil(c.lv / 2)) { this.spend(c, 'metab'); c.h.used.focus = 0; const h = this.heal(c, roll(c.lv < 5 ? 6 : c.lv < 11 ? 8 : 10) + c.lv); this.say(`Uncanny Metabolism: ${c.name} is ready again.`); } }
    this.order = [...this.cs].sort((a, b) => b.init - a.init || b.ab.dex - a.ab.dex || b.tie - a.tie).map(c => c.id); this.round = 1; this.at = -1; await this.tell({ k: 'init', w: 'Turn order: ' + this.order.map(id => { const c = this.get(id); return `${c.name} ${c.init}`; }).join(', ') + '.' }); for (const c of this.cs) c.reactLeft = 1; await this.next();
  }
  join(c, after) { c.init = (after || this.now)?.init ?? 10; c.reactLeft = 1; const i = this.order.indexOf((after || this.now)?.id); this.order.splice(i + 1, 0, c.id); if (this.at > i) this.at++; }
  async next() {   // the next creature that can have a turn
    for (let guard = 0; guard < 400 && !this.over; guard++) { this.at++; if (this.at >= this.order.length) { this.at = 0; this.round++; await this.tell({ k: 'round', n: this.round, w: `Round ${this.round}` }); } const c = this.now; if (c?.away && !c.dead) { this.expire(c.id, 'start'); await this.lost?.(c); this.expire(c.id, 'end'); await this.flush(); } if (!c || c.dead || c.gone && !c.blinked || c.fled) continue; if (await this.startTurn(c)) return c; await this.endTurn(c); } return null;
  }
  expire(id, when) { for (const c of this.cs) for (const e of [...c.eff]) if (e.until?.[0] === id && e.until[1] === when && !(e.skip && e.skip-- > 0)) this.cut(c, e); }
  async startTurn(c) {   // false = this creature does nothing this turn
    c.reactLeft = 1; c.used.struck = 0; if (c.blinked) { c.blinked = false; c.gone = false; const p = this.nearFree(c.pos, c); if (p) c.pos = p; await this.tell({ k: 'blink', c, to: c.pos, w: `${c.name} comes back.` }); } this.expire(c.id, 'start'); for (const x of this.cs) for (const e of [...x.eff]) if (e.by === c.id && e.left != null && --e.left <= 0) this.cut(x, e); this.zones = this.zones.filter(z => z.by !== c.id || z.left == null || --z.left > 0); if (c.conc && --c.conc.left <= 0) { this.fullTerm = true; this.loose(c); this.fullTerm = false; await this.flush(); }
    Object.assign(c, { action: 1, bonus: 1, swings: 0, moved: 0, run: 0, dir: null, slotUsed: false, turn: {}, light: null, hasted: this.has(c, 'Haste') ? 1 : 0, obj: 1 }); if (c.kind === 'hero' && c.hp <= 0) { await this.tell({ k: 'turn', c }); if (!c.stable && c.ds) await this.deathSave(c); return c.hp > 0 && !this.off(c); }
    c.move = this.pace(c); await this.tell({ k: 'turn', c }); if (this.dawn) await this.dawn(c); if (this.over || !this.up(c)) return false; if (this.off(c)) { this.say(`${c.name} cannot act.`); await this.show({ k: 'skip', c, w: this.any(c, NOACT) }); return false; } if (this.has(c, 'Prone') && !this.still(c)) { const cost = c.T?.athlete ? 1 : Math.floor(this.pace(c) / 2); c.standCost = cost; } return true;
  }
  async deathSave(c) {
    if (c.s?.power?.steady && !c.stable) { c.stable = true; await this.tell({ k: 'stable', c, w: `The periapt glows: ${c.name} is stable.` }); return; } const adv = c.T?.deathAdv || this.has(c, 'Hope') ? ['Steady'] : [], r = this.d20(c, 0, { adv, kind: 'save' }); r.dc = 10; r.ok = r.total >= 10; const crit = r.die >= (c.sub === 'Champion' && c.lv >= 18 ? 18 : 20); if (!r.ok && !crit) await this.rescue(c, r, 'death'); if (crit) { this.heal(c, 1); c.move = this.pace(c); await this.tell({ k: 'deathsave', c, r, w: `${c.name} rolls a natural ${r.die} and wakes up with 1 hit point!`, cls: 'good' }); return; }
    if (r.die === 1) c.ds.bad += 2; else if (r.ok) c.ds.ok++; else c.ds.bad++; await this.tell({ k: 'deathsave', c, r, w: `Death save: ${r.total}. ${c.name} has ${c.ds.ok} of 3 good and ${c.ds.bad} of 3 bad.`, cls: r.ok ? 'good' : 'bad' }); if (c.ds.bad >= 3) await this.die(c); else if (c.ds.ok >= 3) { c.stable = true; await this.tell({ k: 'stable', c, w: `${c.name} is stable.` }); }
  }
  async endTurn(c) {
    if (this.up(c) || c.kind === 'hero' && !c.dead) { if (this.dusk) await this.dusk(c); for (const e of [...c.eff]) if (e.save && e.save.when !== 'start' && this.has(c, e.n) && this.up(c)) { const r = await this.save(c, e.save.ab, e.save.dc, { cond: e.n, spell: true, big: false }); await this.tell({ k: 'shake', c, r, n: e.n, w: `${c.name} ${r.ok ? 'shakes off' : 'is still'} ${e.word || e.n} (${r.total} against ${r.dc}).` }); if (r.ok) this.cut(c, e); else if (e.next) { this.cut(c, e); if (this.put(c, { n: e.next, by: e.by })) await this.tell({ k: 'cond', c, n: e.next, w: `${c.name} turns to stone.`, cls: 'bad' }); } else if (e.n === 'Drowsy') { this.cut(c, e); this.put(c, { n: 'Unconscious', by: e.by, conc: e.conc, hurt: true, sleep: true }); await this.tell({ k: 'cond', c, n: 'Unconscious', w: `${c.name} falls asleep.` }); } } }
    this.expire(c.id, 'end'); await this.flush(); this.check4end();
  }
  async pass() {
    const c = this.now; if (c) await this.endTurn(c); if (this.over) return; if (c?.again > 0 && this.up(c)) { c.again--; this.say(`${c.name} takes another turn.`); if (await this.startTurn(c)) return; await this.endTurn(c); if (this.over) return; } await this.next();
  }
  auto(c, q) { return q.auto ?? null; }   // what the app chooses when nobody is asked

  // ---- saving in the middle of a fight
  toJSON() { return { round: this.round, at: this.at, order: this.order, n: this.n, light: this.light, lamps: this.lamps, place: this.place, over: this.over, log: this.log.slice(-60), broken: [...this.board.broken || []], cs: this.cs.map(c => { const o = {}; for (const k of KEEP) if (c[k] !== undefined) o[k] = c[k]; o.tags = [...c.tags]; if (c.kind === 'hero') o.h = c.h.id; return o; }), zones: this.zones.map(z => ({ ...z, set: undefined })) }; }
  get broken() { return [...this.board.broken || []]; }
  load(j, heroes) { this.board.mend?.(); for (const i of j.broken || []) this.board.drop?.(i); Object.assign(this, { round: j.round, at: j.at, order: j.order, n: j.n, light: j.light, lamps: j.lamps, place: j.place, over: j.over, log: j.log }); this.cs = j.cs.map(o => { const c = { ...o, tags: new Set(o.tags) }; if (c.kind === 'hero') c.h = heroes.find(h => h.id === o.h); const { hp, temp } = c; if (c.kind === 'hero' && !c.h) return null; this.fit(c); if (o.max && c.kind !== 'hero') c.max = o.max; if (c.beast) { if (c.beast.poly) this.wearBody(c); else c.max = o.max; } c.hp = hp; c.temp = temp; return c; }).filter(Boolean); this.order = this.order.filter(id => this.get(id)); this.zones = j.zones.map(z => ({ ...z, set: new Set(z.squares.map(p => key(p.x, p.y))) })); return this; }
  // hit points and everything used go back to the hero after a fight
  home() { for (const c of this.cs) if (c.side0) { c.side = c.side0; c.side0 = undefined; } for (const c of this.heroes) { if (c.beast) { c.beast = null; this.fit(c); } c.h.hp = Math.max(0, Math.min(c.hp, c.s.max)); c.h.temp = c.temp; if (c.dead) c.h.dead = true; } }
}
const KEEP = ['id', 'kind', 'side', 'name', 'label', 'no', 'ai', 'by', 'pos', 'sz', 'eff', 'used', 'hp', 'max', 'temp', 'dead', 'gone', 'fled', 'stable', 'ds', 'conc', 'concBy', 'master', 'init', 'action', 'bonus', 'move', 'swings', 'moved', 'slotUsed', 'turn', 'light', 'hasted', 'obj', 'reactLeft', 'standCost', 'm', 'beast', 'air', 'blinked', 'extraSlot', 'acUp', 'drain', 'cmd', 'look', 'surprised', 'pet', 'steed', 'sea', 'stars', 'sick', 'surge', 'fought', 'keepRage', 'attackTurn', 'gwmBonus', 'acted', 'shot', 'told', 'noregen', 'extra', 'ramp', 'away', 'side0', 'ai0', 'again', 'wished', 'multi', 'frees', 'runs', 'gave', 'nerve', 'focus'];
export { rnd, roll, rollMany, any, NOACT, STILL, ABIL };
