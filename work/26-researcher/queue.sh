# all the runs of questions 1 and 2, four at a time. $1: the patched copy
G=$1; { for s in 11 12 13 14; do echo "GUARD=1.3 OUT=rows/q4-b13-$s.json node games.js $G b 1 $s 5 - b13"; done; for s in 11 12; do echo "GUARD=1.3 OUT=rows/q4-a13-$s.json node games.js $G a 1 $s 5 - a13"; done; for w in "a 1" "b 1" "today 0"; do n=${w% *}; for k in plain stop hands back; do echo "node persons.js $G $w 21 3 home $k q1-$n-home-$k-21"; echo "node persons.js $G $w 22 3 home $k q1-$n-home-$k-22"; done; for s in 23 24; do echo "node persons.js $G $w $s 4 away mix q1-$n-away-$s"; done; done
for m in "a 1 1" "b 1 1" "a 1 0" "today 0 1"; do echo "node meet.js $G $m 5 > rows/meet-$(echo $m | tr ' ' -).txt"; done; } | xargs -P 4 -d '\n' -I{} sh -c '{}'
echo done
