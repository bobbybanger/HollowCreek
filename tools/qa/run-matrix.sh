#!/bin/bash
# Runs the regression matrix (TESTING.md §5) in 3 parallel lanes against $BASE; prints each suite's summary line.
# usage: BASE=http://127.0.0.1:8801/index.html bash run-matrix.sh [extra suites...]
cd "$(dirname "$0")"; OUT=${OUT:-/tmp/hcqa}; mkdir -p $OUT; rm -f $OUT/*.log
run(){ local name=$1; shift; if [ "$1" = node ] && [ ! -f "$2" ]; then echo "$name SKIP (not built yet)"; return; fi; timeout 900 "$@" > $OUT/$name.log 2>&1; echo "$name exit=$? :: $(grep -E 'errs|PASS|FAIL|pass|fail' $OUT/$name.log | tail -2 | tr '\n' ' ' | cut -c1-260)"; }
lane1(){ run regress-desk node regress.js desk; run fm node fm.js; run a3t node a3t.js; run heads node heads.js; }
lane2(){ run regress-phone node regress.js phone; run mn1 node mn1.js; run a3w node a3w.js; run creatures node creatures.js; }
lane3(){ run regress-land node regress.js land; run uid node uid.js; run a3m3 node a3m3.js; run controls node controls.js all; }
lane1 & lane2 & lane3 & wait
for s in "$@"; do run $s node $s.js; done
