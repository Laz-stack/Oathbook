// The big moments of a fight: a boss that makes an entrance and turns wild at half health, enemies that end in their own way
// (the dead crumble, demons burn to embers, slimes melt), wounded and frightened bodies, and barrels that burst. The rules know nothing about it, except for what breaks (fight/board.js).
import * as THREE from 'three';
import { wait, every, tween } from '../world.js';
import { el } from '../ui.js';
import { mark } from './scenery.js';
import { RichBattle as Base } from './battle.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), mid = (f, k = .5) => f.at.clone().setY(f.at.y + f.lift + k * f.size), kindOf = c => (c?.m?.type || '').split(' ')[0], has = (c, ...L) => c.eff?.some(e => L.includes(e.n));
// colour of the wrath of a boss, by its kind
const WRATH = { dragon: '#ff7a3a', fiend: '#ff3a2a', undead: '#7affb0', aberration: '#c87aff', fey: '#ff8ae0', celestial: '#ffe08a', elemental: '#7ac8ff', plant: '#a8e05a', construct: '#8ac8ff', ooze: '#b0ff5a', giant: '#ffb46a', monstrosity: '#ff9a4a', beast: '#ff9a4a', humanoid: '#ff6a5a' };
const BREED = { Blue: '#6ab0ff', White: '#bfe8ff', Silver: '#cfe4ff', Green: '#9aff6a', Black: '#b0e84a', Gold: '#ffd86a', Brass: '#ffc06a', Bronze: '#8ad0ff', Copper: '#c8ff5a', Shadow: '#b08aff' };
export const wrathOf = m => BREED[m.breed] || WRATH[(m.type || '').split(' ')[0]] || '#ff8a5a';
// the boss of a fight: legendary, or much stronger than everybody else on its side
export function bossOf(E) {
  const F = E.cs.filter(c => c.side === 'foe' && c.kind === 'monster' && c.m).sort((a, b) => b.m.xp - a.m.xp), t = F[0]; if (!t) return null; if (t.m.legend) return t;
  const H = E.cs.filter(c => c.side === 'party' && c.kind === 'hero'), lv = H.reduce((s, c) => s + (c.lv || 1), 0) / Math.max(1, H.length), next = F.find(c => c.m.name !== t.m.name); return t.m.cr >= Math.max(1, lv * .6) && F.filter(c => c.m.name === t.m.name).length === 1 && (!next || t.m.xp >= next.m.xp * 2.5) ? t : null;
}
export class RichBattle extends Base {
  async start() { await super.start(); this.motes(); const b = this.boss = bossOf(this.engine); if (b && b.hp > 0 && b.hp <= this.engine.maxOf(b) / 2) this.wild(b, true); }
  async run() { const wild = !this.boss && !this.B.saved && !this.B.demo && (this.engine?.cs || []).filter(c => c.side === 'foe' && c.m && !/^(humanoid|construct|ooze|plant)/i.test(c.m.type)).sort((a, b) => b.sz - a.sz)[0]; if (wild) this.sound.voice?.(wild.m, { vol: .8 }); if (this.boss && !this.B.demo) { this.sound.tuneFor(this.half ? 'wrath' : 'boss'); if (!this.B.saved) try { await this.entrance(this.boss); } catch (e) { console.error(e); this.back(); } if (!this.open) return; } return super.run(); }

  // small lights rise from a magic weapon
  motes() { let t = 0; const B = this.fine.b; every(dt => { if (this.shut) return false; if ((t += dt) < .11) return true; t = 0; for (const f of this.figs.values()) { const col = f.sheet?.power; if (!col || f.gone || !f.card.visible || f.c?.hp <= 0 || Math.random() < .4) continue; const p = f.mark(); p.y = f.at.y + f.lift + (.34 + Math.random() * .25) * f.size; B.throw('dot', 1, { must: 1, at: p, spread: .10, dir: UP, cone: .4, speed: [.1, .35], life: [.5, 1.1], size: [.022, .045], color: '#fff', end: col, heat: 1.7, gravity: -.12, turb: .25, floor: false }); } return true; }); }

  // ---- the boss walks onto the stage. A tap goes on at once
  async entrance(c) {
    const f = this.fig(c); if (!f || f.gone) return; const m = c.m, W = this.world, col = wrathOf(m); let go; const tapped = new Promise(r => { go = r; }), card = el('button.boss4', { onclick: go, 'aria-label': `${m.name}. Go on` }, el('span', {}, el('i'), el('b', {}, m.name), el('small', {}, `${m.size} ${m.type}`), el('i'))); card.style.setProperty('--c', col); document.body.append(card); document.body.classList.add('curtain');
    const step = s => Promise.race([wait(s), tapped.then(() => 'skip')]), show = async () => {
      this.cam([f], { zoom: .30, yaw: .55, pitch: .17, fast: 1.5, up: .15 }); if (this.moves('move')) this.world.cine.zoom = Math.min(1, (3.4 + 3 * f.size) / W.view.dist); W.mood(.35, col, f.at.clone().add(V(0, 1 + f.size, 0)), .2); if (await step(.75)) return; card.classList.add('on'); this.sound.roar?.(m); f.play('cheer'); this.quakes(f, col, 1); if (await step(.55)) return; W.punch(.9 + .3 * f.size); this.ringOut(f, col); await step(2.1);
    }; await show(); card.classList.add('off'); document.body.classList.remove('curtain'); W.mood(0); this.back(); setTimeout(() => card.remove(), 400); if (globalThis.oathbookTest) card.remove(); await wait(.25);
  }
  ringOut(f, col) { const B = this.fine.b; const g = f.at.clone(), s = f.size; B.throw('streak', 70, { at: g, from: (i, p, n) => { const a = i / n * 6.2832; p.set(g.x + Math.cos(a) * .5 * s, g.y + .12, g.z + Math.sin(a) * .5 * s); }, out: g, speed: [4 * s, 6 * s], up: [.1, .5], life: [.3, .6], size: [.06, .11], color: '#fff2d8', end: col, heat: 1.8, drag: 2.4, floor: false }); this.fine.dustRing(f.at.clone(), 1.5 * f.size, 1.4); this.world.nature?.blast?.(f.at, 2 + f.size); }
  // dust and small stones fall and jump while the ground trembles
  quakes(f, col, k) { const B = this.fine.b, s = f.size; B.throw('rock', 16 * k, { at: f.at, disc: 1.2 * s, dir: UP, cone: .5, speed: [1.2, 3], life: [.5, 1], size: [.03, .08], color: '#6a5f58', gravity: 7 }); B.throw('dot', 40 * k, { at: f.at, disc: .9 * s, dir: UP, cone: .3, speed: [.8, 2.6], life: [.7, 1.6], size: [.03, .06], color: col, heat: 1.8, gravity: -.2, turb: .5, floor: false }); }

  // ---- half beaten: the light changes, the music grows, and it never stops glowing again
  wild(c, quiet) {
    if (this.half) return; this.half = true; const f = this.fig(c), W = this.world, col = wrathOf(c.m); if (!f) return; const L = W.look, sun0 = W.sun.color.clone(), up0 = W.hemi.color.clone(), C = new THREE.Color(col), E0 = L.sunE, H0 = L.hemi, tint = k => { W.sun.color.copy(sun0).lerp(C, .42 * k); W.hemi.color.copy(up0).lerp(C, .26 * k); L.sunE = E0 * (1 - .14 * k); L.hemi = H0 * (1 - .12 * k); }; if (quiet) tint(1); else every((dt, age) => { const k = Math.min(1, age / 1.6); tint(k); return k < 1; });
    let t = 0; const B = this.fine.b; every(dt => { if (this.shut || c.dead || c.hp <= 0) return false; if ((t += dt) < .07) return true; t = 0; if (f.gone || !f.card.visible) return true; B.throw('dot', 1, { must: 1, at: f.at, disc: .5 * f.size, dir: UP, cone: .25, speed: [.5, 1.3], life: [.8, 1.7], size: [.03, .065], color: col, heat: 1.9, gravity: -.25, turb: .4, floor: false }); return true; });
  }
  async rage(c) { const f = this.fig(c); if (!f || !this.open) return; const m = c.m, col = wrathOf(m); this.wild(c); this.sound.tuneFor('wrath'); this.cam([f], { zoom: .42, yaw: -.5, pitch: .18, fast: 3, up: .1 }); if (this.moves('move')) this.world.cine.zoom = Math.min(1, (3.6 + 3 * f.size) / this.world.view.dist); this.world.mood(.5, col, f.at.clone().add(V(0, 1 + f.size, 0)), .4); this.news(`${c.name} is furious`, { note: 'Half of its strength is gone.', bad: true, hold: 3 }); this.sound.roar?.(m); f.play('cheer'); f.flash(col, .8); this.quakes(f, col, 1.6); await wait(.45); this.world.punch(1.4 + .3 * f.size); this.ringOut(f, col); await wait(1.2); this.world.mood(0); this.back(); }

  close() { document.body.classList.remove('curtain'); document.querySelector('.boss4')?.remove(); return super.close(); }
  async wound(x, o) {
    const c = x?.c, b = c && c === this.boss && !this.half && c.hp > 0 && c.hp <= this.engine.maxOf(c) / 2; await super.wound(x, o); if (b && x.amount > 0 && c.hp > 0) await this.rage(c); if (c && c === this.boss && c.hp <= 0 && this.open) this.sound.tuneFor('battle');
  }

  // ---- how a body stands: weak, afraid, or held fast
  stance(c) { return c.hp <= 0 ? 'idle' : has(c, 'Frightened') ? 'fear' : has(c, 'Poisoned', 'Stunned') || c.hp <= this.engine.maxOf(c) / 4 ? 'weak' : 'idle'; }
  sync() { super.sync(); for (const c of this.engine.cs) { const f = this.fig(c); if (!f) continue; f.stiff = c.hp > 0 && has(c, 'Paralyzed', 'Petrified', 'Stopped'); if (f.pile && !f.gone) { this.world.land.clean(f.pile); f.pile = null; } } }
  async gone(c) { const f = this.fig(c); if (!f || f.gone || c.kind !== 'monster' || c.beast || !c.dead) return super.gone(c); f.gone = true; f.tag.hidden = true; if (f.now.loop) await f.play('fall', { hold: true }); if (!this.open) return; const t = this.end4(c, f); if (!t) { f.u.goneC.value.setRGB(1, .32, .055); return f.vanish(); } await wait(Math.min(.8, t)); }
  // how a beaten monster leaves the map, and what stays there. gives the time it takes, or nothing for the usual glowing end
  end4(c, f) {
    const k = kindOf(c), B = this.fine.b, s = f.size, p = () => mid(f, .25), g = f.at.clone(); let long = 0; const melt = (time, col) => { f.u.goneC.value.set(col); f.vanish(time); long = time; }, pile = (kind, size = .8) => { f.pile = this.world.land.pile?.(kind, f.at, size * Math.sqrt(s)); };
    if (k === 'undead') { this.sound.crumble?.(); melt(1.5, '#7affb8'); B.throw('puff', 16 * s, { at: p(), disc: .5 * s, speed: [.2, .7], up: .2, life: [1, 2.2], size: [.10, .2], to: 2.2, color: '#8a8478', end: '#5a564e', drag: 2, gravity: .15 }); B.throw('dot', 14, { at: p(), disc: .4 * s, dir: UP, cone: .2, speed: [.4, 1.1], life: [1.4, 2.6], size: [.04, .08], color: '#9affcc', heat: 1.6, gravity: -.2, turb: .4, floor: false }); pile('bones', .7); }
    else if (k === 'fiend') { this.sound.magic?.('fire', 'gather'); melt(1.4, '#ff5a1a'); B.throw('flame', 26 * s, { at: p(), disc: .5 * s, dir: UP, cone: .3, speed: [.5, 1.6], life: [.5, 1.1], size: [.12, .24], color: '#ffb04a', end: '#ff2a0a', heat: 1.5, gravity: -.6 }); B.throw('dot', 50 * s, { at: p(), disc: .6 * s, dir: UP, cone: .4, speed: [.6, 2.2], life: [1, 2.4], size: [.025, .05], color: '#ffb04a', end: '#ff3a0a', heat: 2, gravity: -.3, turb: .5, floor: false }); this.world.scorch(g, .7 * s); }
    else if (k === 'celestial') { this.sound.magic?.('radiant', 'hit'); melt(1.6, '#fff0b0'); B.throw('ray', 12 * s, { at: g, disc: .5 * s, speed: 0, life: [.8, 1.6], size: [.5, .9], color: '#fff0b0', floor: false }); B.throw('star', 34 * s, { at: p(), disc: .4 * s, dir: UP, cone: .3, speed: [.5, 1.8], life: [1.2, 2.4], size: [.05, .09], color: '#fff6c8', end: '#ffd86a', heat: 1.6, gravity: -.3, floor: false }); mark(g, .9 * s, '#ffe08a', 'light'); }
    else if (k === 'ooze') { this.sound.magic?.('poison', 'hit'); melt(1.8, '#b8ff5a'); B.throw('bubble', 24 * s, { at: g, disc: .7 * s, dir: UP, cone: .5, speed: [.2, .8], life: [.7, 1.6], size: [.05, .11], color: '#c0f06a' }); B.throw('drop', 26 * s, { at: p(), speed: [.8, 2.4], up: .6, life: [.5, .9], size: [.04, .09], gravity: 6, color: '#98c84a' }); }
    else if (k === 'plant') { this.sound.magic?.('nature', 'hit'); melt(1.5, '#8ac04a'); B.throw('leaf', 60 * s, { at: p(), disc: .5 * s, speed: [.5, 2], up: .7, life: [1.4, 3], size: [.05, .10], color: '#8aa83a', end: '#6a5a2a', gravity: 1.2, drag: 1.4, turb: .5, spin: [1, 5] }); pile('woodpile', .4); }
    else if (k === 'construct') { this.sound.blocked?.(); melt(.9, '#8ac8ff'); B.throw('rock', 34 * s, { at: p(), disc: .4 * s, speed: [1, 3], up: .6, life: [.7, 1.4], size: [.05, .13], color: '#7a7f8a', gravity: 8, spin: [2, 8] }); B.throw('streak', 26, { at: p(), speed: [2, 5], life: [.2, .5], size: [.05, .08], color: '#cfeaff', end: '#5aa0ff', heat: 1.6 }); pile('rubble', .55); }
    else if (k === 'elemental') { const im = [c.m.imm || []].flat().join(), e = /fire/.test(im) ? ['flame', '#ffb04a', 'fire'] : /cold/.test(im) ? ['flake', '#d8f2ff', 'cold'] : /Water|Marid|Mud|Steam/i.test(c.m.name) ? ['drop', '#a8e0ff', 'water'] : /Air|Djinni|Dust|Smoke|Stalker/i.test(c.m.name) ? ['puff', '#dfe8f0', 'wind'] : ['rock', '#8a7a62', 'thunder']; this.sound.magic?.(e[2], 'hit'); melt(1.1, e[1]); B.throw(e[0], 60 * s, { at: p(), disc: .5 * s, speed: [.8, 2.6], up: .5, life: [.6, 1.5], size: [.06, .15], color: e[1], gravity: e[0] === 'flame' || e[0] === 'puff' ? -.4 : 6, turb: .3 }); }
    else if (k === 'fey') { this.sound.magic?.('heal', 'gather'); melt(1.5, '#ffb0e8'); B.throw('petal', 34 * s, { at: p(), disc: .4 * s, speed: [.4, 1.6], up: .8, life: [1.4, 2.8], size: [.04, .08], color: '#ffb8e0', end: '#c8a0ff', gravity: .7, drag: 1.4, turb: .6, spin: [1, 4] }); B.throw('star', 24, { at: p(), disc: .5, speed: [.4, 1.4], up: .4, life: [.8, 1.8], size: [.04, .07], color: '#fff0b0', heat: 1.5, gravity: -.1, floor: false }); pile('shroom', .5); }
    else if (k === 'aberration') { this.sound.magic?.('mind', 'hit'); melt(1.4, '#c86aff'); B.throw('drop', 34 * s, { at: p(), speed: [.8, 2.6], up: .5, life: [.5, 1], size: [.05, .10], gravity: 6, color: '#8a4ab8', end: '#3a1a5a' }); B.throw('puff', 14 * s, { at: g, disc: .6 * s, speed: [.1, .4], up: .2, life: [1, 2], size: [.12, .22], to: 2, color: '#5a3a7a', end: '#2a1a3a' }); mark(g, .8 * s, '#8a4ac8', 'force'); }
    else if (['dragon', 'giant'].includes(k) && s > 1.8) { this.world.punch(1.2); this.fine.dustRing(g, 1.6 * s, 1.6); this.quakes(f, '#b8a890', .8); }
    return long;
  }

  // ---- barrels, crates and carts that burst
  async on_break({ list }) { let i = 0; for (const n of list) wait(i++ * .06).then(() => this.burst(n)); await wait(.25); }
  burst(n) { const t = this.field.data.things[n], L = this.world.land; if (!t) return; const at = this.world.point(t[1], t[2]), hay = /hay|scarecrow|dummy/.test(t[0]), clay = /jug/.test(t[0]), col = hay ? '#d8b45a' : clay ? '#b0603a' : '#8a5f38', B = this.fine.b; L.crush?.(n); this.sound.crack?.(hay); const p = at.clone().setY(at.y + .35); B.throw(hay ? 'leaf' : 'shard', hay ? 40 : 30, { at: p, spread: .2, speed: [1.6, 4.2], up: .7, life: [.8, 1.6], size: [.05, .13], color: col, end: hay ? '#a8843a' : '#5a3a20', gravity: hay ? 2.5 : 8, spin: [3, 12] }); B.throw('puff', 9, { at: p, disc: .3, speed: [.3, 1], up: .2, life: [.6, 1.2], size: [.10, .18], to: 2.2, color: hay ? '#d8c08a' : '#8a7a66', drag: 2 }); if (/barrel|keg/.test(t[0])) B.throw('drop', 22, { at: p, speed: [1, 3], up: .5, life: [.4, .8], size: [.035, .06], gravity: 7, color: '#b84a5a', end: '#7a2a3a' }); }
  // the winners cheer
  async finish() { if (this.engine.over === 'won') wait(.75).then(() => { if (this.open) for (const c of this.engine.heroes) if (this.engine.up(c)) wait(Math.random() * .4).then(() => this.fig(c)?.play('cheer').then?.(() => this.open && this.fig(c)?.play('cheer'))); }); return super.finish(); }
} void tween;
