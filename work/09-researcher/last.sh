#!/bin/sh
# the guard's speed taken away, where he is, at .35 s or at .455 s (just before he can see the man go); nothing else, no reach-ins
f(){ echo "\"$1 still at $2\":{\"way\":\"$1\",\"fix\":{\"at\":$2},\"set\":{\"botSteal\":0}}"; }
python3 run.py last "{\"seeds\":$(python3 -c 'print(list(range(931,947)))'),\"until\":40,\"patch\":[\"all\"],\"variants\":{$(f far 0.35),$(f far 0.455),$(f near 0.35),$(f near 0.455)}}"
