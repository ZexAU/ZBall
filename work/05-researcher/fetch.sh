#!/bin/sh
# fetch.sh DIR : downloads the CMU recordings named in clips.txt (BVH, the cgspeed conversion) into DIR/<person>/. The recordings are never kept in this repository.
# Terms (mocap.cs.cmu.edu): "You may include this data in commercially-sold products, but you may not resell this data directly".
set -e
here=$(cd "$(dirname "$0")" && pwd); mkdir -p "$1"; cd "$1"
B=https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/09a07f54f3bbb58797325f009282d0b2048a2871/data
for c in $(cat "$here/clips.txt"); do p=$(printf %03d "$(echo "${c%_*}" | sed 's/^0*//')"); mkdir -p $p; [ -s $p/$c.bvh ] || curl -sfL -o $p/$c.bvh $B/$p/$c.bvh; done
find . -name '*.bvh' | wc -l
