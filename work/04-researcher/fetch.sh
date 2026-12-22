#!/bin/sh
# fetch.sh DIR : gets every recording opened in topic 04 into DIR (about 60 MB; the whole CMU library is not needed for them). The recordings are never saved in this repository.
# CMU: free for commercial projects, not to be sold as data. ACCAD: CC BY 3.0, name them. HDM05: CC BY-SA 3.0.
set -e   # ACCAD can be slow (minutes a file); run it again and it goes on where it stopped
H=$(cd "$(dirname "$0")" && pwd); mkdir -p "$1/cmu" "$1/accad" "$1/hdm"; cd "$1"
for c in 09_01 16_45 16_46 16_48 16_55 35_17 75_02 75_04 102_05 102_06 102_07 102_08 102_10 102_13 102_16 102_17 102_20 102_21 102_22 102_30 102_32 104_01 104_06 104_08 104_18 104_37 104_48 104_53 104_54 104_55 104_56 104_57 127_03 127_04 127_05 127_06 127_07 127_08 127_10 127_18 128_02 128_03 139_10 139_13 141_01 141_03 143_01 143_03; do
  s=$(printf %03d "$(echo "${c%_*}" | sed 's/^0*//')"); mkdir -p "cmu/$s"; curl -sfL -o "cmu/$s/$c.bvh" "https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/$s/$c.bvh"
done
A=https://accad.osu.edu/sites/accad.osu.edu/files
for z in Female1_bvh.zip Male1_bvh.zip Male2_bvh.zip sprint_BVH.ZIP Female1Running_c3d.zip Male1Running_c3d.zip Male2Running_c3d.zip; do d=accad/${z%.*}; mkdir -p "$d"; [ -s "$d.zip" ] || { curl -sfL --speed-limit 1000 --speed-time 60 -o "$d.part" "$A/$z"; mv "$d.part" "$d.zip"; }; unzip -qo "$d.zip" -d "$d"; done
python3 "$H/zip-part.py" https://zenodo.org/api/records/25236053/files/HDM05.zip/content hdm '(HDM_mm_05-03_0[23]|HDM_dg_05-03_01)_120\.amc$|HDM_(mm|dg)\.asf$'
find . -name '*.bvh' -o -name '*.amc' | wc -l
