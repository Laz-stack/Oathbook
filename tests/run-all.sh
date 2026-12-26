#!/usr/bin/env bash
# Builds the page, then runs every test and prints one line per test.
#   bash tests/run-all.sh              everything (about 20 to 40 minutes)
#   bash tests/run-all.sh quick        a short check (a few minutes)
#   bash tests/run-all.sh f15 f16      only tests whose name contains f15 or f16
# The full text of each test is saved in tests/results/<name>.txt
cd "$(dirname "$0")/.." && bash build.sh || exit 1
OUT="$PWD/tests/results"; mkdir -p "$OUT" tests/build/shots; cd tests/build
LIST='
lvclass|lvclass.mjs
lvtest41|lvtest.mjs 41
lvtest7|lvtest.mjs 7
lvold|lvold.mjs
smoke17|smoke17.js
smoke18|smoke18.js
smoke19|smoke19.js
smoke20|smoke20.js
smoke21|smoke21.js
smoke22|smoke22.js
smoke23|smoke23.js
smoke24|smoke24.js
smoke25|smoke25.js
t_smoke12|t_smoke12.js
t_smoke13|t_smoke13.js
t_smoke14|t_smoke14.js
t_smoke15|t_smoke15.js
t_smoke16|t_smoke16.js
sttest|sttest.mjs
fxtest|fxtest.mjs
blui|blui.mjs
bltest|bltest.mjs
pytest|pytest.mjs
pbtest|pbtest.mjs
pbeng|pbeng.mjs
pctest|pctest.mjs
f2A_7|f2testA.mjs 7
f2A_12|f2testA.mjs 12
f2B_7|f2testB.mjs 7
f2B_12|f2testB.mjs 12
f2solo|f2solo.mjs
f3test_7|f3test.mjs 7
f3test_12|f3test.mjs 12
f3cover_7|f3cover.mjs 7
f3cover_12|f3cover.mjs 12
f3sweep|f3sweep.mjs
f4test_7|f4test.mjs 7
f4test_12|f4test.mjs 12
f4sweep|f4sweep.mjs
f5test_7|f5test.mjs 7
f5test_12|f5test.mjs 12
f5solo|f5solo.mjs
f6zone_7|f6zone.mjs 7
f6zone_12|f6zone.mjs 12
f6tok_7|f6tok.mjs 7
f6tok_12|f6tok.mjs 12
f6solo|f6solo.mjs
f7test_7|f7test.mjs 7
f7test_12|f7test.mjs 12
f7solo|f7solo.mjs
f8test_7|f8test.mjs 7
f8test_12|f8test.mjs 12
f8solo|f8solo.mjs
f9test_7|f9test.mjs 7
f9test_12|f9test.mjs 12
f9solo|f9solo.mjs
f10test_7|f10test.mjs 7
f10test_12|f10test.mjs 12
f10solo|f10solo.mjs
f11test_7|f11test.mjs 7
f11test_12|f11test.mjs 12
f11b_7|f11b.mjs 7
f12a_7|f12a.mjs 7
f12a_12|f12a.mjs 12
f12b_7|f12b.mjs 7
f13a_7|f13a.mjs 7
f13a_12|f13a.mjs 12
f13b_7|f13b.mjs 7
f13b_12|f13b.mjs 12
f13c_7|f13c.mjs 7
f13solo|f13solo.mjs
f14a_7|f14a.mjs 7
f14a_12|f14a.mjs 12
f14b_7|f14b.mjs 7
f14b_12|f14b.mjs 12
f14c_7|f14c.mjs 7
f14solo|f14solo.mjs
f15test_7|f15test.mjs 7
f15test_12|f15test.mjs 12
f16test_7|f16test.mjs 7
f16test_12|f16test.mjs 12
f16b|f16b.mjs
f17test_7|f17test.mjs 7
f17test_12|f17test.mjs 12
f17b|f17b.mjs
f18test_7|f18test.mjs 7
f18test_12|f18test.mjs 12
f18b|f18b.mjs
f19test_7|f19test.mjs 7
f19test_12|f19test.mjs 12
f21bak|f21bak.mjs
f21db|f21db.mjs
f22mem|f22mem.mjs
f23arc|f23arc.mjs
f24boss|f24boss.mjs
f25grap_7|f25grap.mjs 7
f25grap_12|f25grap.mjs 12
f26help_7|f26help.mjs 7
f26help_12|f26help.mjs 12
f27item_7|f27item.mjs 7
f27item_12|f27item.mjs 12
f20shots|f20shots.mjs
fightcmp|fightcmp.mjs BASELINE BUILD
'
QUICK=' smoke17 smoke20 t_smoke12 t_smoke14 lvold pctest f13a_7 f15test_7 f21bak f26help_7 f27item_7 fightcmp '
pass=0; bad=()
for line in $(echo "$LIST" | tr ' ' '~'); do
  name=${line%%|*}; cmd=$(echo "${line#*|}" | tr '~' ' ')
  if [ "$1" = quick ]; then [[ "$QUICK" == *" $name "* ]] || continue
  elif [ $# -gt 0 ]; then hit=0; for a in "$@"; do [[ $name == *$a* ]] && hit=1; done; [ $hit = 1 ] || continue; fi
  cmd=${cmd/BASELINE/$PWD/../baseline}; cmd=${cmd/BUILD/$PWD}
  start=$SECONDS; timeout 1500 node ../$cmd > "$OUT/$name.txt" 2>&1; code=$?
  last=$(tail -1 "$OUT/$name.txt")
  if [ $code = 0 ] && ! grep -qE "^FAIL|^CRASH|[1-9][0-9]* (FAILED|DIFFERENCES|PROBLEMS)|fails [1-9]" "$OUT/$name.txt"; then pass=$((pass+1)); echo "PASS  $name  ($((SECONDS-start))s)"
  else bad+=("$name"); echo "FAIL  $name  ($((SECONDS-start))s)  $(echo "$last" | cut -c1-120)"; fi
done
echo; echo "$pass passed, ${#bad[@]} failed${bad:+: ${bad[*]}}"
[ ${#bad[@]} = 0 ]
