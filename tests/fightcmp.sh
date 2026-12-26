#!/usr/bin/env bash
# The fight comparison: plays the same scripted level 1 fights, with the same dice, in the saved
# baseline (tests/baseline/oathbook.html) and in the page you just built, and compares every line.
#   bash tests/fightcmp.sh
# After a round that changes fights ON PURPOSE, and only then, save the new page as the baseline:
#   bash tests/fightcmp.sh --save
cd "$(dirname "$0")/.." && bash build.sh || exit 1
if [ "${1:-}" = "--save" ]; then cp oathbook.html tests/baseline/oathbook.html; echo "saved as the new baseline"; exit 0; fi
cd tests/build && node ../fightcmp.mjs "$PWD/../baseline" "$PWD"
