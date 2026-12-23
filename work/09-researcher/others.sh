#!/bin/sh
# other catches than the check's: another spot, another way he was running, and a man slower to go
S=$(python3 -c 'print(list(range(931,943)))')
V='"variants":{"bot far":{},"bot near":{"way":"near"},"bot straight":{"way":"straight"},"own far":{"bd":0},"own near":{"bd":0,"way":"near"},"own straight":{"bd":0,"way":"straight"},"bot far, waits .5":{"wait":0.5},"bot near, waits .5":{"wait":0.5,"way":"near"},"own far, waits .5":{"bd":0,"wait":0.5},"own near, waits .5":{"bd":0,"wait":0.5,"way":"near"}}'
for c in "top in" "top cross" "wing set" "corner in"; do set -- $c; echo "== $1 $2"
python3 run.py "other-$1-$2" "{\"seeds\":$S,\"until\":32,\"patch\":[\"all\"],\"spot\":\"$1\",\"run\":\"$2\",$V}"; done
