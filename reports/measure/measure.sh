#!/bin/sh
# measure.sh GAME OUT [--set k=v,k=v]: G1's 5v5 and G2's 2v2 half court, seeds 1 to 4, 10-minute games, IQ 100, explore 0, fouls off
# (the game's defaults), on the game checkout GAME (a branch with `npm ci` done), results in OUT.
# Run from a checkout of ZBallSwarm that has the branch main (the scripts are read from it with git show; MAIN=origin/main to read the remote's).
# Seeds: SEEDS="11 12 13 14" sh measure.sh ... for the checker (g1table.js and checkball.js then read SEEDS too).
# --set (R2): one comma list of tuning values, given to both games as saved settings (as the panel would), e.g. --set defOwnBody=0.
set -e
GAME=$(cd "$1" && pwd)/ ; OUT=$2 ; SEEDS=${SEEDS:-"1 2 3 4"} ; HERE=$(cd "$(dirname "$0")" && pwd) ; MAIN=${MAIN:-main}
SET='{}'; if [ "$3" = "--set" ]; then SET=$(node -e 'const o={};for(const kv of process.argv[1].split(",").filter(Boolean)){const[k,v]=kv.split("=");o[k]=isNaN(+v)?v:+v}console.log(JSON.stringify(o))' "$4"); fi
export ZBALL_SET="$SET"
mkdir -p "$OUT/g1" "$OUT/g2"
for f in play.js analyse.js; do git show $MAIN:research/real-game/$f | sed "s#const GAME_DIR = 'C:/Games/Claude/ZBallSwarm2/work/G1/game';#const GAME_DIR = process.env.ZBALL_GAME;#; s#settings: { fiveOn: 1,#settings: { ...JSON.parse(process.env.ZBALL_SET || '{}'), fiveOn: 1,#" > "$OUT/g1/$f"; done
for f in play.js summarize.js; do git show $MAIN:research/small-games/$f | sed "s#const G='C:/Games/Claude/ZBallSwarm2/work/G2/game/';#const G=process.env.ZBALL_GAME;#; s#settings:{...(size===5#settings:{...JSON.parse(process.env.ZBALL_SET||'{}'),...(size===5#" > "$OUT/g2/$f"; done
grep -q ZBALL_SET "$OUT/g1/play.js" && grep -q ZBALL_SET "$OUT/g2/play.js" || { echo "settings patch did not apply"; exit 1; }
export ZBALL_GAME="$GAME"
for s in $SEEDS; do node "$OUT/g1/play.js" $s & node "$OUT/g2/play.js" 2 half $s off 10 & done; wait
node "$OUT/g1/analyse.js" base > "$OUT/g1/all.md"
mkdir -p "$OUT/g1s/all" && cp -r "$OUT/g1/data" "$OUT/g1s/all/" && cp "$OUT/g1/analyse.js" "$OUT/g1s/all/"
for s in $SEEDS; do mkdir -p "$OUT/g1s/$s/data" && cp "$OUT/g1/analyse.js" "$OUT/g1s/$s/" && cp "$OUT/g1/data/base-seed$s.json" "$OUT/g1s/$s/data/" && node "$OUT/g1s/$s/analyse.js" base > "$OUT/g1s/$s/out.md"; done
node "$OUT/g2/summarize.js" > "$OUT/g2/summary.txt"
SEEDS="$SEEDS" node "$HERE/g1table.js" "$OUT/g1s" > "$OUT/g1-table.md"
SEEDS="$SEEDS" node "$HERE/checkball.js" "$OUT/g2/results" > "$OUT/g2-table.md"
cat "$OUT/g1-table.md" "$OUT/g2-table.md"
