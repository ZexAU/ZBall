# question 4: 20 minutes each way, seeds 11-14 of 5 minutes, sides change every round
G=$1; for s in 11 12 13 14; do echo "a 1 $s 5 - a"; echo "b 1 $s 5 - b"; echo "today 0 $s 5 - t0"; echo "today 0 $s 5 r2 t2"; done | xargs -P 4 -L 1 sh -c 'OUT=rows/q4-$5-$2.json node games.js '$G' $0 $1 $2 $3 $4 $5'
echo done
