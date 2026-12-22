#!/usr/bin/env bash
# fetch.sh OUT : the recordings my scripts read, into OUT/cmu and OUT/accad. Nothing of them is kept in this repo.
O=${1:?folder}; mkdir -p "$O/cmu" "$O/accad"; B=https://accad.osu.edu/sites/accad.osu.edu/files
for c in 102_{15,16,23,24,25,28,29} 139_{10,11,12,13,14,19,28,29,30,31,33,34} 77_{02,03,10,11,12,13,33} 143_{01,32,42} 141_{01,02,19,25} 140_{06,07} 82_{08,09,10} 113_{01,21} 137_{28,41} 144_{33,34} 07_{01,02,04} 08_{01,04} 16_{15,31,35} 35_{01,17} 09_01 40_03 41_05 69_{01,40} 135_02 131_08 06_13; do echo "$c"; done |
  xargs -P 6 -I{} sh -c '[ -s "$0/cmu/{}.bvh" ] || { p=$(printf %03d $(echo {} | cut -d_ -f1 | sed "s/^0*//")); curl -fsSL -o "$0/cmu/{}.part" https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/$p/{}.bvh && mv "$0/cmu/{}.part" "$0/cmu/{}.bvh"; } || echo missing {}' "$O"
for z in Male1_bvh Male2_bvh Female1_bvh Male1Running_c3d Male2Running_c3d Female1Running_c3d; do curl -fsSL -o "$O/accad/$z.zip" "$B/$z.zip" && mkdir -p "$O/accad/x_$z" && unzip -qo "$O/accad/$z.zip" -d "$O/accad/x_$z"; done
