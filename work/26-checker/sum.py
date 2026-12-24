# python3 -I sum.py rows/ : my tables. by = 0.3 m nearer the rim within 3.5 m (the data's own rule, counted by my code); clean = the same, for 0.25 s running; first = before any loose ball
import json, sys, glob, os, collections
G = collections.OrderedDict()
for f in sorted(glob.glob(os.path.join(sys.argv[1], '*.json'))):
    n = os.path.basename(f)[:-5].rsplit('-', 1)[0]; G.setdefault(n, []).extend(json.load(open(f))['rows'])
def line(n, R):
    N = len(R); p = lambda k: f"{100*sum(1 for r in R if k(r))/N:3.0f}%"; m = lambda a: f"{sorted(a)[len(a)//2]:.2f}" if a else '-'
    s = [r['shot'] for r in R if r.get('shot')]; pts = 200*sum(r['end'] == 'made' for r in R)/N
    print(f"{n:22s} {N:4d} by {p(lambda r: r['by'])} theirs {p(lambda r: r['theirs'])} clean {p(lambda r: r['by25'])} first {p(lambda r: r['byFirst'])} loose {p(lambda r: r['loose'])} taken {p(lambda r: r['end']=='taken')} out {p(lambda r: r['end']=='out')} pts {pts:4.0f} gap@shot {m([x['R'] for x in s])} rimside {100*sum(x['front'] for x in s)/max(1,len(s)):3.0f}%", *(f"{t}:{p2}" for t in ('home','away') for q in [[r for r in R if r['team']==t]] if q and len(q) < N for p2 in [f"{100*sum(r['by'] for r in q)/len(q):.0f}%"]))
for n, R in G.items(): line(n, R)
for w in ('a', 'b', 'today', 'newtoday'):
    R = [r for n, q in G.items() if n == 'q4-' + w for r in q]
    if R: print(w, {k: f"{sum(r['by'] for r in q)}/{len(q)}" for k in sorted({r['kind'] for r in R}) for q in [[r for r in R if r['kind'] == k]]})
