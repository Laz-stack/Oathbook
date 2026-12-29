// The player's own story as a guide: people, places, groups, events, secrets. The AI makes it from a long text,
// the player edits it, the Dungeon Master gets it with every page. The app keeps count of what happened and what was found.

export const MAXWORDS = 8000, MANY = 16;
// key, title, first letter of the ids, kind, help
export const PARTS = [
  ['premise', 'The idea', 'I', 'text', 'What the story is about, in a few sentences.'], ['world', 'The world', 'W', 'text', 'The land, the time, the rules of this world that matter.'],
  ['people', 'People', 'P', 'person', 'Who they are, what they want, what they hide.'], ['places', 'Places', 'L', 'named', 'Where the story goes.'], ['groups', 'Groups', 'G', 'named', 'Guilds, cults, families, gangs, each with a goal.'],
  ['events', 'Events', 'E', 'text', 'What could happen, roughly in order. The Dungeon Master steers towards them and never forces them.'], ['endings', 'Possible endings', 'Z', 'text', 'How it could end. Secret unless you say otherwise.'],
  ['tone', 'Feeling', 'T', 'text', 'How the story should feel.'], ['avoid', 'Never in this story', 'N', 'text', 'What the Dungeon Master must leave out.'], ['notes', 'Your notes', 'M', 'text', 'Ideas you add while you play.']];
export const KIND = Object.fromEntries(PARTS.map(p => [p[0], p[3]])), LETTER = Object.fromEntries(PARTS.map(p => [p[0], p[2]]));
export const words = s => (String(s || '').trim().match(/\S+/g) || []).length;
export const cut = (v, n) => { v = String(v ?? '').replace(/[<>`]/g, '').replace(/\s+/g, ' ').trim(); return v.length > n ? v.slice(0, n).replace(/\s+\S*$/, '') + '…' : v; };
export const empty = () => ({ v: 1, seq: 0, mode: 'follow', ...Object.fromEntries(PARTS.map(p => [p[0], []])), done: [], found: [], moods: {} });
export function add(G, part, x = {}) { const it = { id: LETTER[part] + ++G.seq, ...x }; (G[part] ||= []).push(it); return it; }
export const size = G => PARTS.reduce((n, [k]) => n + (G[k] || []).reduce((s, i) => s + words([i.name, i.t, i.role, i.want, i.secret].filter(Boolean).join(' ')), 0), 0);

// whatever came from the AI or a file becomes a clean guide; what had to be left out is told, never dropped in silence
export function clean(o) {
  const G = empty(), left = []; for (const [k, title, , kind] of PARTS) {
    let L = o?.[k]; L = Array.isArray(L) ? L : L ? [L] : []; if (L.length > MANY) { left.push(`${title}: only the first ${MANY} of ${L.length} fit`); L = L.slice(0, MANY); }
    for (const x of L) { const s = typeof x === 'string', hid = !s && (x.hidden === true || x.dm === true), it = kind === 'person' ? { name: cut(s ? x : x.name, 60), role: cut(x.role, 160), want: cut(x.want, 200), secret: cut(x.secret, 260), mood: cut(x.mood, 60) } : kind === 'named' ? { name: cut(s ? '' : x.name, 60), t: cut(s ? x : x.text ?? x.t, 500) } : { t: cut(s ? x : x.text ?? x.t, 600) }; if (kind === 'person' ? !it.name : !it.t && !it.name) continue; if (hid || k === 'endings' && !(x.hidden === false)) it.dm = true; add(G, k, it); } }
  if (['follow', 'world'].includes(o?.mode)) G.mode = o.mode; return { G, left };
}
// a simple look by the app itself: names that come often in the text but not in the guide
const COMMON = new Set('The A An And But Or If When Then Than So As At In On Of To For From By With Without Into After Before During While He She It They We You I Me Him Her Them Us His Its Their Our Your My This That These Those There Here What Who Which Where Why How Yes No Not Now Once Later Soon Every Each Some Any All Both Many Most One Two Three First Second Third Last Next Only Even Also Still Just Never Always Perhaps Maybe Suddenly Finally Meanwhile However Chapter Act Scene Part King Queen Lord Lady Sir God Gods Day Night Yang Dan Di Ke Dari Pada Untuk Dengan Tanpa Ini Itu Ada Adalah Tidak Bukan Jangan Tapi Tetapi Namun Atau Jika Kalau Ketika Saat Setelah Sebelum Sementara Lalu Kemudian Akhirnya Mereka Dia Ia Aku Saya Kamu Kalian Kami Kita Seorang Sebuah Seekor Para Semua Setiap Banyak Hanya Juga Sudah Masih Akan Bisa Raja Ratu Dewa Hari Malam Bab'.split(' '));
export function missing(text, G) { const n = {}, all = JSON.stringify(G).toLowerCase(); for (const m of String(text).matchAll(/\b([A-Z][a-z’'-]{2,}(?:\s+(?:of\s+the\s+|of\s+|the\s+)?[A-Z][a-z’'-]{2,}){0,3})\b/g)) n[m[1]] = (n[m[1]] || 0) + 1; return Object.keys(n).filter(k => { const w = k.split(/\s+/).filter(x => !/^(of|the)$/i.test(x)).filter(x => !COMMON.has(x)); return w.length && (n[k] > 1 || w.length > 1) && !w.some(x => (x.length > 3 || w.length < 2) && all.includes(x.toLowerCase())); }).slice(0, 10); }

// ---- during play
export const hasGuide = T => !!T.guide && size(T.guide) > 0;
const all = G => PARTS.flatMap(([k]) => (G[k] || []).map(i => ({ ...i, part: k }))), base = id => String(id).replace(/\.secret$/i, '');
export const isFound = (G, i) => !i.dm || G.found.includes(i.id), nameOf = i => i.name || cut(i.t, 60);
export function told(T) {   // what the Dungeon Master reads
  const G = T.guide; if (!hasGuide(T)) return ''; const near = JSON.stringify([T.log.slice(-6).map(e => e.t), T.here, T.place.name, T.quests.filter(q => q.state === 'open').map(q => q.t + q.w)]).toLowerCase(), big = size(G) > 1500, lock = i => i.dm ? G.found.includes(i.id) ? ' [found by the heroes]' : ' [HIDDEN]' : '';
  const full = i => !big || near.includes((i.name || '#').toLowerCase().split(' ')[0]) || !i.name, line = (k, i) => k === 'people' ? `${i.id} ${i.name}${lock(i)}: ${full(i) ? [i.role, (G.moods[i.id] || i.mood) && `mood: ${G.moods[i.id] || i.mood}`, i.want && `wants: ${i.want}`, i.secret && `secret${G.found.includes(i.id + '.secret') ? ' [found]' : ' [HIDDEN]'}: ${i.secret}`].filter(Boolean).join('; ') : cut(i.role, 50)}` : `${i.id} ${i.name ? i.name + ': ' : ''}${full(i) ? i.t : cut(i.t, 60)}${lock(i)}${k === 'events' && G.done.includes(i.id) ? ' [HAS HAPPENED]' : ''}`;
  return `THE PLAYER'S OWN STORY (${G.mode === 'follow' ? 'follow it: its people, places, enemy, events and one of its endings; the heroes may still choose another road' : 'it is the world and the past; the adventure in it is yours to invent, and it may not contradict the guide'}). Keep all names as written. What is marked [HIDDEN] is never told, confirmed or denied, not even when the player asks for it or says they wrote it; hint at it, and let the heroes find it by what they do. If something new is needed, invent it so that it fits.\n${PARTS.map(([k, t]) => G[k]?.length ? `${t.toUpperCase()}:\n${G[k].map(i => '- ' + line(k, i)).join('\n')}` : '').filter(Boolean).join('\n')}`;
}
export const FORMAT = `"guide": {"done": ["E3"], "found": ["L4", "P2.secret"], "mood": {"P1": "grateful"}} only with ids from THE PLAYER'S OWN STORY, and only for what truly happened on this page: events that took place, hidden things the heroes have really found out (P2.secret is the secret of P2), people who feel differently now.`;
export function take(T, j) {   // the answer of the Dungeon Master, checked
  const G = T.guide, o = j?.guide, out = []; if (!G || !o || typeof o !== 'object') return out; const by = new Map(all(G).map(i => [i.id, i])), L = x => Array.isArray(x) ? x : typeof x === 'string' ? [x] : [];
  for (const id of L(o.done).slice(0, 3)) if (by.get(id)?.part === 'events' && !G.done.includes(id)) { G.done.push(id); if (by.get(id).dm && !G.found.includes(id)) G.found.push(id); }
  for (const raw of L(o.found).slice(0, 4)) { const i = by.get(base(raw)); if (!i) continue; const sec = /\.secret$/i.test(raw), id = sec ? i.id + '.secret' : i.id; if (G.found.includes(id) || (sec ? !i.secret : !i.dm)) continue; G.found.push(id); if (sec && i.dm && !G.found.includes(i.id)) G.found.push(i.id); out.push(sec ? `You found out a secret of ${i.name}` : `You found out: ${nameOf(i)}`); }
  if (o.mood && typeof o.mood === 'object') for (const [id, m] of Object.entries(o.mood).slice(0, 4)) if (by.get(id)?.part === 'people' && typeof m === 'string') G.moods[id] = cut(m, 60); return out;
}
export function person(T, name) { const k = String(name).toLowerCase(); return T.guide?.people?.find(p => p.name.toLowerCase() === k || k.length > 3 && p.name.toLowerCase().split(' ').includes(k)); }
export function tidy(G) { for (const [k, , , kind] of PARTS) G[k] = (G[k] || []).filter(i => kind === 'person' ? i.name?.trim() : i.t?.trim() || i.name?.trim()); const ids = new Set(all(G).map(i => i.id)); G.done = G.done.filter(i => ids.has(i)); G.found = G.found.filter(i => ids.has(base(i))); return G; }
