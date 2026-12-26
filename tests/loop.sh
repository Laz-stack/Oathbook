# loop.sh N cmd... : run N times, print pass count and failing lines
n=$1;shift;p=0;for i in $(seq 1 $n);do o=$(timeout 400 "$@" 2>&1);if echo "$o"|tail -1|grep -qE "fails 0|ALL OK|ALL STORY TESTS PASS|PASS$";then p=$((p+1));else echo "RUN $i:";echo "$o"|grep -E "FAIL|Error|DIAG"|head -5|cut -c1-700;fi;done;echo "PASSED $p/$n"
