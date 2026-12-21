#!/bin/sh
# Fetch Basketball-Reference season totals pages (2005-2025) into the folder given as $1.
# Polite: one page every 5 s (the site asks for under 20 requests a minute).
out="$1"; mkdir -p "$out"
for y in $(seq 2005 2025); do
  [ -f "$out/$y.html" ] || { curl -s -A "Mozilla/5.0" -o "$out/$y.html" -w "$y %{http_code}\n" "https://www.basketball-reference.com/leagues/NBA_${y}_totals.html"; sleep 5; }
done
