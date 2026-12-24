# python3 pulltab.py PREFIX... : pull back and shoot: medians. gap at the pull; his and the guard's speed then; the widest gap in the 1.5 s after it and when; how long it stays 0.4 m wider than at the pull; gap at the ask and at the let-go; the game's contest; in; blocked or lost
import json,glob,sys,re,os
D=os.path.dirname(os.path.abspath(__file__))+'/pull/'; m=lambda a:sorted(a)[len(a)//2] if a else float('nan')
print('%-26s %3s %5s %5s %5s | %5s %5s %5s | %5s %5s %5s %5s %5s | %4s %4s %5s %5s'%('','n','gap0','vman','vgrd','most','at s','wide','ask s','gap','let s','gap','rim','cont','in','lost','touch'))
for f in sorted(glob.glob(D+'*.json')):
    n=os.path.basename(f)[:-5]
    if len(sys.argv)>1 and not any(re.match(a,n) for a in sys.argv[1:]): continue
    A=json.load(open(f))['rows']; R=[r for r in A if 't0' in r]; X=lambda k:m([r[k] for r in R if r.get(k) is not None]); g=[r['gaps'][:16] for r in R]
    print('%-26s %3d %5.2f %5.1f %5.1f | %5.2f %5.1f %5.1f | %5.2f %5.2f %5.2f %5.2f %5.1f | %4.2f %3.0f%% %3.0f%% %3.0f%%'%(n,len(R),X('R0'),X('v0'),X('g0'),m([max(q) for q in g]),m([q.index(max(q))/10 for q in g]),m([sum(1 for v in r['gaps'] if v>r['R0']+0.4)/10 for r in R]),X('ask'),X('Ra'),X('rel'),X('Rr'),X('dr'),X('con'),100*sum(r['end']=='made' for r in R)/len(R),100*sum(bool(r.get('lost')) for r in R)/len(R),100*sum(r['touch'] for r in R)/len(R)))
