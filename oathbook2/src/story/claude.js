// On claude.ai: which Claude writes the story. The choice is saved with the other settings, so it is the same on every device.
// Small jobs (short recaps, how the heroes met, help with a hero) always go to the quickest Claude and ignore the choice.
import * as Save from '../save.js';
export const CLAUDES = [
  { k: 'sonnet', id: 'claude-sonnet-5-6', n: 'Claude Sonnet', w: 'The middle choice, good for most stories.' },
  { k: 'opus', id: 'claude-opus-5-6', n: 'Claude Opus', w: 'The strongest of the three. Slower, and it uses up your Claude limit faster.' },
  { k: 'haiku', id: 'claude-haiku-5-5', n: 'Claude Haiku', w: 'The quickest. Uses the least of your Claude limit.' },
  { k: 'auto', n: 'Automatic', w: 'claude.ai picks a model for you.' }
];
export const chosen = () => CLAUDES.find(m => m.k === Save.pref('claude', 'sonnet')) || CLAUDES[0];
export const choose = k => { Save.setPref('claude', k); Save.setPref('claudegot', null); };
// what happened the last time: null = not asked yet, true = the chosen model wrote, false = claude.ai used its normal one
export const got = () => { const g = Save.pref('claudegot', null); return g && g.k === chosen().k ? g.ok : null; };
let news = '';
export const tellOnce = () => { const t = news; news = ''; return t; };   // for one short message in the story
export function withChoice(sample) {
  return async (input, o = {}) => {
    const m = chosen(); if (!m.id || o.modelTier) return sample(input, o);
    const r = await sample(input, { ...o, model: m.id }), ok = r.modelApplied === m.id; if (chosen().k === m.k && got() !== ok) { Save.setPref('claudegot', { k: m.k, ok }); news = ok ? '' : `claude.ai did not use ${m.n}. Its normal model wrote this.`; } return r;
  };
}
