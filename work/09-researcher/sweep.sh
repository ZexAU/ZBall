#!/bin/sh
# the answer tried from the other side: the guard put exactly on his place at .24 s, but coming out at the man at 0, 1, 2, 3 m/s (no reach-ins)
S1=$(python3 -c 'print(list(range(931,947)))'); S2=$(python3 -c 'print(list(range(951,967)))')
f(){ echo "\"$3 v$2\":{\"way\":\"$3\",\"fix\":{\"at\":0.24,\"place\":1,\"v\":$2},\"set\":{\"botSteal\":0}$1}"; }
P=',"flags":{"noplant":1}'; Q=',"bd":0'
g(){ f "$1" "$2" "$3" | sed "s/ v/ $4 v/"; }
echo "== speed at which he comes out"; python3 run.py sweep "{\"seeds\":$S1,\"until\":40,\"patch\":[\"all\"],\"variants\":{$(f '' 0 far),$(f '' 1 far),$(f '' 2 far),$(f '' 3 far),$(f '' 0 near),$(f '' 1 near),$(f '' 2 near),$(f '' 3 near),$(g "$P" 3 far noplant),$(g "$P" 3 near noplant),$(g "$Q" 3 far own),$(g "$Q" 3 near own)}}"
echo "== the main lines again on seeds not used before"
r(){ echo "\"$1 $2\":{\"way\":\"$1\"$3}"; }
python3 run.py again "{\"seeds\":$S2,\"until\":40,\"patch\":[\"all\"],\"variants\":{$(for w in far near; do r $w 'as it is' ''; echo ,; r $w 'no reach-in' ',"set":{"botSteal":0}'; echo ,; r $w 'soft 3' ',"flags":{"soft":3}'; echo ,; r $w 'soft 3, no reach-in' ',"flags":{"soft":3},"set":{"botSteal":0}'; echo ,; r $w 'in place, no reach-in' ',"fix":{"at":0.24,"place":1},"set":{"botSteal":0}'; echo ,; r $w 'no plant' ',"flags":{"noplant":1}'; echo ,; r $w own ',"bd":0'; echo ,; done; r straight 'soft 3, no reach-in' ',"flags":{"soft":3},"set":{"botSteal":0}')}}"
