// Opens the built page (dist/) in a browser for the tests. Time only moves when a test calls go(seconds).
import { createServer } from 'http'; import { readFileSync, existsSync } from 'fs'; import { createRequire } from 'module'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright'), root = path.resolve(import.meta.dirname, '../dist'), T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', glb: 'model/gltf-binary' };
const srv = createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(root) || !existsSync(f)) { r.writeHead(404).end(); return; } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'text/plain' }).end(readFileSync(f)); }); await new Promise(d => srv.listen(0, d));
export async function open(size, scale = 1, touch = false) {
const [w, h] = size.split('x').map(Number), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: +scale, hasTouch: touch });
const bad = []; p.on('pageerror', e => bad.push('ERROR ' + e.message)); p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|fonts|ERR_|GL Driver/.test(m.text())) bad.push(m.type() + ' ' + m.text().slice(0, 700)); });
// the test drives time itself, so slow computers still show the exact moment
await p.addInitScript(() => { globalThis.oathbookTest = true; let q = []; globalThis.requestAnimationFrame = f => q.push(f); let now = 1000; globalThis.go = async (s, step = .1) => { for (let t = 0; t < s; t += step) { now += step * 1000; const a = q; q = []; const last = t + step >= s; if (globalThis.oathbook?.world) globalThis.oathbook.world.quiet = !last; for (const f of a) f(now); await new Promise(r => setTimeout(r, 0)); } }; });
await p.goto('http://localhost:' + srv.address().port + '/'); await p.waitForFunction(() => { const g = document.getElementById('go'); return !g.disabled || document.getElementById('intro').textContent.includes('could not'); }, null, { timeout: 40000, polling: 100 }).catch(e => bad.push(String(e)));
// play tests on big screens draw at half sharpness: without a graphics card one full picture takes seconds. Layout, taps and rules stay the same
if (touch && w * h > 9e5) await p.evaluate(() => { oathbook.world.scale = .5; dispatchEvent(new Event('resize')); });
await p.evaluate(() => go(2)); return { p, bad, w, h, close: async () => { await b.close(); srv.close(); } };
}
