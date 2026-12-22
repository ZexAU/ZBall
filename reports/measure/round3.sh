#!/bin/sh
# round3.sh GAME OUT NAME=k=v,k=v [NAME=...]: Round 3's games. Every setting on the same seeds: G1's 5v5 and G2's 2v2 half court, 10-minute games, IQ 100,
# explore 0, fouls off, on the game checkout GAME; results in OUT/<NAME>/g1 and g2. NAME= alone is the defaults. A game already in OUT is not played again,
# so a stopped run goes on where it was. The scripts are read from the branch main (MAIN=origin/main to read the remote's), as measure.sh does.
#   SEEDS="31 32 ..." (default 31 to 46, the builders'; checkers take 51 to 66), JOBS=4 games at a time.
#   sh reports/measure/round3.sh . /tmp/out base= fix=planBody=1 && node reports/measure/table3.js /tmp/out base fix
set -e
GAME=$(cd "$1" && pwd)/ ; OUT=$2 ; shift 2 ; MAIN=${MAIN:-main} ; JOBS=${JOBS:-4}
SEEDS=${SEEDS:-"31 32 33 34 35 36 37 38 39 40 41 42 43 44 45 46"}
mkdir -p "$OUT" ; OUT=$(cd "$OUT" && pwd)
for a in "$@"; do n=${a%%=*} ; mkdir -p "$OUT/$n/g1" "$OUT/$n/g2"
  node -e 'const o={};for(const kv of process.argv[1].split(",").filter(Boolean)){const[k,v]=kv.split("=");o[k]=isNaN(+v)?v:+v}console.log(JSON.stringify(o))' "${a#*=}" > "$OUT/$n/set.json"
  git show $MAIN:research/real-game/play.js | sed "s#const GAME_DIR = 'C:/Games/Claude/ZBallSwarm2/work/G1/game';#const GAME_DIR = process.env.ZBALL_GAME;#; s#settings: { fiveOn: 1,#settings: { ...JSON.parse(process.env.ZBALL_SET || '{}'), fiveOn: 1,#" > "$OUT/$n/g1/play.js"
  git show $MAIN:research/small-games/play.js | sed "s#const G='C:/Games/Claude/ZBallSwarm2/work/G2/game/';#const G=process.env.ZBALL_GAME;#; s#settings:{...(size===5#settings:{...JSON.parse(process.env.ZBALL_SET||'{}'),...(size===5#" > "$OUT/$n/g2/play.js"
  grep -q ZBALL_SET "$OUT/$n/g1/play.js" && grep -q ZBALL_SET "$OUT/$n/g2/play.js" || { echo "settings patch did not apply"; exit 1; }
done
export ZBALL_GAME="$GAME" OUT
for s in $SEEDS; do for a in "$@"; do n=${a%%=*}; echo "$n $s g1"; echo "$n $s g2"; done; done | xargs -P "$JOBS" -L 1 sh -c '
  export ZBALL_SET="$(cat "$OUT/$1/set.json")"
  if [ "$3" = g1 ]; then [ -s "$OUT/$1/g1/data/base-seed$2.json" ] || node "$OUT/$1/g1/play.js" $2 | sed "s/^/$1 /"
  else [ -s "$OUT/$1/g2/results/2v2-half-s$2.json" ] || node "$OUT/$1/g2/play.js" 2 half $2 off 10 | sed "s/^/$1 /"; fi' _
