// Tricks that only some monsters know: random eye rays, spells as an answer, jumping through space, calling for help, leaders and curses.
// Everything here belongs to lines in data/bestiary_b.js (a few also in bestiary.js). The numbers come from there.
import { Play } from './ai.js';
import { parse, roll, rollMany, any } from './core.js';
import { MONSTERS } from '../data/monsters.js';

const sum = a => a.reduce((s, x) => s + x, 0), tag = (c, t) => !c.beast && !!c.m?.tags?.includes(t), throwIt = s => { const p = parse(s); return p.d > 1 ? sum(rollMany(p.n, p.d)) + p.plus : p.n; };
export class Tricks extends Play {
  async begin() { for (const c of this.cs) if (tag(c, 'unseen')) this.put(c, { n: 'Invisible', by: c.id }); return super.begin(); }
  // a hero told to kneel by a monster loses the turn (heroes played by the app do this in think)
  async startTurn(c) { const go = await super.startTurn(c), e = this.has(c, 'Commanded'); if (!go || c.ai || !e || !['Kneel', 'Stop'].includes(e.v)) return go; if (e.v === 'Kneel') this.put(c, { n: 'Prone' }); await this.tell({ k: 'text', c, text: e.v, w: `${c.name} must obey: ${e.v.toLowerCase()}. The turn is lost.` }); return false; }
  // ---- what changes a roll
  led(c) { return this.friends(c).find(x => this.up(x) && !this.off(x) && (x.m?.lead && this.gap(x, c) <= x.m.lead || tag(x, 'marshal') && c.tags.has('undead') && this.gap(x, c) <= 12)); }
  edge(a, t, atk, how, o) {
    const r = super.edge(a, t, atk, how, o); if (tag(t, 'displaced') && !this.off(t) && !this.still(t) && !(this.blindsight(a) >= how.d)) r.dis.push('Displaced image');
    if (a.kind === 'monster' && !this.has(t, 'Elusive') && !(t.cls === 'Rogue' && t.lv >= 18)) { const l = this.led(a); if (l) r.adv.push(`Led by ${l.name}`); } return r;
  }
  saveEdge(c, ab, o) { const r = super.saveEdge(c, ab, o); if (c.kind === 'monster' && c.tags.has('undead') && this.friends(c).some(x => this.up(x) && !this.off(x) && tag(x, 'marshal') && this.gap(x, c) <= 12)) r.adv.push('Marshal of the dead'); return r; }
  soak(c, parts, o) { const r = super.soak(c, parts, o); if (tag(c, 'shade') && this.lit(c.pos) < 2) for (const p of r) if (!p.w && !['force', 'psychic', 'radiant'].includes(p.type)) { p.n = Math.floor(p.n / 2); p.w = 'halved'; } return r; }
  hurt(c, parts, o = {}) { if (o.spell && c.m?.spellImm?.includes(this.spellNow)) parts = parts.map(p => ({ ...p, n: 0 })); return super.hurt(c, parts, o); }
  async cast(c, name, o) { const was = this.spellNow; this.spellNow = name; try { return await super.cast(c, name, o); } finally { this.spellNow = was; } }
  weapons(c) { const W = super.weapons(c); return c.kind === 'monster' && !c.beast ? W.map(w => w.also?.some(x => x.low) && c.hp > c.max / 2 ? { ...w, also: w.also.filter(x => !x.low) } : w) : W; }

  // ---- wood and clay do not stand a blast: fire, force, thunder, lightning, acid and heavy blows in an area smash them
  async crush(squares, type) { if (!squares?.length || !this.board.smash || !['fire', 'force', 'thunder', 'lightning', 'acid', 'bludgeoning', 'slashing'].includes(type)) return; const L = this.board.smash(squares); if (!L.length) return; const n = [...new Set(L.map(i => this.board.data.things[i][0].replace(/\d+$/, '').replace('roundtable', 'table')))]; await this.tell({ k: 'break', list: L, w: `The blast smashes ${n.map(x => x === 'hay' ? 'the hay' : 'a ' + x).join(' and ')}.` }); }
  async effect(c, x, targets, at, squares, o) { const r = await super.effect(c, x, targets, at, squares, o), D = x.d?.dmg; if (squares && D) await this.crush(squares, D.type === 'pick' ? x.pick : D.type); return r; }
  async trick(c, a, o = {}) { const sq = a.area && a.dmg ? this.shape(a.area, c, o.at || (o.t && this.mid(o.t)) || this.mid(c)) : null, r = await super.trick(c, a, o); if (sq) await this.crush(sq, a.type); return r; }

  // ---- answers to an attack
  async defend(a, t, r) {
    const ready = t.reactLeft; await super.defend(a, t, r); if (t.kind !== 'monster' || t.beast) return; if (!r.hit) { if (ready && !t.reactLeft && t.m.riposte) r.riposte = true; return; } if (!this.reacts(t)) return; const m = t.m;
    if (!r.crit && r.total < r.ac + 5 && this.freeLeft(t, 'Shield') > 0) { this.useReact(t); t.used['sp:Shield'] = (t.used['sp:Shield'] || 0) + 1; this.put(t, { n: 'Shielded', until: [t.id, 'start'] }); await this.tell({ k: 'react', c: t, spell: 'Shield', w: `${t.name} casts Shield.` }); r.ac += 5; r.hit = false; r.stopped = true; return; }
    const dc = m.jinx || m.charmward; if (dc && this.sees(t, a)) { this.useReact(t); const s = await this.save(a, dc[0], dc[1], { cond: m.charmward ? 'Charmed' : undefined, by: t.id }), n = m.jinx ? 'Jinx' : 'Winning Charm'; if (!s.ok) { r.hit = r.crit = false; r.stopped = true; if (m.charmward) this.put(a, { n: 'Charmed', by: t.id, until: [t.id, 'end'] }); } await this.tell({ k: 'react', c: t, t: a, spell: n, w: `${t.name} answers with ${n}: ${a.name} ${s.ok ? 'pays no heed' : 'misses after all'} (${s.total} against ${s.dc}).` }); }
  }
  async missed(a, t, atk, r, o) {
    await super.missed(a, t, atk, r, o); this.cut(a, 'Deadly'); if (!r.riposte || !this.up(t) || !this.up(a)) return; const w = this.weapons(t).find(w => this.hits(t, a, w) && (r.how.melee ? !w.ranged : true)); if (w) { await this.tell({ k: 'text', c: t, text: 'Riposte', w: `${t.name} strikes back.` }); await this.attack(t, a, w); }
  }
  async brace(a, t, parts, atk, how) { parts = await super.brace(a, t, parts, atk, how); if (tag(t, 'dodger') && this.reacts(t) && sum(parts.map(p => p.n)) > 4) { this.useReact(t); for (const p of parts) p.n = Math.floor(p.n / 2); this.say(`${t.name} twists away: half damage.`); } return parts; }
  async landed(a, t, atk, r, o, D, x, how) {
    this.cut(a, 'Deadly'); await super.landed(a, t, atk, r, o, D, x, how); if (!atk.splash || !this.up(a)) return; const n = this.foes(a).find(y => y !== t && this.gap(y, t) <= 1 && this.gap(y, a) <= atk.reach); if (!n) return; const h = this.hurt(n, [{ n: throwIt(atk.splash), type: atk.type }], {}); await this.tell({ k: 'hurt', list: [h], w: `The blow also hits ${n.name} for ${h.amount}.` }); await this.after([h], { by: a });
  }
  async hurtReact(c, r, by, spell) {
    await super.hurtReact(c, r, by, spell); if (c.kind !== 'monster' || c.beast || !this.up(c)) return; if (tag(c, 'fearfire') && r.parts.some(p => p.type === 'fire' && p.n > 0)) { this.put(c, { n: 'Singed', disAtk: true, disCheck: true, word: 'Afraid of fire', by: c.id, until: [c.id, 'end'] }); this.say(`${c.name} shies away from the fire.`); }
    if (!by || by.side === c.side || !this.reacts(c)) return; const b = c.m.backlash; if (b && (!b.by || r.parts.some(p => p.n > 0 && b.by.includes(p.type))) && this.foes(c).some(t => this.gap(t, c) <= 1)) { this.useReact(c); await this.trick(c, { name: 'Backlash', area: { shape: 'em', r: 1 }, foes: 1, ...b }); return; }
    if (this.up(by) && this.freeLeft(c, 'Hellish Rebuke') > 0 && this.gap(c, by) <= 12 && this.sees(c, by)) { this.useReact(c); await this.cast(c, 'Hellish Rebuke', { slot: 1, free: true, targets: [by], react: true }); }
  }
  ready(c, a) { if (!super.ready(c, a)) return false; if (!a.random) return true; const L = (c.m.acts || []).filter(x => x.random === a.random), k = 'one:' + a.random; if (c.used[k]?.r !== this.round) c.used[k] = { r: this.round, i: roll(L.length) - 1 }; return L[c.used[k].i]?.name === a.name; }
  async ride(a, t, e, r, x) { if (e.low && t.hp > e.low) return; if (e.chaos) e = { ...e, cond: ['Charmed', 'Frightened', 'Poisoned', 'Incapacitated'][roll(4) - 1] }; await super.ride(a, t, e, r, x); if (e.feed && x?.took && this.up(a)) { this.addTemp(a, x.took); this.say(`${a.name} gains ${x.took} temporary hit points.`); } const j = e.cond === 'Jinxed' && this.has(t, 'Jinxed'); if (j) { j.disAtk = j.disCheck = true; j.word = 'Riddle'; } }

  // a spell that failed bounces off to someone else
  async save(c, ab, dc, o = {}) { const r = await super.save(c, ab, dc, o), f = c.m?.reflect; if (f && r.ok && o.spell && !c.beast && this.reacts(c)) { const t = this.foes(c).filter(t => this.gap(c, t) <= 6 && this.sees(c, t)).sort((a, b) => this.gap(c, a) - this.gap(c, b))[0]; if (t) { this.useReact(c); await this.trick(c, { name: 'Spell Reflection', save: ['con', f[0]], dmg: f[1], type: 'force', range: 30 }, { t }); } } return r; }

  // ---- eye rays: which one comes is left to chance, each only once per turn
  async eyes(c, n = 1) {
    const left = [...c.m.rays.list], here = [{ ...c.pos, go: 0, bad: 0 }]; let shot = 0; for (let i = 0; i < n && left.length && this.up(c) && !this.off(c) && !this.over; i++) { const a = left.splice(roll(left.length) - 1, 1)[0], j = this.judgeAct(c, a, here), t = j?.t || any(this.foes(c).filter(t => this.gap(c, t) <= a.range / 5 && this.cover(c, t) < 9)); if (!t) break; await this.trick(c, a, { t }); shot++; } return shot;
  }
  // a jump through space next to somebody worth hitting
  async hop(c, far, word) { const t = this.target(c), W = this.weapons(c), want = Math.max(1, ...W.map(w => w.reach || 1)); if (!t) return false; let best = null; for (let y = c.pos.y - far; y <= c.pos.y + far; y++) for (let x = c.pos.x - far; x <= c.pos.x + far; x++) { const p = { x, y }; if (!this.board.inside(x, y) || !this.canStand(c, p)) continue; const v = Math.abs(this.gap(c, t, p) - Math.min(want, 1)) + this.peril(c, p); if (!best || v < best.v) best = { v, p }; } if (!best || this.gap(c, t, best.p) >= this.gap(c, t)) return false; await this.tell({ k: 'text', c, text: word, w: `${c.name} steps through the air.` }); await this.blinkTo(c, best.p); return true; }
  async monsterTurn(c, go) {
    const m = c.m; if (c.beast) return super.monsterTurn(c, go); const foes = this.foes(c), day = (k, n) => (c.used['day:' + k] || 0) < n, use = k => { c.used['day:' + k] = (c.used['day:' + k] || 0) + 1; };
    if (m.calls && c.action && day('calls', m.calls.day || 1) && this.live(c.side).length < 9) { use('calls'); c.action = 0; await this.tell({ k: 'text', c, text: m.calls.word, w: `${c.name}: ${m.calls.word}.` }); for (let i = throwIt(m.calls.n); i > 0; i--) await this.bring(c, { s: {} }, { x: c.pos.x + 1, y: c.pos.y + 1 }, { ...MONSTERS[m.calls.name], calls: null }); if (!go()) return; }
    if (c.bonus && tag(c, 'unseen') && !this.has(c, 'Invisible')) { c.bonus = 0; this.put(c, { n: 'Invisible', by: c.id }); await this.tell({ k: 'text', c, text: 'Fades', w: `${c.name} fades from sight.` }); }
    if (c.bonus && m.rally && day('rally', 1) && this.round > 1) { const L = this.friends(c).filter(x => this.up(x) && this.gap(x, c) <= 6).slice(0, 3); if (L.length) { use('rally'); c.bonus = 0; for (const x of L) this.put(x, { n: 'Rallied', advAtk: true, advSave: true, word: 'Rallied', by: c.id, until: [c.id, 'start'] }); await this.tell({ k: 'text', c, text: 'Rally', w: `${c.name} rallies ${L.map(x => x.name).join(', ')}.` }); } }
    if (c.bonus && m.cast) { const j = this.bestSpell(c, 'B', this.places(c)); if (j && j.v > 3) { await this.doSpell(c, j); if (!go()) return; c.bonus = 0; } }
    if (c.bonus && (m.aimed || tag(c, 'aim')) && c.action) { c.bonus = 0; this.put(c, { n: 'Aim', word: m.aimed ? 'Deadly Aim' : 'Aim', by: c.id, until: [c.id, 'end'] }); if (m.aimed) this.put(c, { n: 'Deadly', word: 'Deadly Aim', hit: { dmg: m.aimed, type: 'poison' }, by: c.id, until: [c.id, 'end'] }); this.say(`${c.name} takes careful aim.`); }
    const close = () => this.weapons(c).some(w => this.bestHit(c, w, 1, this.places(c)));
    if (m.rays && c.action) { const R = m.rays.list[0].range / 5, seen = p => foes.filter(t => this.gap(c, t, p) <= R && this.from(c, p, () => this.cover(c, t)) < 9), P = this.places(c).map(p => { const s = seen(p); return { p, n: s.length, v: s.length * 3 - p.bad - p.go * .05 + Math.min(4, ...s.map(t => this.gap(c, t, p))) * .5 }; }).filter(q => q.n).sort((a, b) => b.v - a.v)[0]; if (P) { c.action = 0; await this.goTo(c, P.p); if (go()) await this.eyes(c, m.rays.n); return; } }
    if (c.bonus && !this.still(c) && !close()) { if (m.blink && day('blink', m.blink) && await this.hop(c, m.hop || 6, m.blink > 50 ? 'Teleport' : 'Misty Step')) { use('blink'); c.bonus = 0; if (!go()) return; } else if (tag(c, 'leaper') || tag(c, 'roller')) { c.bonus = 0; c.move += 4; this.say(`${c.name} ${tag(c, 'roller') ? 'rolls on' : 'leaps ahead'}.`); } }
    return super.monsterTurn(c, go);
  }
}
