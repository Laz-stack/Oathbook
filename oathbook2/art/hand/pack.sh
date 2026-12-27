#!/bin/bash
# Draws all hand-made monster pieces again and packs them into one picture, src/art/hand_data.js. Needs the pxl pixel-art tool (https://github.com/uilianks/pxl).
cd "$(dirname "$0")"; PXL=${PXL:-$HOME/.claude/skills/pxl-pixel-art/bin/pxl.js}; OUT=$(mktemp -d); cat lib.px.js man.px.js heads.px.js quad.px.js wild.px.js big.px.js first.px.js hero.px.js > "$OUT/all.px.js"; node "$PXL" build "$OUT/all.px.js" --out "$OUT" --no-preview > "$OUT/log" || { cat "$OUT/log"; exit 1; }
python3 - "$OUT/sprites" <<'P'
import sys, re, json, base64, io, pathlib
from PIL import Image
D = pathlib.Path(sys.argv[1]); used = set(re.findall(r"pal\(\{(.*?)\}\)", open('lib.px.js').read(), re.S)[0].split(',')); key = {tuple(int(q[1][i:i + 2], 16) for i in (0, 2, 4)): q[0] for q in (re.findall(r"(\w): '#(\w{6})'", s)[0] for s in used)}
im = {f.stem[2:]: Image.open(f).convert('RGBA') for f in D.glob('p_*.png')}; W, x, y, row, at, bad = 1024, 0, 0, 0, {}, {}
for p in sorted(im, key=lambda p: (-im[p].height, p)):
    w, h = im[p].size
    if x + w > W: x, y, row = 0, y + row, 0
    at[p] = [x, y, w, h]; x += w; row = max(row, h)
    for n, c in im[p].getcolors(9999):
        if c[3] and c[:3] not in key: bad.setdefault(c, set()).add(p)
A = Image.new('RGBA', (W, y + row))
for p in im: A.paste(im[p], at[p][:2])
if bad: print('colours outside the rows:', {str(k): sorted(v)[:4] for k, v in bad.items()})
px = A.load(); cols = sorted({px[i, j] for j in range(A.height) for i in range(W) if px[i, j][3]}); no = {c: k + 1 for k, c in enumerate(cols)}; assert len(cols) < 256; P = Image.new('P', A.size); P.putdata([no.get(c, 0) if c[3] else 0 for c in A.getdata()]); P.putpalette([0, 0, 0] + [v for c in cols for v in c[:3]]); P.info['transparency'] = 0; b = io.BytesIO(); P.save(b, 'PNG', optimize=True, transparency=0); print(len(im), 'pieces', A.size, len(b.getvalue()), 'bytes', len(key), 'colours')
open('../../src/art/hand_data.js', 'w').write('// Made by art/hand/pack.sh. Do not change by hand.\nexport const KEY = ' + json.dumps({v: '#%02x%02x%02x' % k for k, v in sorted(key.items(), key=lambda q: q[1])}) + ';\nexport const PARTS = ' + json.dumps(at, separators=(',', ':')) + ";\nexport const PNG = '" + base64.b64encode(b.getvalue()).decode() + "';\n")
P
