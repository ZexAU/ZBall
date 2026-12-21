#!/bin/sh
# measure.sh GAME OUT: G1's 5v5 and G2's 2v2 half court, seeds 1 to 4, 10-minute games, IQ 100, explore 0, fouls off
# (the game's defaults), on the game checkout GAME (a branch with `npm ci` done), results in OUT.
# Run from a checkout of ZBallSwarm that has the branch main (the scripts are read from it with git show).
# Seeds: SEEDS="11 12 13 14" sh measure.sh ... for the checker (g1table.js and checkball.js then read SEEDS too).
set -e
GAME=$(cd "$1" && pwd)/ ; OUT=$2 ; SEEDS=${SEEDS:-"1 2 3 4"} ; HERE=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$OUT/g1" "$OUT/g2"
for f in play.js analyse.js; do git show main:research/real-game/$f | sed "s#const GAME_DIR = 'C:/Games/Claude/ZBallSwarm2/work/G1/game';#const GAME_DIR = process.env.ZBALL_GAME;#" > "$OUT/g1/$f"; done
for f in play.js summarize.js; do git show main:research/small-games/$f | sed "s#const G='C:/Games/Claude/ZBallSwarm2/work/G2/game/';#const G=process.env.ZBALL_GAME;#" > "$OUT/g2/$f"; done
export ZBALL_GAME="$GAME"
for s in $SEEDS; do node "$OUT/g1/play.js" $s & node "$OUT/g2/play.js" 2 half $s off 10 & done; wait
node "$OUT/g1/analyse.js" base > "$OUT/g1/all.md"
mkdir -p "$OUT/g1s/all" && cp -r "$OUT/g1/data" "$OUT/g1s/all/" && cp "$OUT/g1/analyse.js" "$OUT/g1s/all/"
for s in $SEEDS; do mkdir -p "$OUT/g1s/$s/data" && cp "$OUT/g1/analyse.js" "$OUT/g1s/$s/" && cp "$OUT/g1/data/base-seed$s.json" "$OUT/g1s/$s/data/" && node "$OUT/g1s/$s/analyse.js" base > "$OUT/g1s/$s/out.md"; done
node "$OUT/g2/summarize.js" > "$OUT/g2/summary.txt"
SEEDS="$SEEDS" node "$HERE/g1table.js" "$OUT/g1s" > "$OUT/g1-table.md"
SEEDS="$SEEDS" node "$HERE/checkball.js" "$OUT/g2/results" > "$OUT/g2-table.md"
cat "$OUT/g1-table.md" "$OUT/g2-table.md"
