#!/bin/bash
# Draws all pieces of the small figures again and packs them as text into src/art/octo_data.js. Needs the pxl pixel-art tool (https://github.com/uilianks/pxl).
export LC_ALL=C; cd "$(dirname "$0")"; PXL=${PXL:-$HOME/.claude/skills/pxl-pixel-art/bin/pxl.js}; OUT=${OUT:-$(mktemp -d)}; { cat a_lib.px.js b*.px.js c*.px.js; sed -E 's/^export (const|function) /\1 /; s/^export .*//' ../../src/art/octo_moves.js; cat d_*.px.js e_*.px.js; echo '{'; cat f_*.px.js; echo '}'; for f in [g-z]_*.px.js; do echo "{"; cat $f; echo "}"; done; } > "$OUT/all.px.js"; rm -rf "$OUT/sprites"
node "$PXL" build "$OUT/all.px.js" --out "$OUT" --no-preview > "$OUT/log" 2>&1 || { grep -v '^sprite' "$OUT/log" | head -20; exit 1; }
python3 - "$OUT/sprites" <<'P'
import sys, re, json, pathlib
from PIL import Image
key = {tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)): k for k, h in re.findall(r"(\w): '#(\w{6})'", open('a_lib.px.js').read())}
# where the anchor of a piece lies in its picture
A = {'to': (8, -12), 'sk': (8, -12), 'sr': (8, -12), 'ca': (8, -12), 'pa': (8, -12), 'be': (8, -12), 'le': (10, -20), 'ar': (24, 24), 'ha': (2, 2), 'wp': (24, 60), 'st': (24, 60), 'sh': (24, 24), 'ql': (40, 14), 'qb': (40, 30), 'qt': (40, 30), 'qh': (24, 24), 'qn': (40, 30), 'qw': (90, 80), 'ga': (60, 60), 'gl': (60, 40), 'gf': (12, 12), 'gt': (40, 60), 'gh': (13, 22), 'gw': (30, 48), 'oz': (40, 57), 'lo': (40, 10), 'lb': (60, 20), 'sn': (60, 60), 'fl': (40, 40), 'cl': (20, 30), 'sp': (8, -12), 'qf': (40, 30), 'hs': (60, 70), 'hh': (60, 106), 'fi': (60, 40), 'oc': (60, 60), 'cw': (20, 25), 'cm': (20, 50)}
out, n = {}, 0
for f in sorted(pathlib.Path(sys.argv[1]).glob('*.png')):
    im = Image.open(f).convert('RGBA'); b = im.getbbox()
    if not b or f.stem[0] == '_': continue
    ax, ay = A.get(f.stem[:2], (12, 12)); meta = None; m = f.stem.split('.')[0]; px = im.crop(b).load(); w, h = b[2] - b[0], b[3] - b[1]; s = ''.join(key[px[x, y][:3]] if px[x, y][3] else '.' for y in range(h) for x in range(w))
    out[m] = [w, h, b[0] - ax, b[1] - ay, re.sub(r'(.)\1{2,}', lambda q: f'({len(q[0])}){q[1]}', s)]; n += w * h
t = '// Made by art/octo/pack.sh. Do not change by hand.\nexport const KEY = ' + json.dumps({k: '#%02x%02x%02x' % c for c, k in key.items()}) + ';\nexport const PIECES = ' + json.dumps(out, separators=(',', ':')) + ';\n'
open('../../src/art/octo_data.js', 'w').write(t); print(len(out), 'pieces', n, 'pixels', len(t), 'bytes')
P
