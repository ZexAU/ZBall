node plays.js '[[0,"0"],[1,"W"],[6]]' '[[0,"0"],[1,"W"],[3,"D"],[5]]' '[[0,"0"],[1,"W"],[3,"S"],[5]]' '[[0,"0"],[1,"S"],[4]]'  '[[0,"0"],[1,"D"],[4]]' &
wait; (node measure.js /home/user/game /home/user/raw short "$1"|tail -2) & node fuzz.js - - "$1" & wait
