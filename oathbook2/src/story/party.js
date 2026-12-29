// The group: how they met, how they feel about each other, the shared pouch and orders. No screen, no AI.
import { cut } from './guide.js';
export const LEVELS = ['Strangers', 'Wary', 'Friendly', 'Trusted', 'Bonded'], FEEL = ['They hardly know each other', 'They keep an eye on each other', 'They like each other', 'They rely on each other', 'They would die for each other'];
const key = (a, b) => [a, b].sort().join('|'), start = i => i * 20 + 10; export const levelOf = v => Math.max(0, Math.min(4, Math.floor(v / 20)));
export const pairs = L => L.flatMap((a, i) => L.slice(i + 1).map(b => [a, b]));
export const pairKey = (a, b) => key(a.id, b.id);
export function bond(T, a, b) { const x = T.bonds?.[key(a.id, b.id)]; return x ? { ...x, l: levelOf(x.v) } : { v: 50, l: 2, why: '' }; }
export function setBond(T, a, b, level, why = '') { (T.bonds ||= {})[key(a.id, b.id)] = { v: start(level), why: cut(why, 140) }; }
export function shift(T, a, b, by, why) {   // a small step; says so when the name of the friendship changes
  if (!a || !b || a === b) return null; const k = key(a.id, b.id), x = (T.bonds ||= {})[k] ||= { v: 50, why: '' }, was = levelOf(x.v); x.v = Math.max(0, Math.min(99, x.v + by)); if (why) x.why = cut(why, 140); const now = levelOf(x.v); return { a, b, by, l: now, up: now > was, down: now < was };
}
const level = s => { const i = LEVELS.findIndex(l => l.toLowerCase() === String(s || '').trim().toLowerCase()); return i < 0 ? null : i; };
export function takeStart(T, find, j) {   // the first page may tell how they met, when the player left it open
  if (T.met || T.heroes.length < 2 || !j) return; if (typeof j.met === 'string') T.met = cut(j.met, 900); for (const x of (Array.isArray(j.bonds) ? j.bonds : []).slice(0, 15)) { const a = find(x?.a), b = find(x?.b), l = level(x?.level); if (a && b && a !== b && l != null && !T.bonds?.[key(a.id, b.id)]) setBond(T, a, b, Math.max(1, Math.min(3, l)), x.why); }
}
export function take(T, find, j) {   // changes during play: one step for a pair, and not again for four pages
  const out = []; for (const x of (Array.isArray(j?.bond) ? j.bond : j?.bond ? [j.bond] : []).slice(0, 3)) { const a = find(x?.a), b = find(x?.b), by = Math.sign(+x?.by || 0); if (!a || !b || a === b || a.dead || b.dead || !by) continue; const k = key(a.id, b.id), o = T.bonds?.[k]; if (o?.at != null && T.turns - o.at < 4) continue; const r = shift(T, a, b, by * 8, x.why); T.bonds[k].at = T.turns; out.push(r); } return out;
}
export const word = r => r.up || r.down ? `${r.a.name} and ${r.b.name}: now ${LEVELS[r.l].toLowerCase()}` : `${r.a.name} and ${r.b.name} ${r.by > 0 ? 'grow closer' : 'drift apart'}`;
export function told(T) {   // for the Dungeon Master
  const L = T.heroes.filter(h => !h.dead); if (T.heroes.length < 2) return ''; return `${T.met ? `HOW THE GROUP MET: ${T.met}\n` : ''}${L.length > 1 ? `HOW THEY FEEL (show it in small gestures and words; it changes no numbers): ${pairs(L).map(([a, b]) => { const x = bond(T, a, b); return `${a.name} and ${b.name}: ${LEVELS[x.l]}${x.why ? ` (${x.why})` : ''}`; }).join('; ')}.` : ''}${T.pouch?.length ? `\nSHARED POUCH: ${T.pouch.map(i => i.n + (i.q > 1 ? ` x${i.q}` : '')).join(', ')}.` : ''}`;
}
export const FORMAT = `"bond": [{"a": "Mira", "b": "Bram", "by": 1 or -1, "why": "he lied to her"}] only when something on this page truly brought two of the heroes closer or apart.`;
export const FIRST = ` Also give "met": how the group came together, 40 to 80 words, and "bonds": [{"a": name, "b": name, "level": "Wary" | "Friendly" | "Trusted", "why": "a few words"}] for every pair.`;
// "Mira, look at the door" is an order to Mira
export function order(T, text) { const m = /^\s*([^,:!\n]{2,40})\s*[,:]\s*(\S[\s\S]*)$/.exec(text); if (!m) return null; const k = m[1].toLowerCase().trim(), h = T.heroes.find(h => !h.dead && (h.name.toLowerCase() === k || h.name.toLowerCase().split(' ')[0] === k)); return h ? { h, t: m[2].trim() } : null; }
// name of the button, the words in English, its picture, the words in Indonesian: said about oneself, and to a teammate
export const QUICK = [['Look around', 'look around carefully', 'eye', 'melihat sekeliling dengan teliti', 'lihat sekeliling dengan teliti'], ['Listen', 'listen for anything unusual', 'on', 'mendengarkan apakah ada yang janggal', 'dengarkan apakah ada yang janggal'], ['Search', 'search this place', 'dice', 'menggeledah tempat ini', 'geledah tempat ini'], ['Go ahead quietly', 'go ahead quietly and see what is there', 'foot', 'maju diam-diam dan melihat ada apa di sana', 'maju diam-diam dan lihat ada apa di sana'], ['Talk to them', 'talk to them and stay friendly', 'people', 'berbicara ramah dengan mereka', 'bicaralah ramah dengan mereka'], ['Keep watch', 'keep watch while the others are busy', 'shield', 'berjaga selagi yang lain sibuk', 'berjagalah selagi yang lain sibuk']];
export const TOGETHER = [['Stealth', 'We all sneak on together, as quietly as we can.', 'Kami semua mengendap maju bersama, sepelan mungkin.'], ['Perception', 'We all keep our eyes and ears open.', 'Kami semua waspada dan memasang telinga.'], ['Investigation', 'We search everything together.', 'Kami menggeledah semuanya bersama.'], ['Athletics', 'We use our strength together.', 'Kami mengerahkan tenaga bersama.'], ['Survival', 'We look for the way together.', 'Kami mencari jalan bersama.'], ['Persuasion', 'We all talk to them.', 'Kami semua berbicara dengan mereka.']];
