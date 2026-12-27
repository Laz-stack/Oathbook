#!/bin/bash
# Puts the finished page together in dist/. The code is only copied, not bundled.
# claude.ai pages may refuse .glb files, so each 3D model is packed as text inside a .json file.
cd "$(dirname "$0")"; rm -rf dist; mkdir -p dist/models; cp page/* dist/; cp -r src vendor dist/; rm dist/src/package.json; cp models/*.json dist/models/
python3 - <<'P'
import base64, json, pathlib
sizes = {}
for f in [pathlib.Path('models') / (n + '.glb') for n in ('forest_pieces',)]:   # only what the page loads
    t = json.dumps({'glb': base64.b64encode(f.read_bytes()).decode()}); (pathlib.Path('dist/models') / (f.stem + '.glb.json')).write_text(t); sizes[f.stem] = len(t)
pathlib.Path('dist/models/sizes.json').write_text(json.dumps(sizes))
P
echo "built $(find dist -type f | wc -l) files, $(du -sh dist | cut -f1)"
