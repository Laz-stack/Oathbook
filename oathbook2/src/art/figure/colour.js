// Colours of a figure: one colour becomes a row from dark and cold to light and warm, a little dusty (GROUND-RULES.md)
export const rgb = h => Array.isArray(h) ? h : [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => { a = rgb(a); b = rgb(b); return a.map((v, i) => v + (b[i] - v) * t); };
const grey = c => c[0] * .3 + c[1] * .59 + c[2] * .11, dust = (c, k) => { const g = grey(c); return c.map(v => v + (g - v) * k); };
// from black to the brightest place. o.dust: how grey, o.light: how bright the last step, o.k: how bright all of it
export const ramp = (h, o = {}) => { const c = dust(rgb(h), o.dust ?? .2).map(v => v * (o.k ?? .9)), dark = [14, 8, 20], warm = [255, 236, 196], T = o.steps || [.06, .19, .39, .64, .9]; return [...T.map(t => { const q = c.map((v, i) => v * t + dark[i] * (1 - t) * (.3 + .7 * (1 - t))); return hex(q); }), hex(mix(c, warm, o.light ?? .34)), ...(o.top ? [hex(mix(c, [255, 250, 232], .7))] : [])]; };
// the five tones of a face: shade, middle, light, brightest, shade of the nose
export const facial = h => { const c = rgb(h), g = grey(c), k = g < 90 ? 1.12 : 1; return [c.map((v, i) => v * [.62, .52, .52][i] * k), c.map((v, i) => v * [.85, .74, .70][i]), c.map(v => v * .99), mix(c, [255, 244, 216], g < 90 ? .28 : .5), c.map((v, i) => v * [.76, .63, .59][i])].map(q => hex(q)); };
export const skinRamp = h => { const c = rgb(h); return [.1, .25, .46, .69, .89].map(t => hex(c.map((v, i) => v * t * [1, .84 + t * .16, .86 + t * .14][i] + [10, 5, 10][i] * (1 - t)))).concat(hex(mix(c, [255, 240, 208], .3)), hex(mix(c, [255, 248, 226], grey(c) < 140 ? .4 : .58))); };
