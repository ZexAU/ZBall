#!/bin/sh
# two or more things changed together, and the script's own rule (he bends only round a guard nearer than 2.2 m) widened to 4 m. $1: way
python3 run.py $2 "{\"seeds\":$(python3 -c 'print(list(range(931,947)))'),\"until\":40,\"patch\":[\"all\"],\"base\":{\"way\":\"$1\"},\"variants\":{
\"in place, no reach-in\":{\"fix\":{\"at\":0.24,\"place\":1},\"set\":{\"botSteal\":0}},
\"in place, reach, plant off\":{\"fix\":{\"at\":0.24,\"place\":1},\"set\":{\"botSteal\":0},\"flags\":{\"noplant\":1}},
\"in place, no reach, lag 0\":{\"fix\":{\"at\":0.24,\"place\":1},\"set\":{\"botSteal\":0},\"flags\":{\"lag0\":1}},
\"soft 3, no reach-in\":{\"flags\":{\"soft\":3},\"set\":{\"botSteal\":0}},
\"soft 3, no reach, stops\":{\"flags\":{\"soft\":3,\"stopslead\":1},\"set\":{\"botSteal\":0}},
\"man a body (stop+go 10)\":{\"flags\":{\"manbody\":1,\"manacc\":10}},
\"man a body, own\":{\"bd\":0,\"flags\":{\"manbody\":1,\"manacc\":10}},
\"own, in place\":{\"bd\":0,\"fix\":{\"at\":0.24,\"place\":1}},
\"bend 4: as it is\":{\"bendAt\":4},\"bend 4: freshEyes 0\":{\"bendAt\":4,\"set\":{\"freshEyes\":0}},
\"bend 4: both 0\":{\"bendAt\":4,\"set\":{\"freshEyes\":0,\"guardArrive\":0}},
\"bend 4: soft 3\":{\"bendAt\":4,\"flags\":{\"soft\":3}},\"bend 4: own\":{\"bendAt\":4,\"bd\":0}}}"
