#!/bin/sh
# one thing changed at a time, from the same moments (half a second before the catch). $1: way, $2: name of the output
python3 run.py $2 "{\"seeds\":$(python3 -c 'print(list(range(931,947)))'),\"until\":40,\"patch\":[\"all\"],\"base\":{\"way\":\"$1\"},\"variants\":{
\"as it is\":{},\"freshEyes 0\":{\"set\":{\"freshEyes\":0}},\"guardArrive 0\":{\"set\":{\"guardArrive\":0}},\"both 0\":{\"set\":{\"guardArrive\":0,\"freshEyes\":0}},
\"no reaction time\":{\"flags\":{\"lag0\":1}},\"no guess ahead\":{\"flags\":{\"nolead\":1}},\"knows the man stops\":{\"flags\":{\"stopslead\":1}},
\"no plant\":{\"flags\":{\"noplant\":1}},\"no plant, brakes 50\":{\"flags\":{\"noplant\":1,\"hard\":1}},
\"comes in for brakes 3\":{\"flags\":{\"soft\":3}},\"comes in for brakes 1.5\":{\"flags\":{\"soft\":1.5}},
\"no sag\":{\"flags\":{\"nosag\":1}},\"no reach-in\":{\"set\":{\"botSteal\":0}},
\"put still at .25\":{\"fix\":{\"at\":0.24}},\"still and in place\":{\"fix\":{\"at\":0.24,\"place\":1}},
\"man brakes as a body\":{\"flags\":{\"manbody\":1}},\"man speeds up at 10\":{\"flags\":{\"manacc\":10}},\"both speed up at 10\":{\"flags\":{\"manacc\":10,\"guardacc\":10}},
\"waits .5\":{\"wait\":0.5},\"waits .75\":{\"wait\":0.75},\"no sprint\":{\"sprint\":0}}}"
