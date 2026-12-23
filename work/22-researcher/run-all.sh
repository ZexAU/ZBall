#!/bin/bash
# every count and time told in results/22-data.md, two at a time, into out/ (about 5 minutes).  GAME=/home/user/game bash run-all.sh
cd "$(dirname "$0")"; mkdir -p out
j() { echo "node $2 > out/$1.txt 2>&1"; }
{ j throw16 "measure22.js"
for m in A2 F O; do j vary-$m "vary.js '{}' $m 0.1,0"; j random-$m "random.js '{}' $m 0.1,0"; echo "OFF=20 node vary.js '{}' $m 0.1 > out/crooked-$m.txt 2>&1"; j outs-$m "outs.js '{}' $m 0.1,0"; done
j outs-page "outs.js '{}' page 0.1"; j stick "stick.js"
j found-plain "vary.js '{\"lean\":0}' F 0.1,0"
j ordered-mixed "vary.js '{\"wayIn\":\"mixed\"}' O 0.1,0"
j ordered-M2_C16 "vary.js '{\"order\":\"^M2_C16a\$\"}' O 0.1,0"
j ordered-F1_C17 "vary.js '{\"order\":\"^F1_C17\$\"}' O 0.1"
for w in page new; do j crab-find-$w "crab-find.js $w"; j crab-stick-$w "crab-stick.js $w"; j crab-spin-$w "crab-spin.js $w"; done; } | xargs -P2 -d'\n' -n1 bash -c
