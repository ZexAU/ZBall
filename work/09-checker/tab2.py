# python3 tab2.py files: the check's own count (guard under 0.15 m ahead, man under 3.5 m from the rim), stopped when the man is nearer than LIM m to the rim,
# because my man never shoots and runs on where the check's man lets go. "wide" = or the guard is ahead of him but over 1 m to the side at 2.5 m from the rim
import json,sys,math,collections
D=collections.OrderedDict()
for f in sys.argv[1:]:
    for l in open(f):
        r=json.loads(l)
        if not r.get('bad'): D.setdefault((r['v'],r['w']),[]).append(r)
def op(r,lim): return any(lim<=q[1]<3.5 and q[2]<0.15 for q in r['row'])
def wide(r):
    q=next((q for q in r['row'] if q[1]<=2.5),None)
    return bool(q) and (q[2]<0.15 or math.sqrt(max(0,q[4]**2-q[2]**2))>1)
print('%-24s %-5s %3s | open, man no nearer than: 1.2  1.5  2.0  2.5 | at 2.5 m guard behind or over 1 m wide | reached 2.5 m'%('variant','way','n'))
for (v,w),R in D.items(): print('%-24s %-5s %3d | %3d %3d %3d %3d | %3d | %3d'%(v,w,len(R),*[sum(op(r,l) for r in R) for l in (1.2,1.5,2,2.5)],sum(map(wide,R)),sum(any(q[1]<=2.5 for q in r['row']) for r in R)))
