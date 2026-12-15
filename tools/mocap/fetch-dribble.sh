#!/bin/sh
# fetch-dribble.sh: downloads the CMU subject 06 crossover clips used by tools/mocap/crossover-ref.js into /tmp/mocap-dribble (cgspeed BVH conversion, mirrored on GitHub).
set -e
mkdir -p /tmp/mocap-dribble && cd /tmp/mocap-dribble
for c in 06_12 06_13 06_14; do
  curl -sL -o $c.zip https://raw.githubusercontent.com/Shriinivas/cmubvh/main/Sequence-001-009/06/Data/$c.zip && unzip -o -q $c.zip && rm $c.zip
done
ls -la /tmp/mocap-dribble
