sh back2.sh > /tmp/b2.log 2>&1
for r in 0 1; do for p in 0 0.1 0.2 0.3 -0.3; do echo "$r $p"; done; done | xargs -P 4 -L1 sh -c 'timeout 300 node chase.js /home/user/g31 $0 $1 10' > chase.txt 2>&1
D='"stand":1,"shield":1,"ease":1'; O="$D,\"square\":1,\"chest\":1,\"trust\":1,\"mem\":1,\"run\":1,\"reach\":1"; M="$D,\"square\":1,\"chest\":1,\"run\":1,\"reach\":1"
for sd in 1 2 3; do for v in "L|$D" "M|$M" "O|$O"; do echo "off${v%%|*}-$sd {\"way\":\"t\",\"off\":\"mix\",\"seed\":$sd,\"secs\":420,\"duel\":{${v#*|}}}"; echo "def${v%%|*}-$sd {\"way\":\"t\",\"def\":\"l2\",\"seed\":$sd,\"secs\":420,\"duel\":{${v#*|}}}"; done; done > list3.txt
sh jobs.sh /home/user/g31 list3.txt; echo done > /tmp/q.done
