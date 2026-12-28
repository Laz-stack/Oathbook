// One picture of one hero: { d: colours, w: size, tip: where a spell leaves, face: where the face is, both from the feet }
import { figure } from './person.js';
import { FACES, MOMENTS } from './moments.js';
import { dress } from '../hero.js';
const kept = new Map();
export const draw = (h, q) => { const id = JSON.stringify(h); let f = kept.get(id); if (!f) { kept.set(id, f = figure(h, dress)); if (kept.size > 12) kept.delete(kept.keys().next().value); } const S = f(MOMENTS[q] || FACES[q]); return { d: S.paint(), w: S.w, tip: S.tip, face: S.face }; };
