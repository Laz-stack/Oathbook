#!/bin/bash
# Builds every 3D model of Oathbook 2 into ../models. Needs a Python with bpy (Blender), numpy and scikit-image,
# and gltf-transform (npm i @gltf-transform/cli). Use:  BPY=/path/to/python GT=/path/to/gltf-transform bash build.sh
cd "$(dirname "$0")"; T=$(mktemp -d); mkdir -p ../models
$BPY elf_wizard.py $T/elf_wizard.glb >$T/1.log 2>&1 &
$BPY goblin.py $T/goblin.glb >$T/2.log 2>&1 &
PART=0 $BPY forest.py $T/forest_ground.glb ../models/forest.json >$T/3.log 2>&1 &
PART=1,2,3,4,5,6,7,8,9,10 $BPY forest.py $T/forest_pieces.glb >$T/4.log 2>&1 &
wait; grep -hE "MODEL|Error" $T/*.log
for f in elf_wizard goblin forest_ground forest_pieces; do ( $GT resample $T/$f.glb $T/$f.a.glb && $GT weld $T/$f.a.glb $T/$f.b.glb && $GT quantize $T/$f.b.glb ../models/$f.glb --quantize-color 12 --quantize-position 14 --quantize-normal 10 ) >$T/$f.gt 2>&1 || cat $T/$f.gt & done; wait
ls -la ../models; rm -r $T
