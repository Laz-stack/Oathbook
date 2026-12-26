#!/usr/bin/env bash
# Joins everything in src/ into one page: oathbook.html. Run it after every change in src/.
#   bash build.sh
set -euo pipefail
cd "$(dirname "$0")"
FILES=$(grep -v '^#' src/ORDER.txt | sed 's#^#src/js/#')
{ cat src/head.html; echo '<style>'; cat src/css/*.css; echo '</style>'; cat src/body.html; echo '<script>'; cat $FILES; echo '</script>'; } > oathbook.html
# syntax check of all the JavaScript together
mkdir -p tests/build
cat $FILES > tests/build/all.js
node --check tests/build/all.js
# the copies the tests open: the page itself, and one that starts in the app instead of the home screen
cp oathbook.html tests/build/oathbook.html
{ cat oathbook.html; echo '<script>NAV.screen="app";NAV.key="";</script>'; } > tests/build/oathbook_t.html
cp assets/home-scene.jpg tests/build/home-scene.jpg
echo built
