#!/bin/sh
# fetch.sh DIR : gets the recordings named in ids-cmu.txt and ids-ballplay.txt into DIR/cmu and DIR/bp. Never put them in this repo.
# CMU's own page asks "Please don't crawl this database!", so its files come from a GitHub copy of the cgspeed BVH version.
set -e
H=$(cd "$(dirname "$0")" && pwd); D=${1:?where to}; mkdir -p "$D/cmu" "$D/bp"
CMU=https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/09a07f54f3bbb58797325f009282d0b2048a2871/data
V1=https://raw.githubusercontent.com/wyhuai/SkillMimic/75e9646d8618308d6d4783734c39a31b16e7650e
V2=https://raw.githubusercontent.com/wyhuai/SkillMimic-V2/8b82f86a88e7e628466cbf94cab83d658b3baf7d
while read -r i; do printf '%s %s\n' "$CMU/$(printf %03d "$(echo "${i%_*}" | sed 's/^0*//')")/$i.bvh" "$D/cmu/$i.bvh"; done < "$H/ids-cmu.txt" > "$D/list"
while read -r r p; do [ "$r" = SkillMimic ] && u=$V1 || u=$V2; printf '%s %s\n' "$u/$p" "$D/bp/$(basename "$p")"; done < "$H/ids-ballplay.txt" >> "$D/list"
xargs -P 6 -n 2 sh -c '[ -s "$2" ] || curl -sfL --retry 3 -o "$2" "$1" || echo "could not get $1"' _ < "$D/list"
# then: python3 ballplay_dump.py MOTION D/json D/bp/*.pt ; SLOW='^(143|33|34|141)_' node load.js MOTION D/j D/cmu/*.bvh D/json/*.json ; python3 table.py D/j clips.txt
