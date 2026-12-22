#!/usr/bin/env bash
# fetch.sh OUT : gets the recordings named in ids.txt and nothing else, eight at a time. They are not kept in this repo.
# CMU: the BVH copy by Bruce Hahne, as held by una-dinosauria. ACCAD and 100STYLE: a second-hand copy with the feet nailed (see results/06-data.md).
# The first-hand files: https://accad.osu.edu/research/motion-lab/system-data (Male1_bvh.zip, Male2_bvh.zip, Female1_bvh.zip) and https://zenodo.org/record/8127870 (100STYLE.zip).
O=${1:?folder}; D=$(cd "$(dirname "$0")" && pwd); mkdir -p "$O"; P=https://github.com/fr4j4/pixel-series-mocap/releases/download/clips-100style-v1
while read -r id; do case "$id" in
  [0-9]*) echo "https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/$(printf %03d "$((10#${id%%_*}))")/$id.bvh $id.bvh" ;;
  Male*|Female*) echo "https://raw.githubusercontent.com/fr4j4/pixel-series-mocap/main/clips/accad/${id%%_*}_bvh/$id.json.gz $id.json.gz" ;;
  *) echo "$P/100style-${id%%_*}.tar ${id%%_*}.tar" ;;
esac; done < "$D/ids.txt" | sort -u | xargs -P 8 -L 1 sh -c '[ -s "$0/$2" ] || { curl -fsSL -o "$0/$2.part" "$1" && mv "$0/$2.part" "$0/$2"; } || echo "missing $2"' "$O"
