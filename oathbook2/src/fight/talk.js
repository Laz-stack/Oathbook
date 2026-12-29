// Fights that are more than blows: enemies who lose heart and run or give up, and the brave, clever and silly things a player
// types. The Dungeon Master only proposes (what to roll, how hard, what may happen). Everything is weighed and done here.
import { Tricks } from './tricks.js';
import { rollMany, rnd } from './core.js';
import { SKILLS } from '../data/core.js';
import { SPELLS } from '../data/spells.js';

const num = (v, a, b, d) => { const n = Math.round(+v); return Number.isFinite(n) ? Math.max(a, Math.min(b, n)) : d; }, sum = a => a.reduce((s, x) => s + x, 0);
const DULL = ['undead', 'construct', 'ooze', 'plant'], WILD = ['beast', 'monstrosity'], TYPES = ['fire', 'cold', 'lightning', 'thunder', 'acid', 'poison', 'bludgeoning', 'piercing', 'slashing', 'psychic', 'radiant', 'necrotic', 'force'];
export const DEEDS = { flee: 'runs away', surrender: 'gives up', calm: 'stops fighting until somebody hurts it', scare: 'is frightened for a round', trip: 'falls down', blind: 'cannot see for a round', push: 'is pushed 10 feet', open: 'is distracted: the next attack against it has advantage', harm: 'is hurt by the place or by a trick', slow: 'cannot walk for a round' };
const MIND = ['flee', 'surrender', 'calm', 'scare'], ENDS = ['peace', 'escape'];
// how hard it is at least, before the Dungeon Master adds something. Bigger wishes are harder
const LEAST = { open: 10, trip: 10, push: 10, scare: 12, slow: 12, blind: 12, harm: 12, calm: 13, flee: 14, surrender: 15, escape: 13, peace: 15 };
export const mostHarm = lv => lv < 5 ? [2, 6] : lv < 11 ? [4, 6] : lv < 17 ? [6, 6] : [8, 6];

export class Talk extends Tricks {
  // ---- who can be reached by words
  beastly(c) { return WILD.includes(c.m?.type) && (c.ab.int ?? 0) <= -3; }
  dull(c) { return !c.m || c.beast || DULL.includes(c.m.type) && (c.ab.int ?? 0) < 0 || this.has(c, 'Dominated'); }
  speaks(c) { return !this.dull(c) && !this.beastly(c) && (c.ab.int ?? 0) >= -3; }
  stubborn(c) { return !!c.m?.legend || c.m?.type === 'fiend' && c.m.cr > 4 || !!this.chief && c.m?.name === this.chief; }
  enemies() { return this.cs.filter(c => c.side === 'foe' && c.kind === 'monster' && this.up(c)); }

  // ---- losing heart. Only when the fight asks for it (stories do). One Wisdom save, against 10
  shaken(c) {
    if (!this.heart || c.side !== 'foe' || c.kind !== 'monster' || c.by || c.nerve || this.dull(c) || this.stubborn(c)) return false; const all = this.cs.filter(x => x.side0 !== 'party' && x.side === 'foe' && x.kind === 'monster' && !x.by), left = all.filter(x => this.up(x)).length;
    return c.hp <= c.max / 4 || c.hp <= c.max / 2 && left <= all.length / 2 || all.length > 2 && left === 1;
  }
  async heartless(c) {   // true: this creature has had enough
    if (!this.shaken(c)) return false; c.nerve = 1; const r = await this.save(c, 'wis', 10, { cond: 'Frightened' }); if (r.ok) { this.say(`${c.name} is afraid, but fights on.`); return false; }
    if (this.speaks(c) && (this.still(c) || this.foes(c).some(t => this.gap(t, c) <= 1) && rnd() < .55)) await this.giveUp(c); else { c.runs = 1; await this.tell({ k: 'text', c, text: 'Runs!', w: `${c.name} loses heart and runs.` }); } return true;
  }
  rim(p, c) { return p.x <= 0 || p.y <= 0 || p.x + c.sz >= this.board.w || p.y + c.sz >= this.board.d; }
  async bolt(c) {   // runs for the edge of the map, and is gone when it gets there
    if (this.has(c, 'Prone') && !this.still(c) && this.F.stand.need(this, c) === true) await this.act(c, 'stand'); if (!this.still(c)) { c.move += this.pace(c); c.action = 0; const foes = this.foes(c), away = p => foes.length ? Math.min(...foes.map(t => this.gap(c, t, p))) : 9; const P = [...this.spots(c).values()].map(p => ({ p, v: (this.rim(p, c) ? 40 : 0) + away(p) * 1.5 - Math.min(p.x, p.y, this.board.w - c.sz - p.x, this.board.d - c.sz - p.y) * 2 - this.peril(c, p) - p.go * .05 })).sort((a, b) => b.v - a.v)[0]; if (P && !this.rim(c.pos, c)) await this.walk(c, this.path(P.p)); }
    if (this.up(c) && !this.still(c) && (this.rim(c.pos, c) || (c.runs = (c.runs || 0) + 1) > 3)) await this.leaves(c, `${c.name} is gone.`);
  }
  async leaves(c, w) { if (c.conc) this.loose(c); this.letGo(c); c.fled = true; c.gone = true; await this.tell({ k: 'vanish', c, w }); await this.flush(); this.check4end(); }
  async giveUp(c) { c.gave = true; await this.tell({ k: 'text', c, text: 'Gives up', w: `${c.name} throws down the weapons and gives up.`, cls: 'good' }); await this.leaves(c, ''); }
  async think(c) {
    if (this.up(c) && this.now === c && c.side === 'foe' && !this.off(c)) { if (c.runs) return this.bolt(c); if (await this.heartless(c)) { if (this.up(c) && c.runs) await this.bolt(c); return; } } return super.think(c);
  }

  // ---- how a teammate should fight: 'all' | 'back' | 'care' | 'spare', and one enemy to go for first
  worth(t, dmg, type) { const v = super.worth(t, dmg, type); return this.mark === t.id && v > 0 ? v * 1.7 + 4 : v; }
  places(c) { const P = super.places(c); if (this.way === 'back' && c === this.now) { const F = this.foes(c); for (const p of P) p.bad += Math.max(0, 4 - Math.min(9, ...F.map(t => this.gap(c, t, p)))) * 2.5; P.sort((a, b) => a.bad - b.bad || a.go - b.go); } return P; }
  castables(c, when) { const L = super.castables(c, when); return this.way === 'spare' && c === this.now ? L.filter(x => !x[1] || SPELLS[x[0]].do.heal) : L; }
  async heroTurn(c, go) {
    const o = c.focus || {}; this.way = o.way; this.mark = o.t && this.up(this.get(o.t)) ? o.t : null; try {
      if (o.way === 'care' && c.action) { const hurt = this.friends(c, true).filter(t => t.kind === 'hero' && t.hp < this.maxOf(t) * .6).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (hurt) { const P = super.places(c); let best = null; for (const w of ['B', 'A']) for (const [n, slot, free] of super.castables(c, w)) { const x = this.info(c, n, slot); if (!x.d.heal || !['ally', 'any'].includes(x.kind)) continue; const p = P.find(p => this.gap(c, hurt, p) <= Math.max(1, x.range)); if (p && (!best || slot < best.slot)) best = { v: 9, name: n, slot, x, targets: [hurt], p, free }; } if (best) { await this.doSpell(c, best); if (!go()) return; } } }
      return await super.heroTurn(c, go);
    } finally { this.way = this.mark = null; }
  }
  // the choices a teammate has now, in words. An AI (or the player) picks one
  choices(c) {
    const out = [], near = t => `${Math.max(5, this.gap(c, t) * 5)} feet away`, state = t => t.hp >= t.max ? 'unhurt' : t.hp > t.max / 2 ? 'scratched' : t.hp > t.max / 4 ? 'bloodied' : 'almost beaten', F = this.foes(c).sort((a, b) => this.gap(c, a) - this.gap(c, b)).slice(0, 6);
    for (const t of F) out.push({ id: 'go:' + t.id, w: `go for ${t.name} (${state(t)}, ${near(t)})`, o: { t: t.id } }); if (this.weapons(c).some(w => w.ranged) || this.castInfo?.(c)) out.push({ id: 'back', w: 'keep a distance and fight from there', o: { way: 'back' } }); if (this.friends(c).some(t => t.kind === 'hero' && t.hp < this.maxOf(t) * .6) && super.castables(c, 'A').concat(super.castables(c, 'B')).some(x => SPELLS[x[0]].do.heal)) out.push({ id: 'care', w: 'heal the friend who needs it most, then fight', o: { way: 'care' } }); if (Object.keys(c.s?.slots || {}).length) out.push({ id: 'spare', w: 'fight, but save the spell slots for later', o: { way: 'spare' } }); out.push({ id: 'all', w: 'do whatever helps most, with everything there is', o: {} }); return out;
  }

  // ---- deeds in the player's own words
  // d: { say, cost, roll: { skill, dc, adv, why }, yes: { tell, do: [{ k, id, dice, type }] }, no: { tell, do } }. gives back the same thing, made fair
  weigh(c, d) {
    const L = this.enemies(), find = x => { const id = String(x || '').replace(/[[\]]/g, '').trim().toLowerCase(); return L.find(t => String(t.id).toLowerCase() === id || t.name.toLowerCase() === id); }, free = d?.cost === 'free', lv = c.lv || 1, tidy = (list, bad) => {
      const out = []; for (const x of (Array.isArray(list) ? list : []).slice(0, 6)) { const k = String(x?.k || '').toLowerCase(); if (ENDS.includes(k)) { if (!bad && (k === 'escape' || L.length && L.every(t => !this.dull(t)))) out.push({ k }); continue; } if (k === 'hurtself' && bad) { out.push({ k, n: num(String(x.dice).split('d')[0], 1, 2, 1), d: 6, type: TYPES.includes(x.type) ? x.type : 'bludgeoning' }); continue; } if (!DEEDS[k] || bad && MIND.includes(k)) continue; const t = find(x.id); if (!t || MIND.includes(k) && (this.dull(t) || k === 'surrender' && !this.speaks(t)) || this.gap(c, t) > (['trip', 'push'].includes(k) ? 6 : 24)) continue; if (k === 'harm') { const [n, s] = mostHarm(lv), m = /^(\d+)d(\d+)/.exec(String(x.dice || '')), a = m ? num(m[1], 1, 20, 1) * (num(m[2], 2, 12, 6) + 1) / 2 : 3.5; out.push({ k, t, n: num(a / 3.5, 1, n, 1), d: s, type: TYPES.includes(x.type) ? x.type : 'bludgeoning' }); } else out.push({ k, t }); }
      const end = out.find(x => ENDS.includes(x.k)); return end ? [end] : out.slice(0, 1 + Math.floor((lv + 3) / 5) + 1); };
    const yes = tidy(d?.yes?.do), no = tidy(d?.no?.do, true), skill = SKILLS[d?.roll?.skill] ? d.roll.skill : Object.keys(SKILLS).find(s => s.toLowerCase() === String(d?.roll?.skill || '').toLowerCase()) || (['str', 'dex', 'con', 'int', 'wis', 'cha'].includes(d?.roll?.skill) ? d.roll.skill : null), must = yes.length > 0; let r = skill || must ? { skill: skill || 'Athletics', dc: num(d?.roll?.dc, 5, 30, 12), adv: Math.sign(+d?.roll?.adv || 0), why: String(d?.roll?.why || '').slice(0, 120) } : null;
    if (r) { let least = 5; for (const x of yes) { least = Math.max(least, LEAST[x.k] + (x.t && this.stubborn(x.t) && MIND.includes(x.k) ? 7 : 0) - (x.t && MIND.includes(x.k) && x.t.hp <= x.t.max / 2 ? 3 : 0)); } if (yes[0]?.k === 'peace') { const all = this.cs.filter(x => x.side === 'foe' && x.kind === 'monster'), worn = sum(L.map(t => t.hp)) / Math.max(1, sum(all.map(t => t.max))); if (worn < .5) least -= 3; if (L.some(t => this.stubborn(t))) least += 7; } if (yes[0]?.k === 'escape') least += Math.min(6, this.enemies().filter(t => this.cs.some(h => h.side === 'party' && this.up(h) && this.gap(h, t) <= 1)).length * 2); if (yes.some(x => ENDS.includes(x.k) || MIND.includes(x.k))) least += 2 * (this.tried || 0); r.dc = Math.min(30, Math.max(r.dc, least + (yes.length > 1 ? 2 : 0))); }
    return { say: String(d?.say || '').slice(0, 400), cost: must || no.length || r && !free ? d?.cost === 'bonus' ? 'bonus' : 'action' : 'free', roll: r, yes: { tell: String(d?.yes?.tell || '').slice(0, 500), do: yes }, no: { tell: String(d?.no?.tell || '').slice(0, 500), do: no } };
  }
  canTry(c, d) { return d.cost === 'free' || (d.cost === 'bonus' ? c.bonus > 0 : c.action > 0); }
  async deed(c, d) {   // d comes from weigh. The dice fall here
    if (!this.canTry(c, d)) return null; if (d.cost === 'bonus') c.bonus--; else if (d.cost === 'action') c.action--; if (d.say) await this.tell({ k: 'voice', c, w: d.say }); let ok = true, r = null;
    if (d.roll) { const g = d.yes.do[0]?.k === 'escape'; if (g) { const L = this.cs.filter(h => h.side === 'party' && h.kind === 'hero' && this.up(h) && !this.off(h)), R = []; for (const h of L) { const x = await this.check(h, d.roll.skill, d.roll.dc); R.push(x); await this.tell({ k: 'check', c: h, r: x, name: d.roll.skill, w: `${h.name}: ${d.roll.skill} ${x.total} against ${d.roll.dc}.` }); } ok = R.filter(x => x.ok).length * 2 >= R.length; r = R[0]; } else { r = await this.check(c, d.roll.skill, d.roll.dc, d.roll.adv > 0 ? { adv: ['A good idea'] } : d.roll.adv < 0 ? { dis: ['A bad moment'] } : {}); ok = r.ok; await this.tell({ k: 'check', c, r, name: d.roll.skill, w: `${c.name}: ${d.roll.skill} ${r.total} against ${d.roll.dc}. ${ok ? 'It works.' : 'It fails.'}`, cls: ok ? 'good' : 'bad' }); } }
    const S = ok ? d.yes : d.no; if (!ok && d.yes.do.some(x => ENDS.includes(x.k) || MIND.includes(x.k))) this.tried = (this.tried || 0) + 1; if (S.tell) await this.tell({ k: 'voice', c, w: S.tell }); for (const x of S.do) { if (this.over) break; await this.happen(c, x); } await this.flush(); this.check4end(); (this.deeds ||= []).push(`${c.name}: ${d.say || d.roll?.skill || 'a trick'}${d.roll ? ok ? ' (it worked)' : ' (it failed)' : ''}${S.tell ? ' ' + S.tell : ''}`.slice(0, 260)); return { ok, r };
  }
  async happen(c, x) {
    const t = x.t; if (t && !this.up(t)) return; const cond = async (e, n) => { if (this.put(t, e)) await this.tell({ k: 'cond', c: t, n: n || e.n, w: `${t.name} ${DEEDS[x.k]}.` }); else this.say(`${t.name} is not impressed.`); };
    if (x.k === 'peace') { await this.tell({ k: 'text', c, text: 'Enough!', w: 'The weapons are lowered. The fight is over.', cls: 'good' }); this.over = 'peace'; } else if (x.k === 'escape') { this.say('The heroes get away.', 'good'); this.over = 'escaped'; }
    else if (x.k === 'flee') { t.runs = 1; await this.tell({ k: 'text', c: t, text: 'Runs!', w: `${t.name} runs away.`, cls: 'good' }); } else if (x.k === 'surrender') await this.giveUp(t); else if (x.k === 'calm') await cond({ n: 'Charmed', by: c.id, v: 'calm', hurt: true, left: 10 }, 'Charmed');
    else if (x.k === 'scare') await cond({ n: 'Frightened', by: c.id, until: [c.id, 'end'], skip: 1 }); else if (x.k === 'trip') await cond({ n: 'Prone' }); else if (x.k === 'blind') await cond({ n: 'Blinded', by: c.id, until: [c.id, 'start'] }); else if (x.k === 'slow') await cond({ n: 'NoSpeed', by: c.id, until: [c.id, 'start'] }); else if (x.k === 'open') await cond({ n: 'Distracted', until: [c.id, 'end'], skip: 1 }); else if (x.k === 'push') { await this.shove(t, c, 2); }
    else if (x.k === 'harm' || x.k === 'hurtself') { const T = x.k === 'harm' ? t : c, dice = rollMany(x.n, x.d), h = this.hurt(T, [{ n: sum(dice), type: x.type }], {}); await this.tell({ k: 'hurt', list: [h], w: `${T.name} takes ${h.amount} ${x.type} damage.` }); await this.after([h], { by: c }); }
  }
  // the three things everybody knows how to try, without a Dungeon Master (the 2024 "Influence" action)
  plain(c, what) {
    const L = this.enemies(), t = [...L].filter(t => !this.dull(t)).sort((a, b) => a.hp / a.max - b.hp / b.max || this.gap(c, a) - this.gap(c, b))[0]; if (what === 'run') return { say: '', cost: 'action', roll: { skill: 'Athletics', dc: 12 }, yes: { tell: 'You break away and leave the enemies behind.', do: [{ k: 'escape' }] }, no: { tell: 'They cut off your way.', do: [] } }; if (!t) return null; const beast = this.beastly(t);
    return what === 'scare' ? { say: `${c.name} steps forward, loud and terrible.`, cost: 'action', roll: { skill: 'Intimidation', dc: 13 }, yes: { tell: '', do: [{ k: t.hp <= t.max / 2 ? beast ? 'flee' : 'surrender' : 'scare', id: t.id }] }, no: { tell: `${t.name} does not blink.`, do: [] } } : { say: beast ? `${c.name} speaks softly, with open hands.` : `${c.name} calls for an end to the fighting.`, cost: 'action', roll: { skill: beast ? 'Animal Handling' : 'Persuasion', dc: 13 }, yes: { tell: '', do: [L.length === 1 || L.every(x => x.hp <= x.max / 2) ? { k: 'peace' } : { k: 'calm', id: t.id }] }, no: { tell: `${t.name} is not in the mood for words.`, do: [] } };
  }
  toJSON() { return { ...super.toJSON(), heart: this.heart, chief: this.chief, tried: this.tried, deeds: this.deeds }; }
  load(j, heroes) { super.load(j, heroes); Object.assign(this, { heart: j.heart, chief: j.chief, tried: j.tried, deeds: j.deeds }); return this; }
}
