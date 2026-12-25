#!/bin/bash
# feet.sh : feet37.js for every man, four at a time, one file
cd "$(dirname "$0")"; mkdir -p out; for n in ${@:-B one two}; do for p in go,stop t45,t90 t180,ease,jogR2; do echo "$n $p"; done; done | xargs -P 4 -L 1 bash -c 'PLAYS=$1 node feet37.js $0 > /tmp/feet-$0-$1.txt'; for n in ${@:-B one two}; do cat /tmp/feet-$n-go,stop.txt /tmp/feet-$n-t45,t90.txt /tmp/feet-$n-t180,ease,jogR2.txt; done
