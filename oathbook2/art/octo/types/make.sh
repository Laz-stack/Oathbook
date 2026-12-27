#!/bin/bash
# make.sh <work folder>  - draws bandit, goblin and wolf again (needs python with bpy, numpy, pillow)
# The work folder holds the free 3D files: dl/brig/x/Defender.blend, dl/gob/x/Goblin.blend, dl/wolf1/x/wolf.blend (links in README.md)
set -e; H=$(cd "$(dirname "$0")" && pwd); W=$(cd "$1" && pwd); PY=${PY:-python3}; cd "$W"
$PY "$H/bandit.py" "$W" 3.5 -90 >/dev/null 2>&1; $PY "$H/goblin.py" "$W" 8.4 0 0 >/dev/null 2>&1; $PY "$H/wolf.py" "$W" 10.4 >/dev/null 2>&1
$PY "$H/pix.py" "$H/settings.json" bandit goblin wolf; $PY "$H/touch.py"
mkdir -p "$H/sprites"; for n in bandit goblin wolf; do cp "$W/$n.f.png" "$H/sprites/$n.png"; done
