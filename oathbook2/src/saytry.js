// The fight screen, part two: say or try anything, orders to teammates, rounds told by the Dungeon Master.
// Fits onto a Battle (battle.js). B.mind is story/mind.js, or nothing when no Dungeon Master can be asked.
import { el, icon, addIcons, popup, toast } from './ui.js';
import { SKILLS } from './data/core.js';

addIcons({ talk: '<path d="M4 6.500A2.500 2.500 0 0 1 6.500 4h11A2.500 2.500 0 0 1 20 6.500v6a2.500 2.500 0 0 1-2.500 2.500H12l-4.500 4v-4h-1A2.500 2.500 0 0 1 4 12.500zM8 8.500h8M8 11.500h5"/>' });
const PLAIN = [['calm', 'Make peace', 'heart'], ['scare', 'Frighten them', 'flag'], ['run', 'Everybody run!', 'foot']], sg = n => (n < 0 ? '−' : '+') + Math.abs(n);
const wait = (ms, sig) => new Promise((_, no) => { const t = setTimeout(() => no(new Error('late')), ms); sig?.addEventListener('abort', () => { clearTimeout(t); no(new Error('stopped')); }); });

export function sayButton(b, n) { return el('button.act.t-say', { onclick: () => sayOrTry(b) }, icon('talk'), el('span', {}, 'Say, try'), el('small', {}, String(n || ''))); }
export async function sayOrTry(b, text = '') {
  const E = b.engine, c = b.me; if (!c || b.busy) return; const can = b.B.mind && await b.B.mind.able(), box = el('textarea', { rows: 3, maxlength: 500, 'aria-label': 'What do you say or try?', placeholder: 'I kick the table over so they stumble …' }); box.value = text; if (!b.open || b.me !== c) return;
  const r = await popup(`${c.name}: say or try`, end => [can ? el('p', {}, 'Write anything. The Dungeon Master chooses what to roll; the app rolls it. Talking is free, a trick costs your action.') : el('p', {}, 'Typed deeds need the Dungeon Master, who only answers inside a story. These always work:'), can ? box : null, can ? el('button.big.main', { onclick: () => box.value.trim() ? end({ t: box.value.trim() }) : box.focus() }, icon('send'), 'Do it') : null, E.enemies().length ? el('div.chips', {}, PLAIN.map(([k, w, i]) => el('button.chip', { disabled: !c.action, onclick: () => end({ k }) }, icon(i), w))) : null, c.action ? null : el('p.soft', {}, 'Your action is used up. You can still talk.')].filter(Boolean), [['Back', null]]);
  if (!r || b.me !== c || b.busy) return; let d; if (r.k) d = E.plain(c, r.k); else {
    if (order(b, r.t)) return; b.busy = true; b.panel(); b.news('The Dungeon Master thinks …', { hold: 40 }); const stop = b.asking = new AbortController(); try { d = await Promise.race([b.B.mind.judge(E, b.B, c, r.t, stop.signal), wait(45000, stop.signal)]); } catch (e) { void e; } b.asking = null; b.busy = false; if (!b.open) return; b.news('', { hold: 0 }); b.panel(); if (!d) { toast('The Dungeon Master did not answer. Nothing is used up.'); return sayOrTry(b, r.t); } }
  if (!d) return toast('Nobody here would listen'); d = E.weigh(c, d); if (!E.canTry(c, d)) { toast(d.cost === 'bonus' ? 'Your bonus action is used up' : 'Your action is used up'); return; }
  if (d.roll) { const m = E.skill(c, d.roll.skill), ends = d.yes.do.some(x => x.k === 'escape'), ok = b.fast || await popup(ends ? 'Everybody runs' : `${c.name} tries it`, [d.say ? el('p', {}, d.say) : null, el('p', {}, el('b', {}, `${SKILLS[d.roll.skill] ? d.roll.skill : 'Check'} ${ends ? '' : sg(m)}`), ` against ${d.roll.dc}. ${ends ? 'It works when at least half of you succeed. ' : d.roll.adv > 0 ? 'A good idea: advantage. ' : d.roll.adv < 0 ? 'A bad moment: disadvantage. ' : ''}${d.cost === 'free' ? '' : `It uses your ${d.cost === 'bonus' ? 'bonus action' : 'action'}.`}`)].filter(Boolean), [['Rather not', false], ['Roll', true, 'main']]); if (!ok || b.me !== c) return; }
  await b.act(() => E.deed(c, d));
}
// "Mira, heal Bram" — an order to a teammate the app plays. Costs nothing
export function order(b, text) {
  const m = /^\s*([^,:!\n]{2,40})\s*[,:!]\s*(\S[\s\S]*)$/.exec(text); if (!m) return false; const E = b.engine, k = m[1].toLowerCase().trim(), c = E.heroes.find(c => c.ai && !c.dead && c.side === 'party' && (c.name.toLowerCase() === k || c.name.toLowerCase().split(' ')[0] === k)); if (!c) return false; const t = m[2].toLowerCase(), foe = E.enemies().find(f => t.includes(f.name.toLowerCase())) || E.enemies().find(f => t.includes((f.m?.name || '').toLowerCase())); c.wish = m[2].slice(0, 200); c.focus = foe ? { t: foe.id } : /heal|help|save |cure|aid/.test(t) ? { way: 'care' } : /back|away|distance|careful|safe|cover/.test(t) ? { way: 'back' } : /spare|keep your|no spells|save your/.test(t) ? { way: 'spare' } : {}; b.pop(b.fig(c), 'Understood!', 'small ok'); b.news(`${c.name} nods`, { note: E.choices(c).find(o => o.o.t === c.focus.t && o.o.way === c.focus.way)?.w || 'and does their best', hold: 3 }); E.say(`${c.name} gets an order: ${m[2].slice(0, 120)}`); return true;
}
// in the popup about a teammate: how should they fight?
export function orders(b, c) {
  const E = b.engine; if (!c.ai || c.kind !== 'hero' || c.side !== 'party' || !E.up(c) || b.done) return null; const box = el('div.list'), draw = () => box.replaceChildren(...E.choices(c).map(o => { const on = (c.focus?.t || '') === (o.o.t || '') && (c.focus?.way || '') === (o.o.way || ''); return el('button.card.press', { class: on ? 'on' : '', 'aria-pressed': String(on), onclick: () => { c.focus = { ...o.o }; c.wish = o.w; draw(); toast(`${c.name} will ${o.w.replace(/ \(.*\)$/, '')}`); } }, el('div.t', {}, el('b', {}, o.w[0].toUpperCase() + o.w.slice(1)))); })); draw(); return el('div', {}, el('h3', {}, `Tell ${c.name} how to fight`), box);
}
// a teammate thinks for itself; after nine seconds the rules decide
export async function consider(b, c) {
  const M = b.B.mind; if (!M || c.kind !== 'hero' || c.side !== 'party' || !b.pref('matesai', false) || b.engine.off(c) || c.hp <= 0 || b.fast && !b.B.testMind) return; const L = b.engine.choices(c); if (L.length < 2 || !await M.able()) return; const stop = b.asking = new AbortController(); try { b.pop(b.fig(c), '…'); const o = await Promise.race([M.pick(b.engine, b.B, c, L, stop.signal), wait(9000, stop.signal)]); if (o) { c.focus = { ...o.o }; if (o.line && b.open) { b.news(`${c.name}: “${o.line}”`, { hold: 3.4 }); b.engine.say(`${c.name}: “${o.line}”`, 'tale'); } } } catch (e) { void e; } stop.abort(); if (b.asking === stop) b.asking = null; c.wish = undefined;
}
// the last round in a few lines. The fight does not wait for it
export function tellRound(b, n) {
  const M = b.B.mind, E = b.engine; if (!M || n < 1 || !b.pref('roundtale', true) || !b.B.story) return; const lines = E.log.filter(l => l.r === n && l.cls !== 'tale').map(l => l.w); if (lines.length < 2) return; b.telling?.abort(); const stop = b.telling = new AbortController(); M.able().then(ok => ok && Promise.race([M.tellRound(E, b.B, n, lines, stop.signal), wait(20000, stop.signal)])).then(t => { if (!t || !b.open || b.done || stop.signal.aborted) return; const at = E.log.findLastIndex(l => l.r === n); E.log.splice(at + 1, 0, { r: n, w: t, cls: 'tale' }); b.news('', { note: t, hold: 3 + t.length / 18, tale: true }); }).catch(() => {});
}
