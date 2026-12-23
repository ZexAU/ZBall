# python3 split.py files: the counts by how fast the man was running at the catch, and where the guard is when the man is 2.5 m from the rim
import json,sys,math
from tab import past,opn
R=[]
for f in sys.argv[1:]:
    for l in open(f):
        r=json.loads(l)
        if not r.get('bad'): R.append(r)
med=lambda v:sorted(v)[len(v)//2] if v else float('nan')
print('open / n by the man\'s speed at the catch: under 1, 1 to 3, over 3 m/s  | first time 2.5 m from the rim: n, guard ahead of him along his line, to the side of it (medians), more than 0.8 m wide')
for v in dict.fromkeys(r['v'] for r in R):
    for w in ('far','near'):
        S=[r for r in R if r['v']==v and r['w']==w]
        b=[[r for r in S if lo<=r['mv']<hi] for lo,hi in ((0,1),(1,3),(3,9))]
        P=[]
        for r in S:
            q=next((q for q in r['row'] if q[1]<=2.5),None)
            if q: P.append((q[2],math.sqrt(max(0,q[4]**2-q[2]**2))))
        print('%-20s %-5s %s | %d %.2f %.2f %d'%(v,w,'  '.join('%2d/%2d'%(sum(map(opn,x)),len(x)) for x in b),len(P),med([p[0] for p in P]),med([p[1] for p in P]),sum(p[1]>.8 for p in P)))
