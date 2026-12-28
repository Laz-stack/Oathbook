#!/bin/bash
# Puts the finished page together in dist/. The code is only copied, not bundled.
# claude.ai pages may refuse .glb files, so each 3D model is packed as text inside a .json file.
cd "$(dirname "$0")"; export D=${1:-dist}   # another folder name builds a second copy, for tests
case "$D" in dist|dist-*) ;; *) echo "folder must be dist or dist-something"; exit 1;; esac
# small pictures of the big monsters for the model gallery, made again when a monster was redrawn
if [ -f big/ogre.webp ] && [ ! big/small.webp -nt src/art/big_list.js ]; then python3 art/octo/big/small.py; fi
rm -rf "$D"; mkdir -p "$D/models"; cp -r page/* "$D/"; cp -r src vendor "$D/"; rm "$D/src/package.json"; cp models/*.json "$D/models/"
if ls big/*.webp > /dev/null 2>&1; then mkdir -p "$D/big"; cp big/*.webp "$D/big/"; node art/octo/big/bundle.mjs "$D" || exit 1; else echo "no pictures of the big monsters: node art/octo/big/pack.mjs all"; fi
python3 - <<'P'
import base64, json, os, pathlib
M = pathlib.Path(os.environ['D']) / 'models'
sizes = {}
for f in [pathlib.Path('models') / (n + '.glb') for n in ('forest_pieces',)]:   # only what the page loads
    t = json.dumps({'glb': base64.b64encode(f.read_bytes()).decode()}); (M / (f.stem + '.glb.json')).write_text(t); sizes[f.stem] = len(t)
(M / 'sizes.json').write_text(json.dumps(sizes))
P
echo "built $(find "$D" -type f | wc -l) files, $(du -sh "$D" | cut -f1)"
if [ "$(find "$D" -type f | wc -l)" -gt 500 ]; then echo "too many files: the page on claude.ai holds 512"; exit 1; fi
