#!/bin/sh
# fetch-real.sh DIR: downloads the CMU captures of tools/motion-oneshot/real-moves.js (subjects 102, 104, 16, 09, 127 and 143), as BVH, into DIR. Licence: as fetch.sh.
set -e
mkdir -p "$1" && cd "$1"
B=https://raw.githubusercontent.com/Shriinivas/cmubvh/main
for c in 102_01 102_02 102_03 102_04 102_05 102_06 102_07 102_08 102_10 102_13 102_14 102_16 102_17 102_18 102_19 102_20 102_21 102_24 102_25 102_26 102_27 102_28 102_29 102_30 102_32 102_33 16_08 16_35 16_36 16_45 16_46 16_57 09_01 09_04 09_07 127_05 127_07 127_08 143_01 143_02 104_06 104_08 127_18 127_19 127_20 143_42; do
  case $c in 102*) d=Sequence-102-111/102;; 104*) d=Sequence-102-111/104;; 16*) d=Sequence-015-019/16;; 09*) d=Sequence-001-009/09;; 127*) d=Sequence-113-128/127;; 143*) d=Sequence-141-144/143;; esac
  curl -sfL -o "$c.zip" "$B/$d/Data/$c.zip" && unzip -o -q "$c.zip" && rm "$c.zip"
done
ls | wc -l
