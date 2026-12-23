#!/bin/sh
# capped.sh GAME: two copies of the patched game with one line more: ../gcap (R2 gives 5.05 m/s, no more) and ../gslow (every speed the game asks for times 0.4, as in a dribble move)
for n in gcap gslow; do cp -r $1 $1/../$n; f=$(grep -l "const moveSpeedMult" $1/../$n/src/*.js); sed -i 's/const moveSpeedMult *=/const moveSpeedMult0 =/' $f
if [ $n = gcap ]; then echo "const moveSpeedMult = () => stance.mode === 'sprint' ? moveSpeedMult0() * Math.min(1, 5.05 / curStance().top()) : moveSpeedMult0();" >> $f; else echo "const moveSpeedMult = () => 0.4 * moveSpeedMult0();" >> $f; fi; done
