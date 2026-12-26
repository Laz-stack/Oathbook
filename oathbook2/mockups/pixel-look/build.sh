#!/bin/bash
# Puts the mock-up together in dist/ (page, code, three.js and the two figures)
cd "$(dirname "$0")"; rm -rf dist; mkdir -p dist/models; cp index.html *.js dist/; cp -r ../../vendor dist/
python3 -c "
import base64,json
for n in ('elf_wizard','goblin'): json.dump({'glb':base64.b64encode(open(f'../../models/{n}.glb','rb').read()).decode()},open(f'dist/models/{n}.glb.json','w'))"
