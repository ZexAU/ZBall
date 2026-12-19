#!/usr/bin/env python3
# How soon a 5v5 man does something with a ball he has just got: from "-> held" or "mate -> ..." (he has it) to his first pass, shot or dribble, from whole game logs.
#   python3 mediator/checks/first-move.py <folder with game-5v5-*.txt> [from to step]   (branch night-1218, unpacked)
import sys, re, collections
a, (f, t, st) = sys.argv[1], (map(int, sys.argv[2:5]) if len(sys.argv) > 4 else (1, 200, 4))
H = re.compile(r'^\s*([\d.]+)s HANDLE (\w+) -> (\w+) ?\(?(.*)'); first = collections.defaultdict(list); passAll = []; kinds = collections.Counter()
for sd in range(f, t + 1, st):
    got = None; dead = False
    for l in open(f'{a}/game-5v5-{sd}.txt'):
        m = H.match(l)
        if not m: continue
        T, x, y, why = float(m[1]), m[2], m[3], m[4]; kinds[f'{x} -> {y} ({re.sub(r"[-0-9.]+", "#", why)[:44]}'] += 1
        if x in ('free', 'mate', 'receive') and y in ('held', 'dribble'): got = None if 'inbound' in why or 'throw' in why else T; n = 0; continue
        if got is None: continue
        if y == 'dribble' and x == 'held' and n == 0: first['dribble'].append(T - got); n = 1
        elif x in ('held', 'dribble') and y in ('free', 'mate'):
            k = 'pass' if 'pass' in why.lower() else 'shot or other'
            if n == 0: first[k].append(T - got)
            if k == 'pass': passAll.append(T - got)
            got = None
if '--kinds' in sys.argv: [print(v, k) for k, v in kinds.most_common(40)]
def q(v): v = sorted(v); return f"n {len(v):6d}  median {v[len(v)//2]:.2f} s   under 0.1 s {100*sum(x < .1 for x in v)/len(v):3.0f}%   under 0.25 s {100*sum(x < .25 for x in v)/len(v):3.0f}%   under 0.5 s {100*sum(x < .5 for x in v)/len(v):3.0f}%" if v else 'none'
for k, v in first.items(): print(f'{k:14s} {q(v)}')
print(f"{'any first move':14s} {q(sum(first.values(), []))}"); print(f"{'every pass':14s} {q(passAll)}")
