// node look.mjs out.png scale cols "Adult Red Dragon@i0|Hydra@a4 y4|..." : shows monsters in some moments ("all" = every moment) and warns about edges
import { writeFileSync } from 'fs'; import { execFileSync } from 'child_process'; import { POSES } from './poses.js'; import { MAKE } from './all.js';
const [out, sc, cols, what] = process.argv.slice(2), L = what.split('|').flatMap(q => { const [n, p = 'i0'] = q.split('@'); return (p === 'all' ? Object.keys(POSES) : p.split(' ')).map(x => [n, x]); }), W = 320, B = Buffer.alloc(W * W * 4 * L.length); let t = performance.now(), last = '', e;
const say = () => last && console.log(last.padEnd(24), 'x', e[0], e[1], 'y', e[2], e[3]);
L.forEach(([n, q], i) => { if (n !== last) { say(); last = n; e = [999, 0, 999, 0]; } const o = MAKE[n](POSES[q]).paint(); B.set(new Uint8Array(o.buffer), i * W * W * 4); let x0 = 999, x1 = 0, y0 = 999, y1 = 0; for (let j = 0; j < o.length; j++) if (o[j]) { x0 = Math.min(x0, j % W); x1 = Math.max(x1, j % W); y0 = Math.min(y0, j / W | 0); y1 = Math.max(y1, j / W | 0); } e = [Math.min(e[0], x0), Math.max(e[1], x1), Math.min(e[2], y0), Math.max(e[3], y1)]; if (x0 < 2 || x1 > 317 || y0 < 2 || y1 > 316) console.log('  edge', n, q, x0, x1, y0, y1); }); say(); console.log(L.length, 'pictures', Math.round((performance.now() - t) / L.length), 'ms each');
if (out !== '-') { const raw = out + '.raw'; writeFileSync(raw, B); execFileSync('python3', ['-c', `import os
from PIL import Image
W,n,c=${W},${L.length},${cols}; d=open('${raw}','rb').read(); P=[Image.frombytes('RGBA',(W,W),d[i*W*W*4:(i+1)*W*W*4]) for i in range(n)]; top=min((p.getbbox() or (0,0,0,0))[1] for p in P)-4; top=max(0,top); lo=min((p.getbbox() or (0,0,0,0))[0] for p in P)-4; hi=max((p.getbbox() or (0,0,0,0))[2] for p in P)+4; lo=max(0,lo); hi=min(W,hi); H=W-top; w=hi-lo
o=Image.new('RGB',(w*c,H*-(-n//c)),(78,86,66))
for i,p in enumerate(P): p=p.crop((lo,top,hi,W)); o.paste(p,(i%c*w,i//c*H),p)
o.resize((int(o.width*${sc}),int(o.height*${sc})),0).save('${out}'); os.remove('${raw}')`], { stdio: 'inherit' }); }
