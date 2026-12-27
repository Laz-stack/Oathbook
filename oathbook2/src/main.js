// Starts everything and connects taps, rules, figures and effects.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Board, Fight, SPELLS, HERO, key, apart, same } from './rules.js';
import { World, wait, every, clock } from './world.js';
import { Figure } from './figures.js';
import { loadCast, portrait } from './sprites.js';
import { Effects } from './effects.js';
import { Sound } from './sound.js';

const $ = id => document.getElementById(id), body = document.body;
const ICON = {
  fireball: '<path d="M12 3c1 3.5 5.5 5.5 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2 1-3.3 2-4.3.3 1.5 1 2.2 1.8 2.5C9.8 8.5 10.5 5 12 3Z"/>',
  web: '<path d="M12 3v18M4.2 7.500l15.6 9M4.2 16.500l15.6-9M12 7.5 8 9.700v4.600l4 2.2 4-2.200V9.700zM12 3.6 4.7 7.800v8.400l7.3 4.2 7.3-4.200V7.800z"/>',
  armor: '<path d="M12 3 5 5.600V11c0 4.6 2.9 8 7 10 4.1-2 7-5.4 7-10V5.600z"/>',
  staff: '<path d="M6 21 15.5 9M14 4.500c-1.5 2-.8 4.3 1.5 4.5 2.3.2 4-1.5 3.5-4M17 5v.1"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.400M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  moon: '<path d="M20 14.500A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.500Z"/>',
  on: '<path d="M4 9.500v5h3.500L12 18V6L7.5 9.500zM15.5 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', off: '<path d="M4 9.500v5h3.500L12 18V6L7.5 9.500zM16 9.500l5 5M21 9.500l-5 5"/>',
};
const icon = n => `<svg viewBox="0 0 24 24">${ICON[n]}</svg>`;
let world, sound, fx, board, fight, hero, foes = [], files, faces = {}, busy = true, aim = null, active = 'hero', reach = new Map(), night = false, turning = false;

// ---- loading, with real progress
async function load() {
  const names = ['forest_pieces'], json = async f => { const r = await fetch('models/' + f); if (!r.ok) throw Error(f + ' ' + r.status); return r.json(); };
  const sizes = await json('sizes.json'), all = names.reduce((s, n) => s + sizes[n], 0), loader = new GLTFLoader(); let got = 0;
  const model = async n => {   // a 3D model packed as text in a data file, read piece by piece so the bar shows real progress
    const r = await fetch(`models/${n}.glb.json`); if (!r.ok) throw Error(n + ' ' + r.status); const parts = [], reader = r.body.getReader();
    for (let p; !(p = await reader.read()).done;) { parts.push(p.value); got += p.value.length; $('goBar').style.width = Math.min(100, got / all * 100) + '%'; }
    const text = atob(JSON.parse(await new Blob(parts).text()).glb), bytes = new Uint8Array(text.length); for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i); return loader.parseAsync(bytes.buffer, '');
  };
  const [data, cast, land] = await Promise.all([json('forest.json'), json('cast.json').then(loadCast), model('forest_pieces')]);
  files = cast; board = new Board(data); world = new World($('map'), board, data); resize(); world.build(land.scene);
}
function fail(e) { console.error(e); $('intro').textContent = 'The 3D map could not start on this device. Please tell Claude the message below.'; $('goText').textContent = String(e?.message || e).slice(0, 90); }

// ---- a new fight
const GOBLINS = ['goblin', 'goblin2', 'goblin3'];
function setup() {
  fx.dropWeb(); hero?.remove(); foes.forEach(f => { fx.unwrap(f); f.remove(); }); $('labels').textContent = '';
  fight = new Fight(board); hero = new Figure(world, files.mira, { ring: '#7fe0b0' }); hero.place(fight.hero.pos); foes = fight.goblins.map((g, i) => { const f = new Figure(world, files[GOBLINS[i]], { size: [.90, .84, .95][i], ring: '#ff7a5a', offset: i * .35 }); f.c = g; f.place(g.pos); return f; });
  hero.c = fight.hero; const mid = foes[0].at; hero.root.rotation.y = Math.atan2(mid.x - hero.at.x, mid.z - hero.at.z); for (const f of foes) { f.root.rotation.y = Math.atan2(hero.at.x - f.at.x, hero.at.z - f.at.z); f.tag = Object.assign(document.createElement('div'), { className: 'tag', innerHTML: '<i></i>' }); $('labels').append(f.tag); }
  world.setTime(night); world.uGround.scorch.value.forEach(v => { v.w = 99; }); aim = null; active = 'hero'; busy = false; frameAll(); refresh();
}
const figure = c => c.hero ? hero : foes.find(f => f.c === c);
const frameAll = () => world.lookAt([hero.at, ...foes.filter(f => f.c.hp > 0).map(f => f.at)], 1.02);

// ---- the screen
function refresh() {
  const h = fight.hero; $('hpBar').style.width = h.hp / h.max * 100 + '%'; $('hpText').textContent = `${h.hp} / ${h.max} HP`; $('ac').textContent = 'Armor ' + fight.heroAC; $('ac').className = h.armor ? 'up' : ''; $('steps').textContent = `${Math.max(0, h.move) * 5} ft left`;
  $('order').innerHTML = [h, ...fight.goblins].map((c, i) => `<span class="${c.hp <= 0 ? 'gone' : ''} ${active === c.id ? 'now' : ''}" title="${c.name}"><img alt="${c.name}" src="${faces[c.hero ? 'hero' : i - 1]}">${i ? `<em>${i}</em>` : ''}</span>`).join('');
  for (const f of foes) { f.tag.hidden = f.c.hp <= 0; f.tag.firstChild.style.width = f.c.hp / f.c.max * 100 + '%'; f.ring.visible = f.c.hp > 0; } hero.ring.visible = h.hp > 0;
  buttons(); paint();
}
const dots = (n, max) => `${n} of ${max} left`;
function buttons() {
  const h = fight.hero, over = fight.over, box = $('acts'), stuck = busy || active !== 'hero';
  if (over && !busy) { box.innerHTML = `<p>${over === 'won' ? 'The forest is quiet. You won.' : 'Mira has fallen.'}<small>Start again to try other spells.</small></p><button class="main wide" data-do="again">Start again</button>`; return; }
  if (aim) { const s = SPELLS[aim.spell], a = aim.info; box.innerHTML = `<p>${s.name}<small class="${a.warn ? 'warn' : ''}">${a.text}</small></p><button class="half" data-do="cancel">Cancel</button><button class="half main" data-do="cast" ${a.ok ? '' : 'disabled'}>Cast</button>`; return; }
  const near = foes.find(f => f.c.hp > 0 && apart(f.c.pos, h.pos) <= 1), can = L => !stuck && h.action && h.slots[L] > 0, b = (id, name, small, on) => `<button class="act ${id}" data-do="${id}" ${on ? '' : 'disabled'}>${icon(id)}<span>${name}</span><small>${small}</small></button>`;
  box.innerHTML = b('fireball', 'Fireball', dots(h.slots[3], 3), can(3)) + b('web', 'Web', dots(h.slots[2], 3), can(2)) + b('armor', 'Mage Armor', h.armor ? 'Active' : dots(h.slots[1], 4), can(1) && !h.armor) + (h.held ? b('staff', 'Break free', 'Stuck in web', !stuck && h.action) : b('staff', 'Staff', near ? 'Hit goblin' : 'Too far', !stuck && h.action && !!near)) + `<button class="main wide" data-do="end" ${stuck ? 'disabled' : ''}>${stuck && active !== 'hero' ? 'Goblins…' : 'End turn'}</button>`;
}
function paint() {
  const L = []; reach = new Map(); const ok = !body.classList.contains('loading') && !busy && active === 'hero' && !fight.over;
  if (aim?.spell === 'fireball') L.push([fight.blast(aim.point), '#ff7a2a', aim.info.ok ? 1 : .35]); else if (aim?.spell === 'web') L.push([fight.webArea(aim.point), '#dfe8ff', aim.info.ok ? 1 : .35]);
  else if (ok) { for (const [k, n] of fight.reach(fight.hero, fight.hero.move)) if (n.from && fight.canStop(n, fight.hero)) reach.set(k, n); L.push([[...reach.values()], night ? '#63e0b0' : '#a6ffd2', night ? .8 : .8]); }
  world.paint(L); const a = world.uGround.aim.value; if (aim?.spell === 'fireball') { const p = world.point(aim.point.x, aim.point.y); a.set(p.x, p.z, SPELLS.fireball.radius, 0); } else a.set(0, 0, 0, 0);
}
let newsTimer = 0;
function news(title, { dice, note, hold = 2.6 } = {}) { const n = $('news'); n.innerHTML = `<b>${title}</b>${dice ? `<div class="dice">${dice.map((d, i) => `<i style="animation-delay:${i * .04}s">${d}</i>`).join('')}</div>` : ''}${note ? `<small>${note}</small>` : ''}`; n.classList.add('on'); if (dice) sound.dice(); const id = ++newsTimer; wait(hold).then(() => { if (id === newsTimer) n.classList.remove('on'); }); }
function pop(figure, text, cls = '') {   // big slanted numbers; every digit jumps on its own
  const e = Object.assign(document.createElement('div'), { className: 'pop ' + cls }), at = figure.at.clone(), side = cls.includes('dmg') ? 0 : 26; for (const [i, c] of [...text].entries()) e.append(Object.assign(document.createElement('i'), { textContent: c === ' ' ? '\u00a0' : c, style: `animation-delay:${i * .035}s` })); figure.pops = (figure.pops || 0) + 1; const lift = (figure.pops - 1) * 26 + side; $('labels').append(e);
  const place = age => { const p = world.screen(at.clone().setY(at.y + (side ? 1.55 : .85) * (figure.size ?? 1))); e.style.transform = `translate(${p.x}px,${p.y - lift}px) translate(-50%,-50%)`; e.style.opacity = Math.min(1, (1.6 - age) * 3); if (age > 1.6) { e.remove(); figure.pops--; return false; } return true; }; place(0); every((dt, age) => place(age));
}
const saveText = s => `${s.rolls.length > 1 ? s.rolls.join(' and ') + ', worse counts: ' : ''}${s.total} against ${s.dc}: ${s.ok ? 'made it' : 'failed'}`;
const plus = n => n < 0 ? '−' + -n : '+' + n;

async function damaged(c, r, fire) {   // shows damage, concentration and falling
  const f = figure(c); if (r.amount > 0) pop(f, String(r.amount), r.crit ? 'dmg crit' : 'dmg'); f.flash(fire ? '#ff7a1a' : '#ff3a1a'); if (r.focus) wait(.5).then(() => { pop(hero, r.focus.ok ? 'Keeps Web' : 'Loses Web', 'small'); }); if (r.lostFocus) { fx.dropWeb(); foes.forEach(x => fx.unwrap(x)); fx.unwrap(hero); }
  if (r.down) { fx.unwrap(f, fire); if (fire) f.char(.85); sound.fall(); if (c.hero) fx.dropArmor(hero); refresh(); await f.play('fall', { hold: true }); if (!c.hero) await f.vanish(); } else { refresh(); await f.play('hurt'); }
}

// ---- hero actions
const DO = {
  fireball: () => startAim('fireball'), web: () => startAim('web'), armor: () => { aim = { spell: 'armor', point: null, info: { ok: true, text: `Armor goes from ${fight.heroAC} to 15 and stays for 8 hours.` } }; refresh(); },
  cancel: () => { aim = null; refresh(); }, again: () => setup(), end: () => endTurn(),
  staff: () => fight.hero.held ? breakOut() : strike(foes.find(f => f.c.hp > 0 && apart(f.c.pos, fight.hero.pos) <= 1)),
  cast: () => { const a = aim; aim = null; return ({ fireball: castFireball, web: castWeb, armor: castArmor })[a.spell](a.point); },
};
function startAim(spell) { const t = foes.filter(f => f.c.hp > 0), c = t.reduce((a, f) => ({ x: a.x + f.c.pos.x + .5, y: a.y + f.c.pos.y + .5 }), { x: 0, y: 0 }); aimAt(spell, { x: Math.round(c.x / t.length), y: Math.round(c.y / t.length) }); }
function aimAt(spell, p) {
  const point = { x: Math.min(board.w, Math.max(0, Math.round(p.x))), y: Math.min(board.d, Math.max(0, Math.round(p.y))) }, area = new Set((spell === 'fireball' ? fight.blast(point) : fight.webArea(point)).map(key)), n = fight.alive.filter(g => area.has(key(g.pos))).length, self = area.has(key(fight.hero.pos)), ok = fight.inRange(spell, point);
  aim = { spell, point, info: { ok, warn: !ok || self, text: !ok ? 'Too far away. Tap a closer spot.' : `${n} goblin${n === 1 ? '' : 's'} inside${self ? ', and Mira too! ' : '. '}Tap the map to move it.` } }; refresh();
}
async function during(fn) { busy = true; refresh(); try { await fn(); } catch (e) { console.error(e); } busy = false; if (fight.over) world.lookAt([hero.at, ...foes.map(f => f.at)], 1); refresh(); }
const castFireball = point => during(async () => {
  const to = world.point(point.x, point.y); world.lookAt([hero.at, to, ...fight.alive.map(g => figure(g).at)], 1.24); await hero.face(to); sound.charge(); world.mood(1, '#ff6a1a', hero.at); fx.gather(hero, 'staff_tip', '#ff7a24', .92); const done = hero.play('throw'); await wait(.92); const r = fight.fireball(point); sound.fly(); await fx.bead(hero.mark('staff_tip'), to.clone().setY(to.y + .5)); world.mood(1, '#ff6a1a', to, .4); fx.explode(to); fx.burnWeb(r.lit); wait(1.1).then(() => world.mood(0));
  news(`Fireball: ${r.total} fire damage`, { dice: r.rolls, hold: 4.2, note: r.hits.length ? 'A Dexterity save cuts the damage in half.' : 'Nobody was inside.' });
  const all = r.hits.map(async (h, i) => { await wait(.16 + i * .16); fx.impact(figure(h.who).at.clone().setY(figure(h.who).at.y + .6), { color: '#ff7a1a', size: 1.2, cut: 0, sparks: 14, power: .7 }); pop(figure(h.who), h.save.ok ? `Saved: ${h.save.total}` : `Save failed: ${h.save.total}`, 'small'); await damaged(h.who, h, true); }); await Promise.all([done, ...all]); await wait(.9);
});
const castArmor = () => during(async () => { world.lookAt([hero.at], 2.0); world.mood(.9, '#3a9cff', hero.at); fx.circle(hero, '#59b8ff', 2.2); const done = hero.play('ward'); await wait(.45); fight.mageArmor(); const s = fx.armor(hero); await wait(.7); refresh(); news(`Mage Armor: armor is now ${fight.heroAC}`, { note: '13 plus Dexterity. It stays for 8 hours.' }); await Promise.all([done, s]); world.mood(0); frameAll(); });
const castWeb = point => during(async () => { const to = world.point(point.x, point.y); world.lookAt([hero.at, to, ...fight.alive.map(g => figure(g).at)], 1.2); await hero.face(to); world.mood(.8, '#b9c8ff', hero.at); fx.circle(hero, '#cfd8ff', 1); const done = hero.play('push'); await wait(.52); const r = fight.web(point); await fx.web(hero.mark('palm'), point, r.area); fx.burnWeb(r.lit); news('Web covers 20 by 20 feet', { note: (r.lit.length ? 'The campfire burns a hole in it. ' : '') + 'Goblins must make a Dexterity save when they start their turn in it or walk in.' }); await done; world.mood(0); });
async function blow(from, to, r, name, bonusText) {   // one weapon attack, for the hero and for goblins
  await Promise.all([from.face(to.at), to.face(from.at)]); world.mood(.5, from === hero ? '#8a7dff' : '#ff4a2a', to.at, .8); wait(1.1).then(() => world.mood(0)); const done = from.play('strike'); await wait(.40); sound.swing(); fx.slash(from.at, to.at, from === hero ? '#8f7bff' : '#ff4a2a'); await wait(.08); const armored = to === hero && fight.hero.armor;
  news(`${name}: ${r.total} against armor ${r.ac}`, { dice: r.rolls, note: `${r.edge ? (r.edge > 0 ? 'Advantage. ' : 'Disadvantage. ') : ''}${bonusText} ${r.crit ? 'Critical hit! ' : r.hit ? 'Hit. ' : 'Miss.'}${r.hit ? r.amount + ' damage.' : ''}` });
  if (r.hit) { sound.hit(armored); fx.hit(to.at, armored, r.crit); await Promise.all([done, damaged(r.target, r)]); } else { sound.miss(armored); if (armored) fx.hit(to.at, true); pop(to, 'Miss', 'small'); await done; }
}
const strike = f => f && during(async () => { const r = fight.staff(f.c); if (r) await blow(hero, f, r, 'Staff', `d20 ${plus(HERO.staff)}.`); });
const breakOut = () => during(async () => { fight.hero.action = false; const r = fight.breakFree(fight.hero); news(`Break free: ${r.total} against ${r.dc}`, { dice: r.rolls, note: r.ok ? 'Free!' : 'Still stuck.' }); hero.play('hurt'); if (r.ok) fx.unwrap(hero); await wait(.8); });
const walk = node => during(async () => { const r = fight.moveHero(node); await hero.walk(r.steps, () => sound.step()); if (r.save) await stuck(hero, r.save); });
async function stuck(f, save) { news(`${f.c.name} in the web`, { dice: save.rolls, note: 'Dexterity save ' + saveText(save) }); pop(f, save.ok ? 'Slips free' : 'Restrained', 'small'); if (!save.ok) { fx.wrap(f); sound.thwip(); await f.play('hurt'); } else await wait(.7); }

// ---- the goblins' turn, then a new round
const endTurn = () => during(async () => {
  for (const g of fight.goblins) { if (g.hp <= 0 || fight.over) continue; const f = figure(g); active = g.id; refresh(); world.lookAt([f.at, hero.at], 1.25); await wait(.45);
    for (const e of fight.goblinTurn(g)) {
      if (e.type === 'fire') { news(`${g.name} burns`, { dice: e.dice, note: `${e.amount} fire damage from the burning web.` }); await damaged(g, e, true); }
      if (e.type === 'web') await stuck(f, e.save);
      if (e.type === 'free') { news(`${g.name} pulls at the web: ${e.total} against ${e.dc}`, { dice: e.rolls, note: e.ok ? 'It breaks free.' : 'Still Restrained.' }); f.play('hurt'); if (e.ok) fx.unwrap(f); else pop(f, 'Still stuck', 'small'); await wait(1); }
      if (e.type === 'walk') { await f.walk(e.steps, () => sound.step()); if (e.save) await stuck(f, e.save); }
      if (e.type === 'strike') { await blow(f, hero, e, g.name, `d20 +4.`); await wait(.3); }
      if (fight.over) break;
    } await wait(.25); }
  if (fight.over) { active = 'hero'; return; } const had = fight.hero.focus; fx.quench(fight.newRound()); if (!fight.webs.size && had) fx.dropWeb(); foes.forEach(f => { if (!f.c.held) fx.unwrap(f, true); }); if (!fight.hero.held) fx.unwrap(hero, true);
  active = 'hero'; const s = fight.startTurn(fight.hero); if (s.fire) await damaged(fight.hero, s.fire, true); if (s.save) await stuck(hero, s.save); frameAll(); if (!fight.over) news(`Round ${fight.round}: your turn`, { hold: 1.6 });
});

// ---- taps, drags and keys
function tap(x, y) {
  if (busy || !world || body.classList.contains('loading')) return; const p = world.pick(x, y); if (!p) return; if (aim) { if (aim.point) aimAt(aim.spell, p); return; } if (active !== 'hero' || fight.over) return;
  const near = foes.filter(f => f.c.hp > 0).find(f => { const s = world.screen(f.at.clone().setY(f.at.y + .5)); return Math.hypot(s.x - x, s.y - y) < 34; }), sq = { x: Math.floor(p.x), y: Math.floor(p.y) };
  if (near && !reach.has(key(sq))) { if (fight.hero.action && apart(near.c.pos, fight.hero.pos) <= 1) strike(near); else news(near.c.name, { note: `${near.c.hp} of ${near.c.max} HP, armor 15${near.c.held ? ', Restrained' : ''}` }); return; }
  const n = reach.get(key(sq)); if (n) walk(n); else if (!same(sq, fight.hero.pos)) news(board.free(sq.x, sq.y) ? 'Too far to walk this turn' : 'Something is in the way', { hold: 1.4 });
}
function controls() {
  const c = $('map'), on = new Map(); let moved = 0, gap = 0, ang = 0, mid = 0, spin = false;
  c.addEventListener('pointerdown', e => { try { c.setPointerCapture(e.pointerId); } catch { /* the finger is already gone */ } on.set(e.pointerId, [e.clientX, e.clientY]); if (on.size === 1) { moved = 0; spin = e.button === 2 || e.button === 1 || e.shiftKey || turning; } gap = 0; });
  c.addEventListener('pointermove', e => { const a = on.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; on.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.hypot(dx, dy); if (on.size === 1) { if (moved > 8) { if (spin) { world.turn(-dx * .006); world.tilt(dy * .005); } else world.pan(dx, dy); } }
    else { moved = 99; const [p, q] = [...on.values()], g = Math.hypot(p[0] - q[0], p[1] - q[1]), a2 = Math.atan2(q[1] - p[1], q[0] - p[0]), my = (p[1] + q[1]) / 2; if (gap) { world.zoom(gap / g); let t = a2 - ang; t -= Math.round(t / 6.2832) * 6.2832; world.turn(t); world.tilt((my - mid) * .006); } gap = g; ang = a2; mid = my; } });
  const up = e => { const a = on.get(e.pointerId); on.delete(e.pointerId); gap = 0; if (a && e.type === 'pointerup' && moved <= 8 && !on.size && e.button !== 2 && e.button !== 1) tap(e.clientX, e.clientY); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  c.addEventListener('wheel', e => { e.preventDefault(); world.zoom(Math.exp(Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 120) * .0016)); }, { passive: false }); c.addEventListener('contextmenu', e => e.preventDefault());
  $('acts').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled && (!busy)) DO[b.dataset.do]?.(); }); $('spin').onclick = () => { turning = !turning; $('spin').setAttribute('aria-pressed', turning); news(turning ? 'Drag to turn and tilt' : 'Drag to slide', { note: turning ? 'Tap the button again to slide the map.' : '', hold: 2 }); };
  $('view').onclick = () => { world.preset(!world.low); frameAll(); }; $('time').onclick = () => setNight(!night); $('sound').onclick = () => { sound.set(!sound.on); $('sound').innerHTML = icon(sound.on ? 'on' : 'off'); };
  $('info').onclick = () => { $('speed').textContent = `Speed on this device: about ${Math.round(rate)} pictures per second at ${Math.round(world.w * world.scale)} x ${Math.round(world.h * world.scale)}.`; $('about').showModal(); };
  addEventListener('keydown', e => { if ($('about').open || !fight) return; const k = e.key.toLowerCase(); const go = { a: [60, 0], d: [-60, 0], w: [0, 60], s: [0, -60], arrowleft: [60, 0], arrowright: [-60, 0], arrowup: [0, 60], arrowdown: [0, -60] }[k]; if (go) { const at = world.view.at.clone(); world.pan(...go); world.view.at.copy(at); } else if (k === 'q') world.turn(Math.PI / 8); else if (k === 'e') world.turn(-Math.PI / 8); else if (k === 'r') world.tilt(.12); else if (k === 'f') world.tilt(-.12); else if (k === 'v') $('view').click(); else if (k === '+' || k === '=') world.zoom(.85); else if (k === '-') world.zoom(1.18); else if (k === 'escape' && aim && !busy) DO.cancel(); });
}
function setNight(n) { night = n; body.classList.toggle('night', n); sound.night = n; $('time').innerHTML = icon(n ? 'sun' : 'moon'); world.setTime(n); if (fight) paint(); }
function resize() { const w = innerWidth, h = innerHeight, p = $('panel').getBoundingClientRect(); world.size(w, h, { bottom: body.classList.contains('loading') ? h * .12 : Math.max(0, h - p.top), top: 60 }); }

// ---- every picture
let last = 0, rate = 60, slow = 0;
function frame(now) {
  if (!running) return; requestAnimationFrame(frame); const dt = Math.min((now - last) / 1000 || .016, .1); last = now; rate += (1 / Math.max(dt, .004) - rate) * .04; if (hero) world.clear([hero.at, ...foes.filter(f => f.c.hp > 0).map(f => f.at)]); world.frame(dt);
  for (const f of foes) if (f.tag && f.c.hp > 0) { const s = world.screen(f.at.clone().setY(f.at.y - .12)); s.y += 12; f.tag.style.transform = `translate(${s.x}px,${s.y}px)`; }
  if (clock.t > 6 && !document.hidden && !globalThis.oathbookTest) { slow = rate < 33 ? slow + dt : 0; if (slow > 2.5) { slow = 0; if (world.scale > 1) { world.scale = Math.max(1, world.scale - .4); resize(); } else world.plain = true; } }   // softer picture if the device is slow
}
let running = false, leave = null;
export async function openFight({ onLeave } = {}) {
  leave = onLeave; const { app, sound: S, setNight: both } = await import('./app.js'); $('screens').textContent = ''; body.classList.add('fight', 'loading'); $('start').classList.remove('off'); body.dataset.screen = 'fight'; $('goText').textContent = 'Loading the forest…';
  if (!world) {
    sound = S; $('time').innerHTML = icon('moon'); $('sound').innerHTML = icon(sound.on ? 'on' : 'off'); try { await load(); } catch (e) { return fail(e); }
    try { fx = new Effects(world, sound); world.setTime(false); faces.hero = portrait(files.mira, '#7a6aa8'); GOBLINS.forEach((g, i) => { faces[i] = portrait(files[g], ['#a8563f', '#4a6a8a', '#6a4a8a'][i]); }); $('face').src = faces.hero; controls(); $('time').onclick = () => { both(!night); setNight(!night); }; $('leave').onclick = () => { if (busy && !fight.over) return; running = false; leave?.(); }; world.view.yaw = -.45; world.view.pitch = .26; world.view.dist = 22; addEventListener('resize', () => { if (running) resize(); }); new ResizeObserver(() => { if (running) resize(); }).observe($('panel')); document.addEventListener('webglcontextlost', e => { if (e.target === $('map')) fail('The 3D picture stopped. Please reload the page.'); }, true); } catch (e) { return fail(e); }
  }
  setup(); setNight(app.night); $('start').classList.add('off'); body.classList.remove('loading'); resize(); frameAll(); refresh(); running = true; last = 0; requestAnimationFrame(frame); news('Your turn', { note: 'Tap a green square to move, or tap a spell.', hold: 4 });
}
Object.assign(globalThis, { oathbook: { get fight() { return fight; }, get world() { return world; }, get busy() { return busy; }, get hero() { return hero; }, get foes() { return foes; }, DO, aimAt, tap, setNight, clock } });
