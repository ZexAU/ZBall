# sh mk.sh GAMECOPY : the patch into a throwaway copy made from main 81b8db1 (it is put back first)
git -C $1 checkout -q -- src && python3 $(dirname $0)/patch.py $1
