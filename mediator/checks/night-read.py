#!/usr/bin/env python3
# Reads a night of tools/stall-hunt.js as the Mediator did on 20 Dec, in one go, a line a question and an explore level (0 = normal games). Written so that two nights are counted alike.
#   python3 mediator/checks/night-read.py <folder with track/ and logs/ (.gz)> 1-1000        (about 2 minutes on two cores for 1,000 games)
# Also: backcourt-passes.py, night-choices.py (M122), looks-like-basketball.py; the sim: measure.js --into a COPY of numbers.json (never --out: no height in it), then mirror.py --games 350 --copies 10.
import sys,gzip,re,math,bisect,collections,random,os,statistics
from multiprocessing import Pool
D=sys.argv[1]; LO,HI=map(int,(sys.argv[2] if len(sys.argv)>2 else '1-1000').split('-')); C=collections.Counter
HD=re.compile(r'^\s*([\d.]+)s HANDLE (\S+) -> (\S+) \((.*)$'); CH=re.compile(r'^\s*([\d.]+)s CHOICE (\w+) (off|def|ball) (\w+) .* (top|drawn) of (.*)$'); tm=lambda l: float(l.split('s ')[0])
def game(s):
    try: f=gzip.open(f'{D}/track/game-5v5-{s}.tsv.gz','rt')
    except FileNotFoundError: return None
    R=[];P=[];h=None
    for l in f:
        x=l.rstrip('\n').split('\t')
        if x[0]=='G': e=float(x[3])
        elif x[0]=='H' and x[1]=='R': h={k:i for i,k in enumerate(x[2:],1)}
        elif x[0]=='R': R.append(x)
        elif x[0]=='P': P.append(x)
        elif x[0] in 'Ff': break
    T=[float(r[h['t']]) for r in R]; PT=[float(p[9]) for p in P]; seats=[k[:-2] for k in h if k.endswith('_x')]; c=C(); L=[]; at=lambda t: R[max(0,min(len(R)-1,bisect.bisect_left(T,t)-1))]; pos=lambda r,q:(float(r[h[q+'_x']]),float(r[h[q+'_z']]))
    for p in P:
        if p[8]=='1': continue
        c['poss']+=1; c['pts']+=int(p[5]); c['end '+p[4]]+=1; L.append(float(p[10])-float(p[9]))
        if p[3] in('a steal','a defensive rebound'):   # leaking out: a man 3 m or more ahead of everybody as the ball is won
            r=R[min(len(R)-1,bisect.bisect_left(T,float(p[9])))]; w=1 if p[2]=='home' else -1; me=[w*pos(r,q)[0] for q in seats if q[:4]==p[2]]; op=[w*pos(r,q)[0] for q in seats if q[:4]!=p[2]]
            k='leak' if max(me)-max(op)>=3 else 'none'; c[k]+=1; c[k+'p']+=int(p[5])
    dunks=[];stops=[];got=ps=st=None; off=None; E=collections.defaultdict(lambda:[0,0,0,0])
    for l in gzip.open(f'{D}/logs/game-5v5-{s}.txt.gz','rt'):
        if ' CHOICE ' in l:
            if e!=0.5: continue
            m=CH.match(l)
            if not m or m[4]=='throwin' or m[6].count('=')<2: continue
            i=bisect.bisect_right(PT,float(m[1]))-1
            if i<0 or (m[3]=='def')==(P[i][2]==m[2][:4]): continue
            j=2 if m[5]=='drawn' else 0
            for k in (m[3],m[3]+' favourite '+m[6].split('=')[0]): E[k][j]+=1; E[k][j+1]+=int(P[i][5])
            continue
        if ' FINISH Dunk (' in l: dunks.append(tm(l))
        elif ' FINISH Layup (' in l: c['layup']+=1
        elif 'STOPPED' in l and ' DEFEND ' in l: stops.append(tm(l))
        elif ' RULES ' in l and 'Possession:' in l: off='away' if 'red on the ball' in l else 'home'
        if ' HANDLE ' not in l: continue
        m=HD.match(l)
        if not m: continue
        t,x,y,w=float(m[1]),m[2],m[3],m[4].lower()
        if w=='shot)': c['jump']+=1
        if y=='dribble': st=t
        elif x=='dribble':
            if 'forced pick-up' in w:
                r=at(t); g=12.42 if r[h['team']]=='home' else -12.42
                if math.hypot(float(r[h['bx']])-g,float(r[h['bz']]))>12: c['dead far']+=1; c['dead far quick']+=st is not None and t-st<1
            st=None
        if x=='free' and y in('held','dribble'):
            q=re.match(r'(\w+)( \d)? (caught|took) it',w); who=('away' if q[1] in('red','defender','opponent') else 'home') if q else None
            if ps:
                k='quick' if ps[2] is not None and ps[2]<.35 else 'other'; c[k+' pass']+=1; c[k+' lost']+='steal' in w or (who is not None and who!=ps[1]); ps=None
            got=t if ' caught it' in w and 'inbound' not in w else None
        elif y=='free':
            ps=(t,off,(t-got) if got is not None else None) if ('pass' in w or 'lob' in w) else None; got=None
            if 'dead ball' in w or 'out of bounds' in w: ps=None
    for t in dunks:
        r=at(t); who=r[h['has']]; c['dunk']+=1
        if who=='-': continue
        a=pos(r,who); n=min(math.dist(a,pos(r,q)) for q in seats if q[:4]!=who[:4]); k='near' if n<=2 else 'free'; c['dunk '+k]+=1; c['stopped '+k]+=any(t<=u<t+1.2 for u in stops)
    return s,e,c,L,{k:v for k,v in E.items()}
if __name__=='__main__':
    with Pool(os.cpu_count()) as p: G=[g for g in p.imap(game,range(LO,HI+1)) if g]
    pc=lambda a,b: f'{100*a/max(1,b):.1f}% ({a} of {b})'
    for e in sorted({g[1] for g in G}):
        g=[x for x in G if x[1]==e]; n=len(g); S=sum((x[2] for x in g),C()); q=[x[2]['pts']/x[2]['poss'] for x in g]; N=S['poss']; sh=S['dunk']+S['layup']+S['jump']
        print(f"\nexplore {e}: {n} games\n  points a possession {S['pts']/N:.3f} +-{1.96*statistics.pstdev(q)/n**.5:.3f}; possessions a game {N/n:.0f}, middle length {statistics.median(sum((x[3] for x in g),[])):.1f} s")
        print('  possessions end with: '+', '.join(f'{k[4:]} {100*v/N:.1f}%' for k,v in S.most_common() if k.startswith('end ') and v>N/500))
        print(f"  shots a game: dunks {S['dunk']/n:.1f}, layups {S['layup']/n:.1f}, jump shots {S['jump']/n:.1f}; dunks {pc(S['dunk'],sh)} of them")
        print(f"  dunks stopped: with a defender within 2 m {pc(S['stopped near'],S['dunk near'])}, with nobody {pc(S['stopped free'],S['dunk free'])}")
        print(f"  passes that go to the other side: thrown under 0.35 s after the catch {pc(S['quick lost'],S['quick pass'])}, the others {pc(S['other lost'],S['other pass'])}")
        print(f"  leaking out: a man 3 m ahead of everybody as the ball is won {pc(S['leak'],S['leak']+S['none'])}, worth {S['leakp']/max(1,S['leak']):.2f} points, else {S['nonep']/max(1,S['none']):.2f}")
        print(f"  dead dribbles beyond 12 m from the rim: {S['dead far']/n:.1f} a game, {S['dead far quick']/n:.1f} of them within 1 s of starting (M102)")
    H=[x for x in G if x[4]]
    if H:
        print('\nWhat one try brings against the favourite, points of that possession (games at 0.5, where the coin is even):'); random.seed(1); n=sum(x[2]['poss'] for x in H)
        def est(gs,k):
            a=[sum(g[4].get(k,[0]*4)[i] for g in gs) for i in range(4)]; return (a[3]/a[2]-a[1]/a[0] if a[0] and a[2] else 0),a
        for k in sorted({k for g in H for k in g[4]}):
            v,a=est(H,k)
            if a[2]<2000: continue
            B=[est(random.choices(H,k=len(H)),k)[0] for _ in range(40)]; mu=sum(B)/40; sd=(sum((b-mu)**2 for b in B)/40)**.5; print(f'  {k:22s} {v:+.3f} +-{1.96*sd:.3f}   tries {a[2]}, decisions a possession {(a[0]+a[2])/n:.1f}')
