// The 3D stage: one map on the screen, the camera, taps, and the fight that runs on it.
import { $, el, icon, addIcons, popup, toast } from './ui.js';
import { World, wait, clock } from './world.js';
import { Effects } from './effects.js';
import { SpellFx } from './spellfx.js';
import { Field } from './fight/board.js';
import { Battle } from './battle.js';
import { assets } from './assets.js';
import { mapOf, mapData } from './maps.js';
import * as Save from './save.js';

const body = document.body; let world, field, fx, spells, sound, battle, files, night = false, turning = false, wired = false, running = false, opts = {}, stageKey = '';
addIcons({ frame: '<path d="M4 8V5.500A1.500 1.500 0 0 1 5.500 4H8M16 4h2.500A1.500 1.500 0 0 1 20 5.500V8M20 16v2.500a1.500 1.500 0 0 1-1.500 1.500H16M8 20H5.500A1.500 1.500 0 0 1 4 18.500V16"/><circle cx="12" cy="12" r="2.500"/>', spin: '<path d="M3 12c0-2 4-3.500 9-3.500s9 1.500 9 3.500-4 3.500-9 3.500M15 12.800l-3 2.700 3 2.700M12 4v2"/>', menu: '<path d="M5 7h14M5 12h14M5 17h14"/>',
  boot: '<path d="M8 3h6v9l5 3.500a3 3 0 0 1 1 2.500v2H8zM8 16h12"/>', swirl: '<path d="M12 12a2 2 0 1 1 2 2 4 4 0 1 1 1-7.500 6 6 0 1 1-8 9"/>', hand: '<path d="M8 12V6.500a1.500 1.500 0 0 1 3 0V11M11 10V4.500a1.500 1.500 0 0 1 3 0V11M14 6.500a1.500 1.500 0 0 1 3 0V14a6 6 0 0 1-6 6.500c-3 0-4.500-1.500-6-4.500l-1.500-3a1.400 1.400 0 0 1 2.400-1.300L8 14"/>', clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>', fist: '<path d="M6 11V8.500a1.500 1.500 0 0 1 3 0V8a1.500 1.500 0 0 1 3 0 1.500 1.500 0 0 1 3 0 1.500 1.500 0 0 1 3 .500V14a6 6 0 0 1-6 6c-4 0-7-2.500-7-6v-1.500A1.500 1.500 0 0 1 6 11h5"/>', push: '<path d="M4 12h11M11 7l5 5-5 5M20 5v14"/>', flame: '<path d="M12 3c1 3.500 5.500 5.500 5.500 10.500a5.500 5.500 0 0 1-11 0c0-2 1-3.300 2-4.300.3 1.500 1 2.200 1.800 2.500C9.800 8.500 10.500 5 12 3Z"/>', rage: '<path d="M4 7l5 2.500M20 7l-5 2.500M7 13.500v.1M17 13.500v.1M7 19c1.500-2.500 8.500-2.500 10 0"/>', note: '<path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/>', mask: '<path d="M4 6c5 2 11 2 16 0 0 8-3 13-8 13S4 14 4 6zM8 11h2M14 11h2M10 15h4"/>', paw: '<circle cx="6" cy="11" r="1.600"/><circle cx="10" cy="7" r="1.600"/><circle cx="14" cy="7" r="1.600"/><circle cx="18" cy="11" r="1.600"/><path d="M12 12c3 0 5 3 5 5s-2 2.500-5 2.500S7 19 7 17s2-5 5-5z"/>', leaf: '<path d="M19 4c1 9-3 14-9 14-4 0-6-3-5-7 1.500-5 8-6 14-7zM5 20c1.500-5 5-8 9-10"/>', wave: '<path d="M3 9c3-3 5 3 9 0s6 3 9 0M3 15c3-3 5 3 9 0s6 3 9 0"/>', target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>', bolt: '<path d="M13 3 5 14h6l-1 7 8-11h-6z"/>', potion: '<path d="M10 3h4M10.500 3v5L6 16.500A3 3 0 0 0 8.700 21h6.600a3 3 0 0 0 2.700-4.500L13.500 8V3M7.500 14h9"/>', bow: '<path d="M6 4c8 0 14 6 14 14M6 4l14 14M4 20l9-9M4 20h4M4 20v-4"/>' });

function fail(e) { console.error(e); $('intro').textContent = 'The 3D map could not start on this device. Please tell Claude the message below.'; $('goText').textContent = String(e?.message || e).slice(0, 90); }
// builds the place, or keeps it when it is the same one
async function stage(id, flip, seen) {
  const key = id + (flip ? '*' : ''); if (world && stageKey === key) return; const a = await assets(k => { $('goBar').style.width = k * 100 + '%'; }); files = a.cast; seen?.(); const data = mapData(mapOf(id), a.forest, flip); await new Promise(r => setTimeout(r, 0)); world?.dispose(); field = new Field(data); world = new World($('map'), field, data); if (globalThis.oathbookTest) world.quiet = true; resize(); world.build(a.pieces); fx = new Effects(world, sound); spells = new SpellFx(world, fx, sound); stageKey = key; world.view.yaw = world.view.yawTo = flip ? .45 : -.45; world.view.pitch = .26; world.view.dist = 22;
}

// ---- taps, drags and keys
function controls() {
  const c = $('map'), on = new Map(); let moved = 0, gap = 0, ang = 0, mid = 0, spin = false;
  c.addEventListener('pointerdown', e => { try { c.setPointerCapture(e.pointerId); } catch { /* the finger is already gone */ } on.set(e.pointerId, [e.clientX, e.clientY]); if (on.size === 1) { moved = 0; spin = e.button === 2 || e.button === 1 || e.shiftKey || turning; } gap = 0; });
  c.addEventListener('pointermove', e => { const a = on.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; on.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.hypot(dx, dy); if (on.size === 1) { if (moved > 8) { if (spin) { world.turn(-dx * .006); world.tilt(dy * .005); } else world.pan(dx, dy); } }
    else { moved = 99; const [p, q] = [...on.values()], g = Math.hypot(p[0] - q[0], p[1] - q[1]), a2 = Math.atan2(q[1] - p[1], q[0] - p[0]), my = (p[1] + q[1]) / 2; if (gap) { world.zoom(gap / g); let t = a2 - ang; t -= Math.round(t / 6.2832) * 6.2832; world.turn(t); world.tilt((my - mid) * .006); } gap = g; ang = a2; mid = my; } });
  const up = e => { const a = on.get(e.pointerId); on.delete(e.pointerId); gap = 0; if (a && e.type === 'pointerup' && moved <= 8 && !on.size && e.button !== 2 && e.button !== 1) tap(e.clientX, e.clientY); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  c.addEventListener('wheel', e => { e.preventDefault(); world.zoom(Math.exp(Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 120) * .0016)); }, { passive: false }); c.addEventListener('contextmenu', e => e.preventDefault());
  for (const [id, n] of [['leave', 'back'], ['view', 'frame'], ['spin', 'spin'], ['log', 'book'], ['menu', 'menu']]) $(id).replaceChildren(icon(n));
  $('spin').onclick = () => { turning = !turning; $('spin').setAttribute('aria-pressed', turning); toast(turning ? 'Drag to turn and tilt' : 'Drag to slide the map'); };
  $('view').onclick = () => { world.preset(!world.low); battle?.frameAll(); }; $('log').onclick = () => battle?.logBook(); $('menu').onclick = menu; $('leave').onclick = leave;
  addEventListener('keydown', e => { if (!running || document.querySelector('dialog[open]')) return; const k = e.key.toLowerCase(); const go = { a: [60, 0], d: [-60, 0], w: [0, 60], s: [0, -60], arrowleft: [60, 0], arrowright: [-60, 0], arrowup: [0, 60], arrowdown: [0, -60] }[k]; if (go) { const at = world.view.at.clone(); world.pan(...go); world.view.at.copy(at); } else if (k === 'q') world.turn(Math.PI / 8); else if (k === 'e') world.turn(-Math.PI / 8); else if (k === 'r') world.tilt(.12); else if (k === 'f') world.tilt(-.12); else if (k === 'v') $('view').click(); else if (k === '+' || k === '=') world.zoom(.85); else if (k === '-') world.zoom(1.18); else if (k === 'escape' && battle && !battle.busy) { battle.aim = battle.tab = null; battle.panel(); } });
}
const tap = (x, y) => { if (!body.classList.contains('loading')) battle?.tap(x, y); };
async function leave() { if (opts.demo) { stop(); return opts.onLeave?.(); } const done = battle?.done, r = done || await popup('Leave the fight?', opts.saved === false ? 'This fight is not saved.' : 'It is saved. You can go on later from the same moment.', [['Stay', 0], ['Leave', 1, 'main']]); if (r) stop(), opts.onLeave?.(battle?.done); }
export function stop() { running = false; battle?.close(); battle = null; body.classList.remove('fight', 'loading'); if (world) world.battleFig = null; }
async function menu() {
  const { app, setNight: both } = await import('./app.js'), Sw = (t, s, on, set) => { const b = el('button.card.flat.press', { role: 'switch', 'aria-checked': String(on), onclick: () => { on = !on; b.setAttribute('aria-checked', String(on)); set(on); } }, el('div.t', {}, el('b', {}, t), s ? el('small', {}, s) : null), el('i.switch')); return b; }, seg = (t, s, list, now, set) => { const box = el('div.seg'), fill = () => box.replaceChildren(...list.map(([v, n]) => el('button', { class: v === now ? 'on' : '', 'aria-pressed': String(v === now), onclick: () => { now = v; set(v); fill(); } }, n))); fill(); return el('div.card', {}, el('b', {}, t), el('small', {}, s), box); };
  await popup('Fight menu', [seg('3D dice', 'When the dice fall on the big screen.', [['mine', 'My rolls'], ['big', 'Big moments'], ['off', 'Never']], Save.pref('fightdice', 'mine'), v => Save.setPref('fightdice', v)), Sw('Sound and music', '', sound.on, v => { sound.set(v); Save.setPref('sound', v); }), Sw('Night', opts.freeTime ? 'Darkness counts: it is harder to see far away.' : 'Darker colours', app.night, v => { both(v); setNight(v); }), Sw('Ask before ending a turn', 'Only when you still have an action.', Save.pref('endask', true), v => Save.setPref('endask', v)),
    el('p', {}, el('b', {}, 'Camera. '), 'Drag to slide. Two fingers: pinch to zoom, twist to turn, slide up or down to tilt. Mouse: right button turns, wheel zooms.'), el('p', {}, el('b', {}, 'Fight. '), 'Tap a green square to walk. Tap an enemy to attack. Tap anyone to read about them.'), el('p.soft', {}, `This device: about ${Math.round(rate)} pictures per second at ${Math.round(world.w * world.scale)} x ${Math.round(world.h * world.scale)}.`)]);
}
const lightNow = () => mapOf(opts.map).light || (night ? 'dim' : 'bright');
function setNight(n) { night = n; body.classList.toggle('night', n); sound.night = n; if (world) world.setTime(n); if (battle?.engine && opts.freeTime) { battle.engine.light = lightNow(); battle.paint(); } }
function resize() { if (!world) return; const w = innerWidth, h = innerHeight, p = $('panel').getBoundingClientRect(); world.size(w, h, { bottom: body.classList.contains('loading') ? h * .12 : Math.max(0, h - p.top), top: 60 }); }

// ---- every picture
let last = 0, rate = 60, slow = 0;
function frame(now) {
  if (!running) return; requestAnimationFrame(frame); const dt = Math.min((now - last) / 1000 || .016, .1); last = now; rate += (1 / Math.max(dt, .004) - rate) * .04; const at = battle?.engine ? battle.frame() : []; world.clear(at); world.frame(dt);
  if (clock.t > 6 && !document.hidden && !globalThis.oathbookTest) { slow = rate < 33 ? slow + dt : 0; if (slow > 2.5) { slow = 0; if (world.scale > 1) { world.scale = Math.max(1, world.scale - .4); resize(); } else world.plain = true; } }   // softer picture if the device is slow
}
// o: { heroes, foes: [monster], map, flip, saved, night, freeTime, onSave(json), onEnd(over, engine), onLeave() }
export async function openBattle(o) {
  opts = o; const { app, sound: S } = await import('./app.js'); sound = S; battle?.close(); battle = null; const m = mapOf(o.map); body.classList.add('fight', 'loading'); body.classList.toggle('demo', !!o.demo); $('screens').textContent = ''; body.dataset.screen = 'fight'; $('start').classList.remove('off'); $('intro').textContent = m.name; $('goText').textContent = 'Loading…'; $('goBar').style.width = '0';
  await new Promise(r => setTimeout(r, 0)); try {
    await stage(o.map, !!o.flip, () => { $('goText').textContent = 'Building the place…'; }); if (!wired) { wired = true; controls(); addEventListener('resize', () => { if (running) resize(); }); new ResizeObserver(() => { if (running) resize(); }).observe($('panel')); document.addEventListener('webglcontextlost', e => { if (e.target === $('map')) fail('The 3D picture stopped. Please reload the page.'); }, true); }
    setNight(o.night ?? app.night); world.uGround.scorch.value.forEach(v => { v.w = 99; }); world.shake = 0; world.mood(0); battle = new Battle({ world, fx, spells, sound, files, field, map: mapData(m, (await assets()).forest, !!o.flip), pref: Save.pref }, { ...o, light: lightNow(), place: m.place }); await battle.start();
  } catch (e) { return fail(e); }
  $('start').classList.add('off'); body.classList.remove('loading'); running = true; resize(); battle.frameAll(); last = 0; requestAnimationFrame(frame); battle.run();
}
Object.assign(globalThis, { oathbook: { get battle() { return battle; }, get engine() { return battle?.engine; }, get world() { return world; }, get busy() { return battle?.busy; }, get spells() { return spells; }, get fx() { return fx; }, tap, setNight, clock, menu } });
