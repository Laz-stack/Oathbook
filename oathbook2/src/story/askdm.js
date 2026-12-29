// Asking the Dungeon Master as the player, not as a hero: "I do not follow, what is going on?"
// The story does not move, nothing is rolled, no time passes. The answer comes from what the heroes know: secrets are not even sent.
import { el, ib, popup, toast } from '../ui.js';
import * as D from './dm.js';
import * as S from './tale.js';
import { cut } from './guide.js';
import { indo, pick } from './lang.js';

const QUICK = [['What is happening right now?', 'Sebenarnya apa yang sedang terjadi?'], ['What is my goal?', 'Apa tujuanku sekarang?'], ['Who are these people?', 'Siapa saja orang-orang ini?'], ['What could I do now?', 'Apa yang bisa kulakukan sekarang?']];
// the story without everything the player has not found out: no plan, no threats, no secrets of people or of an own story
export const known = T => ({ ...T, plan: null, clocks: [], guide: null, push: null, wait: T.wait || { k: 'ask' }, people: T.people.map(({ secret, want, voice, knows, ...x }) => x) });
export function question(T, q) {
  const w = T.wait, asks = (T.asks || []).slice(-4), now = w?.k === 'check' ? `\n\nRIGHT NOW the app asks for a roll: ${S.checkWord(w.roll)}${w.why ? `, because: ${w.why}` : ''}.` : '';
  return `You are the Dungeon Master of a private tabletop role-playing game (2024 fifth edition rules). The player puts the story on hold and asks you something as a person at the table, not as a hero.

${D.world(known(T)).replace(/\n\nLOOKS for people:.*$/s, '')}

----

THE LAST PAGES:
${D.pages(T, 6000)}${now}${asks.length ? `\n\nASKED BEFORE:\n${asks.map(a => `Player: ${a.q}\nYou: ${a.a}`).join('\n')}` : ''}

----

THE PLAYER ASKS: "${q}"

Answer as a friendly person who explains, not as a storyteller: 2 to 6 short, clear sentences, plain text, no lists, no headings, no data block. Explain who is who, what happened and why it matters, or how a rule works, whatever they ask.
- Use only what stands above. It is all the heroes know. If the answer is not there, say honestly that their heroes have not found that out yet, and how they might. Never guess at a secret or invent new facts.
- The story does not go on here: nothing new happens, nobody speaks, nothing is rolled, won or given.
- If they ask what to do, name two or three possible ways and leave the choice to them. If they say how they would like the story to be, tell them you will keep it in mind.
- In the app: they write what their hero does in the box at the bottom or tap a choice; Cast, Rest and Journal are buttons above the text.
${indo() ? '- Answer in natural, simple Indonesian (Bahasa Indonesia), calling the player "kamu". Names of spells, items, skills, classes and monsters stay in English.' : '- Answer in simple, clear English, unless the question is in another language: then in that one.'}`;
}
export async function askDm(T, save) {
  if (D.noKey()) return toast('The AI needs a key. Type it in Settings.'); let stop = null;
  await popup('Ask the Dungeon Master', () => {
    const list = el('div.asks', { 'aria-live': 'polite' }), chips = el('div.chips'), field = el('textarea', { rows: 1, maxLength: 500, 'aria-label': 'Your question', placeholder: pick('I do not understand …', 'Aku tidak mengerti …'), oninput: () => { field.style.height = 'auto'; field.style.height = Math.min(120, field.scrollHeight + 4) + 'px'; } }), send = ib('send', 'Ask', () => { const t = field.value.trim(); if (!t) return field.focus(); go(t); }, 'main');
    const says = t => t.split(/\n+/).filter(Boolean).map(x => el('p', {}, x)), row = (q, ...a) => el('div.ask', {}, el('p.q4', {}, q), el('div.a4', {}, ...a)), down = () => { list.scrollTop = list.scrollHeight; };
    const draw = () => { list.replaceChildren(...(T.asks || []).slice(-8).map(a => row(a.q, ...says(a.a)))); requestAnimationFrame(down); };
    const go = async q => {
      if (stop) return; stop = new AbortController(); const C = stop, r = row(q, el('p.think', {}, el('i'), el('i'), el('i'))), a = r.lastChild; list.append(r); field.value = ''; field.style.height = 'auto'; send.disabled = true; chips.hidden = true; down();
      try { const s = await D.ai(); if (!s) throw { code: 'missing' }; const x = await s(question(T, q), { cache: false, signal: C.signal, ...(D.onSite() ? { max: 1500 } : {}), onText: x => { const t = D.storyPart(x.text); if (t && !C.signal.aborted) { a.replaceChildren(...says(t)); down(); } } }), t = D.storyPart(x.text).slice(0, 2000); if (!t) throw { code: 'empty4' }; if (C.signal.aborted) return; (T.asks ||= []).push({ q: cut(q, 500), a: t, turn: T.turns, day: S.day(T) }); T.asks = T.asks.slice(-20); save(); draw(); }
      catch (e) { if (C.signal.aborted) return; a.replaceChildren(el('p', {}, D.why(e))); field.value = q; down(); } finally { stop = null; send.disabled = false; chips.hidden = false; }
    };
    chips.append(...QUICK.map(q => el('button.chip', { onclick: () => go(pick(...q)) }, pick(...q)))); draw(); return [el('p.soft', {}, 'You ask as yourself, not as your hero. The story waits, and secrets stay secret.'), list, chips, el('div.write', {}, field, send)];
  }, [['Back to the story', null]], { wide: true }); stop?.abort();
}
