# sh pulljobs.sh GAME LIST : each line "name json", four at a time, rows in pull/name.json
H=$(cd "$(dirname "$0")"; pwd); xargs -P 4 -d '\n' -I{} sh -c 'n=${1%% *}; [ -s "$3/pull/$n.json" ] || node $3/pull.js $2 $3/pull/$n.json "${1#* }" > /dev/null 2>>/tmp/pull.err' _ {} $1 $H < $2
