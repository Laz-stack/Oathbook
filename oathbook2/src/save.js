// Saving. On claude.ai everything goes to the person's own private storage; a copy also stays in this browser.
// One document per hero and per story: {k: kind, t: time saved, d: the data as text}.
const LOCAL = 'oathbook2:', mem = new Map(); let col = null, ready = null, busy = new Map(), problem = null; const hear = new Set();
const local = { get(id) { try { return JSON.parse(localStorage.getItem(LOCAL + id)); } catch { return null; } }, set(id, v) { try { v ? localStorage.setItem(LOCAL + id, JSON.stringify(v)) : localStorage.removeItem(LOCAL + id); return true; } catch { return false; } }, all() { const o = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(LOCAL)) { const v = local.get(k.slice(LOCAL.length)); if (v) o[k.slice(LOCAL.length)] = v; } } } catch { /* no storage in this browser */ } return o; } };
const late = (p, s) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(Error('time')), s * 1000))]);
export const onSave = fn => { hear.add(fn); return () => hear.delete(fn); }; const tell = () => hear.forEach(f => f(state())); export const state = () => problem ? 'problem' : busy.size ? 'saving' : 'saved'; export const where = () => col ? 'cloud' : 'browser';
export function start() {   // reads everything; the newest copy of each item wins
  return ready ||= (async () => {
    for (const [id, v] of Object.entries(local.all())) mem.set(id, v);
    try { const [db, user] = await late(Promise.all([globalThis.claude?.use('db') ?? null, globalThis.claude?.use('user') ?? null]), 14); if (db && user) { const me = await late(user.id(), 8); if (me) { const c = db.collection('data/users/' + me), snap = await late(c.get(), 12); col = c; const seen = new Set(); for (const d of snap.docs) { const v = d.data(); if (!v?.d) continue; seen.add(d.id); const m = mem.get(d.id); if (!m || v.t >= m.t) { const x = { k: v.k, t: v.t, d: v.d, up: 1 }; mem.set(d.id, x); local.set(d.id, x); } else push(d.id); }
      if (!snap.metadata?.fromCache) for (const id of [...mem.keys()]) if (!seen.has(id)) { if (mem.get(id).up) { mem.delete(id); local.set(id, null); } else push(id); } } } } catch (e) { console.info('No private storage here, using this browser.', e?.message || e?.code || ''); }
    tell(); return mem;
  })();
}
async function push(id) {   // one write at a time per item; a newer version waits its turn
  if (!col) return; if (busy.has(id)) { busy.set(id, 'again'); return; } busy.set(id, 1); tell();
  for (let tries = 0; ;) { const v = mem.get(id); busy.set(id, 1); try { if (v) { await col.doc(id).set({ k: v.k, t: v.t, d: v.d }); const m = mem.get(id); if (m && m.t === v.t) { m.up = 1; local.set(id, m); } } else await col.doc(id).delete(); problem = null; if (busy.get(id) !== 'again') break; } catch (e) { problem = e?.code || 'error'; if (++tries > 3) { console.warn('Saving failed', problem); break; } await new Promise(r => setTimeout(r, 1500 * tries)); } }
  busy.delete(id); tell();
}
export function put(kind, data) { const id = `${kind}-${data.id}`, v = { k: kind, t: Math.max(Date.now(), (mem.get(id)?.t || 0) + 1), d: JSON.stringify(data) }; mem.set(id, v); const ok = local.set(id, v); push(id); if (!ok && !col) { problem = 'full'; tell(); } return data; }
export function drop(kind, id) { const k = `${kind}-${id}`; mem.delete(k); local.set(k, null); push(k); }
export const get = (kind, id) => { const v = mem.get(`${kind}-${id}`); return v ? JSON.parse(v.d) : null; };
export const all = kind => [...mem.values()].filter(v => v.k === kind).sort((a, b) => b.t - a.t).map(v => ({ ...JSON.parse(v.d), savedAt: v.t }));
// small settings
export const pref = (k, d) => { const s = get('set', 'main') || {}; return k in s ? s[k] : d; }, setPref = (k, v) => put('set', { ...(get('set', 'main') || {}), id: 'main', [k]: v });
export const backup = () => JSON.stringify({ app: 'oathbook2', v: 1, made: new Date().toISOString(), items: [...mem.entries()].filter(([, v]) => v.k !== 'set').map(([id, v]) => ({ id, k: v.k, t: v.t, d: v.d })) });
// one hero or one story in a file
export const one = (kind, id, d) => { d = get(kind, id) || d; return JSON.stringify({ app: 'oathbook2', v: 1, one: kind, made: new Date().toISOString(), items: [{ id: `${kind}-${d.id}`, k: kind, t: Date.now(), d: JSON.stringify(d) }] }); };
// reads a file. Only heroes and stories that this game can really open come through; `sheet` works out a hero and fails on a broken one
export function read(text, sheet) {
  let b; try { b = JSON.parse(text); } catch { throw Error('This file could not be read'); } if (b?.app !== 'oathbook2' || !Array.isArray(b.items)) throw Error('This is not an Oathbook 2 file.');
  const hero = h => { const s = sheet(h); return typeof h.name === 'string' && Array.isArray(h.items) && s.max > 0 && s.ac > 0; }, list = [];
  for (const i of b.items) { if (typeof i?.id !== 'string' || !/^(hero|story)-[\w-]{3,60}$/.test(i.id) || typeof i.d !== 'string') continue; try { const d = JSON.parse(i.d), k = i.id.split('-')[0]; if (d.id !== i.id.slice(k.length + 1)) continue; if (k === 'hero' ? hero(d) : typeof d.name === 'string' && [d.log, d.lines, d.people, d.quests, d.places].every(Array.isArray) && d.place && Array.isArray(d.heroes) && d.heroes.every(hero)) list.push({ k, d }); } catch { /* broken: left out */ } }
  return { list, single: !!b.one };
}
