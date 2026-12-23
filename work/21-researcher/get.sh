#!/bin/sh
# get.sh DIR D54_001 ... : RoboMoCap's skeleton files (BVH, about 4 to 8 MB a session) straight from huggingface.co. Its .npz, .csv and .trc files are sent from another host that is refused here (us.aws.cdn.hf.co)
D=$1; shift; mkdir -p "$D"; R=https://huggingface.co/datasets/BitRobot/robomocap/resolve/main/actions/locomotion_posture_dynamics
for n in "$@"; do [ -s "$D/$n.bvh" ] || curl -sfL -m 300 -o "$D/$n.bvh" "$R/${n%_*}/session_${n#*_}/raw/mocap/Body0.bvh" || echo "$n failed"; ls -la "$D/$n.bvh" | awk '{print $5,$9}'; done
