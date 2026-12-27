# joins the finished poses into one strip for each figure
import base64,io,json
from PIL import Image
out={}
for n,C,cx in (('hero',112,51),('goblin',96,45),('ogre',176,67)):
    P=[Image.open(f'out/sprites/{n}_{p}.png').convert('RGBA') for p in ('idle0','idle1','wind','hit','hurt')]; foot=P[0].getbbox()[3]; S=Image.new('RGBA',(C*6,C*2))
    d=P[4].crop(P[4].getbbox()).rotate(90,expand=True)
    for v in (0,1):
        for i,q in enumerate(P): S.alpha_composite(q.crop((max(0,cx-C//2),max(0,foot-C+10),q.width,q.height)),(i*C+max(0,C//2-cx),v*C+max(0,C-10-foot)))
        S.alpha_composite(d,(5*C+(C-d.width)//2,v*C+C-10-d.height))
    b=P[0].getbbox(); w={'hero':30,'goblin':30,'ogre':34}[n]; hx={'hero':42,'goblin':38,'ogre':70}[n]; f=P[0].crop((hx,b[1]-1,hx+w,b[1]-1+w)); B=io.BytesIO(); S.save(B,'PNG'); F=io.BytesIO(); f.save(F,'PNG'); S.save(f'{n}_strip.png')
    out[n]=dict(cell=C,png=base64.b64encode(B.getvalue()).decode(),face=base64.b64encode(F.getvalue()).decode()); print(n,b,S.size,len(B.getvalue()))
open('octo.js','w').write("""// Samples in the look of the owner's reference: small whole pictures, always from the side
import { AT, COUNT, DOWN } from '../rich/poses.js';
const D = """+json.dumps(out)+""";
const read = async t => { const im = await createImageBitmap(new Blob([Uint8Array.from(atob(t), c => c.charCodeAt(0))], { type: 'image/png' })), c = Object.assign(document.createElement('canvas'), { width: im.width, height: im.height }); c.getContext('2d').drawImage(im, 0, 0); return c; };
const at = Array(COUNT).fill(0), put = (k, l) => l.forEach((q, i) => at[AT[k] + i] = q);
put('idle', [0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1]); put('walk', [0, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 1]); put('run', [0, 0, 1, 1, 0, 0, 1, 1]); for (const k of ['aim', 'raise', 'pray', 'slam']) put(k, Array(8).fill(2)); put('strike', [2, 2, 2, 2, 3, 3, 3, 3, 3, 1, 0]); put('hurtF', [4, 4, 4, 4]); put('hurtB', [4, 4, 4, 4]); put('fall', [4, 4, 4, 5, 5, 5, 5, 5]); put('weak', [1, 1, 1, 1, 1, 1, 1, 1]); at[DOWN] = 5;
const made = {};
export const octo = c => { const n = c.kind === 'hero' ? (c.h?.cls === 'Fighter' ? 'hero' : 0) : { 'Goblin Warrior': 'goblin', Ogre: 'ogre' }[c.m?.name]; return n && (made[n] ??= (async () => { const d = D[n], tip = Array.from({ length: 2 }, () => Array(COUNT).fill([d.cell * .3, d.cell * .3])); return { sheet: { canvas: await read(d.png), face: await read(d.face), tip, cols: 6, rows: 1, views: 2, cell: d.cell, feet: 10, at, rich: 1, plain: true, power: '' }, size: 1.25, faint: 0 }; })()); };
""")
