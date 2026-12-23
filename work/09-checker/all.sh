# sh all.sh <name> <from> <to> [variants]   four at a time; needs ANG or DRIVE in the environment
n=$1; a=$2; b=$3; v=$4; k=$(( (b-a+4)/4 ))
for i in 0 1 2 3; do s=$((a+i*k)); e=$((s+k-1)); [ $e -gt $b ] && e=$b; node stage.js $s $e out/$n-$i.jsonl $v & done; wait
cat out/$n-[0-3].jsonl > out/$n.jsonl; rm out/$n-[0-3].jsonl
