#!/bin/sh
# fetch.sh: downloads the CMU clips used by tools/mocap/build-shot.js into /tmp/mocap (BVH conversion by cgspeed, mirrored on GitHub; CMU's own site is not reachable from the cloud).
# Licence: CMU places no restrictions on the use of the original dataset (docs/mocap-pipeline.md).
set -e
mkdir -p /tmp/mocap && cd /tmp/mocap
for c in 124_05 124_06; do
  curl -sL -o $c.zip https://raw.githubusercontent.com/Shriinivas/cmubvh/main/Sequence-113-128/124/Data/$c.zip && unzip -o -q $c.zip && rm $c.zip
done
ls -la /tmp/mocap
