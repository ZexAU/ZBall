# film startframe step out : 10 columns, rows A,B,C side then A,B,C front
F=/home/user/lab/work/36-researcher/films-mixed
T="select='gte(n,$2)*not(mod(n-$2,$3))*lt(n,$2+10*$3)'"
f="[0:v]$T,split=6[a][b][c][d][e][g];"
i=0; for L in a b c; do f="$f[$L]crop=300:400:$((i*420+60)):20,scale=150:200,tile=10x1[r$i];"; i=$((i+1)); done
j=0; for L in d e g; do f="$f[$L]crop=300:360:$((j*420+60)):470,scale=150:180,tile=10x1[r$i];"; i=$((i+1)); j=$((j+1)); done
f="$f[r0][r1][r2][r3][r4][r5]vstack=6"
ffmpeg -v error -y -i $F/$1.mp4 -filter_complex "$f" -frames:v 1 -fps_mode vfr $4
