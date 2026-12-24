# looks.sh: the picture sheets of 34-check.md, from the kept poses in /tmp/d (play.js with CAP)
export CHROMIUM_PATH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome; B=/home/user/build; s() { for i in $(seq $1 $2 $3); do echo $i:$4; done; }
run() { node look.js $B /tmp/d $1 pics/$2.jpg "${@:3}"; }
run c1 1v1-worst-before 14682:1 12328:1 5002:1 7758:0 11155:0 8188:0 11057:1 15180:1 1329:0 10036:0 &
run c1 1v1-worst-after 8188:0 11057:1 15180:1 1329:0 17995:1 14670:0 4721:1 14690:1 4752:0 15215:0 &
run c2 2v2-worst-before 12633:3 10514:0 2086:1 1576:3 3480:3 1561:0 7434:0 11980:3 7435:1 11225:3 & wait
run c2 2v2-worst-after 1561:0 7430:1 11965:0 10509:0 13707:2 11974:3 1570:1 3460:1 11233:3 11207:2 &
run c1 follow-through $(s 8180 2 8198 0) &
run c1 two-hands $(s 11745 3 11769 0) & wait
run c1 leap-11084 $(s 11080 1 11088 0) &
run c2 swap-2086 $(s 2082 1 2091 1) &
run c2 let-go-11245 $(s 11242 1 11248 1) & wait
run c3 swing-954 $(s 950 1 958 3) &
run c3 let-go-12283 $(s 12278 2 12294 0) & wait
p() { for i in ${@:2}; do echo $(($1 * 1000 + i)):0; done; }   # a case of person.js
run p person-jump $(p 1 35 42 46 52 60 75 90 96 101 104 108) &
run p person-L2-jump $(p 4 35 42 46 52 60 75 90 96 101 104 108) &
run p person-run-jump $(p 5 35 40 42 46 52 60 70 79 82 86 92) & wait
ZOOM=1 run p person-close $(p 1 35 52 75 96) $(p 7 80) $(p 11 70) &
run c3 follow-2v2-17444 $(s 17440 1 17450 0) & wait
