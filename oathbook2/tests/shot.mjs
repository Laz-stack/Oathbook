// Takes pictures of the built page. node tests/shot.mjs <out folder> <WxH> <plan> [scale]
// The plan is a list such as: start,do:fireball,w:1,do:cast,w:2,shot:boom (w = seconds)
import { open } from './open.mjs';
const [, , out, size = '412x915', plan = 'start', scale = '1'] = process.argv, { p, bad, close } = await open(size, scale);
const shot = n => p.screenshot({ path: `${out}/${size}_${n}.png` }); let i = 0;
for (const s of plan.split(',')) { const [cmd, a = ''] = s.split(':'); if (cmd === 'start') { await p.click('#go').catch(e => bad.push('start: ' + e.message.slice(0, 200))); await p.evaluate(() => go(3)); } else if (cmd === 'w') await p.evaluate(a => go(+a, .05), a); else if (cmd === 'shot') await shot(a || i++); else if (cmd === 'js') await p.evaluate(decodeURIComponent(a)); else if (cmd === 'do') await p.click(`[data-do="${a}"]`, { timeout: 4000 }).catch(e => bad.push(a + ' ' + e.message.slice(0, 150))); else if (cmd === 'id') await p.click('#' + a); }
console.log(size, bad.length ? [...new Set(bad)].join('\n') : 'no errors'); await close();
