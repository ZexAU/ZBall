#!/bin/sh
# to the guard's side, from the same 24 catches as causes-far and combos-far
python3 run.py near-all "{\"seeds\":$(python3 -c 'print(list(range(931,947)))'),\"until\":40,\"patch\":[\"all\"],\"base\":{\"way\":\"near\"},\"variants\":{
\"as it is\":{},\"freshEyes 0\":{\"set\":{\"freshEyes\":0}},\"guardArrive 0\":{\"set\":{\"guardArrive\":0}},\"both 0\":{\"set\":{\"guardArrive\":0,\"freshEyes\":0}},
\"no reaction time\":{\"flags\":{\"lag0\":1}},\"knows the man stops\":{\"flags\":{\"stopslead\":1}},\"no plant\":{\"flags\":{\"noplant\":1}},\"no plant, brakes 50\":{\"flags\":{\"noplant\":1,\"hard\":1}},
\"comes in for brakes 3\":{\"flags\":{\"soft\":3}},\"comes in for brakes 1.5\":{\"flags\":{\"soft\":1.5}},\"no sag\":{\"flags\":{\"nosag\":1}},\"no reach-in\":{\"set\":{\"botSteal\":0}},\"soft 3, no reach-in\":{\"flags\":{\"soft\":3},\"set\":{\"botSteal\":0}},
\"put still at .25\":{\"fix\":{\"at\":0.24}},\"still and in place\":{\"fix\":{\"at\":0.24,\"place\":1}},\"in place, no reach-in\":{\"fix\":{\"at\":0.24,\"place\":1},\"set\":{\"botSteal\":0}},\"put still, no reach-in\":{\"fix\":{\"at\":0.24},\"set\":{\"botSteal\":0}},
\"man a body (stop+go 10)\":{\"flags\":{\"manbody\":1,\"manacc\":10}},\"man speeds up at 10\":{\"flags\":{\"manacc\":10}},\"waits .5\":{\"wait\":0.5},\"own\":{\"bd\":0},\"own, in place\":{\"bd\":0,\"fix\":{\"at\":0.24,\"place\":1}},\"bend 4: freshEyes 0\":{\"bendAt\":4,\"set\":{\"freshEyes\":0}}}}"
