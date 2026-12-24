for a in 0 90 -90 135 -135 180; do echo "== $a"; node start.js $1 $a | awk 'NR%2==1'; done
