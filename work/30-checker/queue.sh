# bash queue.sh GAME [jobs at once]: every line of jobs.txt not yet in rows/
G=$1; mkdir -p rows; while IFS=$'\t' read -r n j; do [ -s rows/$n.json ] || printf '%s\0%s\0' "$n" "$j"; done < jobs.txt | xargs -0 -P ${2:-3} -n 2 sh -c 'node run.js '$G' rows/$0.json "$1" >> rows/log.txt 2>&1'
