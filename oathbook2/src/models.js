// The model gallery: every figure, place and object by type. A tap shows one figure large, with all its movements, and from there in a battle.
import { el, icon, show, bar } from './ui.js';
import * as H from './hero.js';
import { seeded } from './rng.js';
import { MONSTERS } from './data/monsters.js';
import { SPECIES } from './data/core.js';
import { CLASSES } from './data/classes.js';
import { MAPS, PLACES } from './maps.js';
import { BIG } from './art/big_list.js';
import { SAMPLES } from './art/samples/list.js';
import { PEOPLE, fake, folkLook } from './art/people.js';
import { drawBeast, rigOf, movesOf } from './art/octo_beast.js';
import './art/octo_strange.js';
import { heroPic } from './art/octo_hero.js';
import { richLook, heroRich } from './rich/sheets.js';
import { MOVES } from './rich/figure.js';
import { SHOTS } from './art/shots/list.js';
import { TYPES, KIN, NEW, monstersOf, objects } from './model_types.js';

const state = { find: '', y: {} }, canvas = (w, h, cls = 'canvas') => el(cls, { width: w, height: h }), low = s => s.toLowerCase(), pages = {};
const thing = k => ({ oak1: 'Oak', oak2: 'Oak, wide', pine1: 'Pine', pine2: 'Pine, wide', rock1: 'Rock', rock2: 'Rock, flat', rock3: 'Rock, tall', dead: 'Dead tree', hay: 'Hay', bigshroom: 'Giant mushroom', bigflower: 'Giant flower', fairyhouse: 'Fairy house', hotrock: 'Hot rock', iceshard: 'Ice', roundtable: 'Round table', skystone: 'Sky stone', web: 'Spider web', stall: 'Market stall', jug: 'Clay jug', armor: 'Armor stand', dummy: 'Training dummy', ropes: 'Rope' })[k] || k[0].toUpperCase() + k.slice(1);
const hero = (cls, species, i) => { const h = H.quickHero({ cls, species, level: 5, rnd: seeded(20 + i) }); h.name = cls; return h; };
const TOWN = [['Villager', 'Human man'], ['Farmer', 'Human woman'], ['Grandfather', 'old man'], ['Grandmother', 'old woman'], ['Dwarf smith', 'Dwarf man'], ['Elf healer', 'Elf woman'], ['Halfling cook', 'Halfling woman'], ['Gnome tinker', 'Gnome man'], ['Orc hunter', 'Orc man'], ['Tiefling singer', 'Tiefling woman'], ['Lord', 'Human man', 'Noble'], ['Lady', 'Human woman', 'Noble']];
// everything of one type: { name, sub, group, sample, h | m | folk | map | kind }
function items(id) {
  if (pages[id]) return pages[id]; const S = Object.keys(SPECIES); let L;
  if (id === 'heroes') L = [{ name: 'Bram', sub: 'Human Fighter', sample: 'bram', h: { ...hero('Fighter', 'Human', 40), name: 'Bram' } }, ...Object.keys(CLASSES).map((c, i) => ({ name: c, sub: S[i % S.length], group: 'The 12 classes', h: hero(c, S[i % S.length], i) })), ...S.map((s, i) => ({ name: s, sub: 'Fighter', group: 'The 10 species', h: { ...hero('Fighter', s, 60), name: s } }))];
  else if (id === 'places') { const kinds = objects(MAPS); L = [...MAPS.map(m => ({ name: m.name, sub: PLACES[m.place], group: `Places (${MAPS.length})`, map: m.id, shot: m.id })), ...kinds.map(([k, m, t]) => ({ name: thing(k), sub: m.name, group: `Objects (${kinds.length})`, map: m.id, at: [t[1], t[2]], shot: 'o_' + k }))]; }
  else { L = monstersOf(id).map(n => ({ name: n, sub: `${MONSTERS[n].size} ${MONSTERS[n].type}`, m: MONSTERS[n], sample: NEW[n], group: id === 'big' ? KIN[MONSTERS[n].type] : id === 'people' ? 'Enemies' : '' })); if (id === 'big') L.sort((a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name)); if (id === 'people') L.push(...TOWN.map(([name, folk, look = 'Commoner']) => ({ name, sub: 'Townsperson', group: 'Townspeople', folk: folkLook(look, folk, name) }))); }
  L.forEach(x => { x.type = id; }); return pages[id] = L;
}
const count = t => t.id === 'spells' ? '' : items(t.id).length;

// ---- small pictures. They are drawn a few at a time, so the page can be scrolled at once
const W = 168, HIGH = 140, sheets = {}, image = f => sheets[f] ??= new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(Error('no picture: ' + f)); im.src = f; });
function fit(c, src, soft) {   // cuts the empty edge away and puts it as large as whole pixels allow
  const g0 = src.getContext('2d'), d = g0.getImageData(0, 0, src.width, src.height).data; let a = src.width, b = src.height, x1 = 0, y1 = 0; for (let y = 0; y < src.height; y++) for (let x = 0; x < src.width; x++) if (d[(y * src.width + x) * 4 + 3] > 40) { a = Math.min(a, x); b = Math.min(b, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const w = x1 - a + 1, h = y1 - b + 1, s = Math.min((W - 8) / w, (HIGH - 8) / h), k = s >= 1 && !soft ? Math.min(2, Math.floor(s)) : Math.min(1, s), g = c.getContext('2d'); if (w < 1) return; g.imageSmoothingEnabled = k < 1; g.imageSmoothingQuality = 'high'; g.drawImage(src, a, b, w, h, Math.round((W - w * k) / 2), Math.round(HIGH - 4 - h * k), Math.round(w * k), Math.round(h * k));
}
async function draw(c, x) {
  if (x.shot) { const i = SHOTS.indexOf(x.shot); if (i < 0) return; const im = await image('src/art/shots/shots.webp'); c.width = 252; c.height = 210; c.classList.remove('pixel'); c.getContext('2d').drawImage(im, i % 10 * 252, Math.floor(i / 10) * 210, 252, 210, 0, 0, 252, 210); return; }
  if (x.sample) { const im = await image(`src/art/samples/${x.sample}.webp`), z = SAMPLES[x.sample][0], t = canvas(z, z); t.getContext('2d').drawImage(im, 0, 0, z, z, 0, 0, z, z); return fit(c, t); }
  if (x.h || x.folk) return fit(c, heroPic(x.h || x.folk, 'idle+0', { k: 1, w: 150, h: 150, y: 140 }));
  if (BIG[x.name]) { const im = await image('big/small.webp'), i = Object.keys(BIG).indexOf(x.name), t = canvas(160, 132); t.getContext('2d').drawImage(im, i % 15 * 160, Math.floor(i / 15) * 132, 160, 132, 0, 0, 160, 132); return fit(c, t, true); }
  if (PEOPLE[x.name]) return fit(c, heroPic(fake(x.name), 'idle+0', { k: 1, w: 150, h: 150, y: 140 }));
  const p = drawBeast(x.name, movesOf(rigOf(x.name))[0], 200, 10).pic, t = canvas(p.w, p.h); t.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(p.d.buffer), p.w, p.h), 0, 0); return fit(c, t);
}
function grid(L, tap) {   // cards with a picture; returns the node, and stops drawing when it leaves the page
  const box = el('div.models'), jobs = []; let group = null; for (const x of L) { if (x.group && x.group !== group) box.append(el('h2', {}, group = x.group)); const c = canvas(W, HIGH, 'canvas.pixel'); jobs.push([c, x]); box.append(el('button.model', { onclick: () => tap(x) }, c, el('b', {}, x.name), el('small', {}, x.sub), x.sample ? el('em', {}, 'New look') : null)); }
  (async () => { await new Promise(r => setTimeout(r)); let t = performance.now(); for (const [c, x] of jobs) { if (!c.isConnected) return; try { await draw(c, x); } catch (e) { console.error('picture of ' + x.name + ': ' + e.message); } if (performance.now() - t > 14) { await new Promise(r => setTimeout(r)); t = performance.now(); } } box.dataset.done = 1; })(); return box;
}

// ---- first page: the types
export function modelsScreen({ home }) {
  const again = () => modelsScreen({ home }), body = el('div'), found = q => TYPES.filter(t => t.id !== 'spells').flatMap(t => items(t.id)).filter(x => low(x.name + ' ' + x.sub).includes(q));
  const fill = () => { const q = state.find; if (q) { const L = found(q), S = L.slice(0, 60).map(x => ({ ...x, group: '' })); body.replaceChildren(el('p.note', {}, L.length ? `${L.length} found${L.length > 60 ? '. The first 60 are shown' : ''}` : 'Nothing with that name.'), grid(S, x => open(S, S.indexOf(x), again))); return; }
    body.replaceChildren(el('div.list.types', {}, el('button.card.typecard', { onclick: async () => (await import('./samples.js')).samplesScreen({ home: again }) }, icon('sword'), el('div.t', {}, el('b', {}, 'New figures in a battle'), el('small', {}, 'The three groups that wait for your yes')), icon('next')),
      el('button.card.typecard', { onclick: async () => (await import('./newspells.js')).newSpellsScreen({ home: again }) }, icon('spark'), el('div.t', {}, el('b', {}, 'New spell effects'), el('small', {}, 'One spell for every type of magic')), icon('next')),
      ...TYPES.map(t => el('button.card.typecard', { onclick: async () => t.id === 'spells' ? (await import('./gallery.js')).galleryScreen({ home: again }) : typeScreen(t, { back: again }) }, icon({ heroes: 'people', people: 'people', places: 'map', spells: 'spark' }[t.id] || 'shield'), el('div.t', {}, el('b', {}, t.name), el('small', {}, t.about)), el('i.n', {}, String(count(t))), icon('next'))))); };
  const page = el('section.page.models-page', {}, bar('Model gallery', home), el('div.scroll', {}, el('input', { type: 'text', placeholder: 'Find a model', 'aria-label': 'Find a model', value: state.find, oninput: e => { state.find = low(e.target.value.trim()); fill(); } }), body)); fill(); show('models', page); return page;
}
function typeScreen(t, { back }) {
  const L = items(t.id), again = () => typeScreen(t, { back }), scroll = el('div.scroll', {}, grid(L, x => { state.y[t.id] = scroll.scrollTop; open(L, L.indexOf(x), again); })), page = el('section.page.models-page', {}, bar(`${t.name} (${L.length})`, back), scroll); show('models', page); scroll.scrollTop = state.y[t.id] || 0; return page;
}
const open = (L, i, back) => L[i].map ? battle(L[i], back) : viewer(L, i, back);

// ---- one figure, large
const ACTS = [['idle', 'Stand'], ['walk', 'Walk'], ['run', 'Run'], ['strike', 'Attack'], ['throw', 'Magic'], ['hurt', 'Hurt'], ['block', 'Defend'], ['fall', 'Fall']];
const lookOf = (x, fresh) => x.folk ? heroRich(x.folk) : richLook(x.h ? { kind: 'hero', h: { ...x.h, sample: fresh ? x.sample : '' } } : { kind: 'foe', m: { ...x.m, sample: fresh ? x.sample : '' } });
function viewer(L, i, back) {
  const first = L[i]; L = L.filter(q => !q.map); i = L.indexOf(first); let x, fresh = true, look = null, act = 'idle', t0 = 0, live = true, id = 0;
  const c = canvas(300, 300, 'canvas.pixel'), wait = el('p.wait', {}, 'Drawing…'), acts = el('div.chips'), info = el('div.about'), title = el('h1'), head = bar('', back); head.querySelector('h1').replaceWith(title);
  const go = a => { act = a; t0 = 0; acts.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.act === a); b.setAttribute('aria-pressed', String(b.dataset.act === a)); }); };
  const load = async () => { const n = ++id; look = null; wait.hidden = false; go('idle'); title.textContent = x.name; info.replaceChildren(el('small', {}, x.sub), ...(x.sample ? [el('div.seg', {}, ...[[true, 'New look'], [false, 'Old look']].map(([v, s]) => el('button', { class: v === fresh ? 'on' : '', 'aria-pressed': String(v === fresh), onclick: () => { fresh = v; load(); } }, s)))] : [])); fightB.hidden = !!x.folk;
    try { const r = await lookOf(x, fresh); if (n === id) { look = r; wait.hidden = true; } } catch (e) { if (n === id) wait.textContent = 'This picture did not come.'; console.error(e); } };
  const step = d => { i = (i + d + L.length) % L.length; x = L[i]; fresh = true; load(); }, fightB = el('button.big.main', { onclick: () => battle({ ...x, sample: fresh ? x.sample : '' }, () => viewer(L, i, back)) }, icon('sword'), 'See it in a battle');
  acts.append(...ACTS.map(([a, s]) => el('button.chip', { 'data-act': a, onclick: () => go(a) }, s)));
  const page = el('section.page.models-page.viewer', {}, head, el('div.booth', {}, c, wait), el('div.info', {}, info, acts), el('footer.foot', {}, el('button.big.arrow', { 'aria-label': 'Model before', onclick: () => step(-1) }, icon('back')), fightB, el('button.big.arrow', { 'aria-label': 'Next model', onclick: () => step(1) }, icon('next')))); page.leave = () => { live = false; };
  let last = 0; const paint = now => { if (!live) return; requestAnimationFrame(paint); const dt = Math.min(.1, (now - last) / 1000 || 0); last = now; t0 += dt; const r = devicePixelRatio || 1, w = Math.round(c.clientWidth * r), h = Math.round(c.clientHeight * r); if (!w || !h) return; if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const g = c.getContext('2d'); g.clearRect(0, 0, w, h); if (!look) return;
    const s = look.sheet, C = s.cell, m = MOVES[act], all = m.p.reduce((a, q) => a + q[1], 0); if (!m.loop && t0 > all + (act === 'fall' ? 1.4 : .5)) return go('idle'); let t = m.loop ? t0 % all : Math.min(t0, all - .001), pic = 0; for (const [q, d] of m.p) { pic = q; if (t < d) break; t -= d; } const n = s.at ? s.at[pic] ?? 0 : pic, k = Math.max(1, Math.floor(Math.min(w / (C * .82), h / (C * .92)))), y = Math.round(h * .5 + C * k * .46), x4 = Math.round(w / 2);
    g.fillStyle = '#0004'; g.beginPath(); g.ellipse(x4, y, C * k * .24, C * k * .045, 0, 0, 7); g.fill(); g.imageSmoothingEnabled = false; g.drawImage(s.canvas, n % s.cols * C, Math.floor(n / s.cols) * C, C, C, x4 - C * k / 2, y - (C - s.feet) * k, C * k, C * k); page.dataset.pic = n; };
  x = L[i]; show('models', page); load(); requestAnimationFrame(paint); return page;
}
// ---- in a battle: the figure against Bram (a hero against a bandit), or a place with both of them
async function battle(x, back) {
  const { battle } = await import('./samples.js'), level = Math.min(20, Math.max(3, Math.round(x.m?.cr || 3))), bram = ['bram', 'Bram', { cls: 'Fighter', species: 'Human', level }], bandit = ['bandit', 'Bandit'], [a, b] = x.at || [], m = x.map && MAPS.find(q => q.id === x.map), W = m?.plan?.[0].length || 16, D = m?.plan?.length || 14, inside = (v, n) => Math.min(n - 2, Math.max(1, Math.floor(v)));
  return battle({ name: x.name, title: x.name, heroes: [x.h ? [x.sample || '', x.h.name, { cls: x.h.cls, species: x.h.species, level: 5 }, x.h] : bram], foes: [x.m ? [x.sample || '', x.name] : bandit], map: x.map || 'forest', spots: x.map ? x.at ? [[inside(a - 2, W), inside(b + 2, D)], [inside(a + 2, W), inside(b + 1, D)]] : null : [[4, 9], [8, 7]] }, { back });
}
