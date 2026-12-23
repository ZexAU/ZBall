# wild.sh: 40 tries of 20 s with CJ's own way to lose it, and the wild stick with the hidden help off; four at a time
cd "$(dirname "$0")"; for w in E F C; do for p in 0-14 14-27 27-40; do echo "$w help swap $p"; done; done > /tmp/jobs; for w in E F N; do for p in 0-14 14-27; do echo "$w nohelp stick $p"; done; done >> /tmp/jobs
xargs -P 4 -L 1 sh -c 'node cases.js $0 $1 1 $2 $3 > wild/$0-$1-$2-$3.json' < /tmp/jobs
