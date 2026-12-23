# quick.sh "set" [moments]: the short table of the three new men side by side
for w in ${W:-none lean wait both}; do node count.js $w ${2:-3} "$1" > /tmp/q-$w.txt 2>&1 & done; wait
for w in ${W:-none lean wait both}; do echo "== $w $1"; if [ -n "$V" ]; then cat /tmp/q-$w.txt; else grep -E "^[a-zA-Z0-9]" /tmp/q-$w.txt | sed -E 's/ \| (flights|in hand|pull|down|still|under|palm|arm|step|in leg|waits).*//' | tr '\n' ';' | sed 's/  */ /g' | cut -c1-900; echo; grep -E "^ALL|Error" /tmp/q-$w.txt; fi; done
