#!/bin/sh
# sweep.sh SET... : measure.js short for each setting, four at a time, the lines that matter
for w in "$@"; do echo "$w"; done | xargs -P4 -I{} sh -c 'node measure.js short "{}" > "/tmp/sw-$(echo {} | tr ",=." "___")"'
for w in "$@"; do echo "== $w"; grep -E "${ROWS:-^(run  |run, then|side|change|ALL|from)}" "/tmp/sw-$(echo $w | tr ',=.' '___')" | cut -c1-${WIDE:-330}; done
