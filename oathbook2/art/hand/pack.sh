#!/bin/bash
# Draws the hand-made monster pieces again and packs them into src/art/hand_data.js. Needs the pxl pixel-art tool (https://github.com/uilianks/pxl).
cd "$(dirname "$0")"; PXL=${PXL:-$HOME/.claude/skills/pxl-pixel-art/bin/pxl.js}; OUT=$(mktemp -d); node "$PXL" build hand.px.js --out "$OUT" --no-preview > "$OUT/log" || { cat "$OUT/log"; exit 1; }
python3 - "$OUT/sprites" <<'P'
import sys, re, json, base64, io, pathlib
from PIL import Image
D = pathlib.Path(sys.argv[1]); src = open('../../src/art/hand.js').read(); out = {}
rig = src[src.index('const RIG'):src.index('export const byHand')]
for m in re.finditer(r"\n  (?:'([^']+)'|(\w+)): \{ foot:(.*?)(?=\n  (?:'|\w)|\n\};)", rig, re.S):
    name, parts = m[1] or m[2], sorted(set(re.findall(r"\['(\w+)', -?\d+, -?\d+, '", m[3]))); im = {p: Image.open(D / f'p_{p}.png').convert('RGBA') for p in parts}
    W, x, y, row, at = 256, 0, 0, 0, {}
    for p in sorted(im, key=lambda p: -im[p].height):
        w, h = im[p].size
        if x + w > W: x, y, row = 0, y + row, 0
        at[p] = [x, y, w, h]; x += w; row = max(row, h)
    A = Image.new('RGBA', (W, y + row))
    for p in im: A.paste(im[p], at[p][:2])
    b = io.BytesIO(); A.save(b, 'PNG', optimize=True); out[name] = {'png': base64.b64encode(b.getvalue()).decode(), 'parts': at}; print(name, len(parts), 'pieces', len(b.getvalue()), 'bytes')
open('../../src/art/hand_data.js', 'w').write('// Made by art/hand/pack.sh. Do not change by hand.\nexport const DATA = ' + json.dumps(out) + ';\n')
P
