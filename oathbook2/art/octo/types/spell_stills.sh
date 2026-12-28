#!/bin/bash
# the still pictures of "New spell effects": one good moment of every spell, 168 x 140, side by side in src/art/samples/spells.webp
cd "$(dirname "$0")"; D=$(mktemp -d); i=0
for s in fire:1.64 ice:2.1 lightning:1.0 thunder:1.0 poison:2.3 radiant:1.75 death:1.9 force:1.7 mind:1.8 nature:2.4 heal:2.3 shield:1.72 travel:1.95; do n=${s%%:*}; mkdir -p $D/$n; node spells.mjs $D/$n $n ${s##*:} > /dev/null; done
python3 spells.py stills $D fire ice lightning thunder poison radiant death force mind nature heal shield travel; rm -r "$D"
