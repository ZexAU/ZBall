# What a tried choice brought against the favourite (margin: this possession's points less the other side's next). Data: branch night-1218, unpacked to /tmp/pk/track/*.tsv and /tmp/pk/logs/*.txt
# A try's chance is worked out again as botExplore (src/bot.js) does; favourites are weighted by it, so both stand in equally likely spots. Shots scored under 0.15 are left out (hopeless ones are never tried).
import re,math,random,collections,bisect
L=re.compile(r'^\s*([\d.]+)s CHOICE (\w+) ball (\w+) .*? ?(-?[\d.]+) (top|drawn) of (.*)$')
rows=[];ex=collections.Counter()
for sd in range(1,201):
    P=[];e=None
    for l in open(f'/tmp/pk/track/game-5v5-{sd}.tsv'):
        f=l.rstrip('\n').split('\t')
        if f[0]=='G': e=float(f[3])
        elif f[0]=='P': P.append((float(f[9]),float(f[10]),f[2],int(f[5] or 0),int(f[6] or 0),int(f[7] or 0)))
    if not e: continue
    T=[p[0] for p in P]
    for l in open(f'/tmp/pk/logs/game-5v5-{sd}.txt'):
        if ' ball ' not in l: continue
        m=L.match(l)
        if not m: ex['nomatch']+= 'CHOICE' in l; continue
        t,who,k,s,how,opts=float(m[1]),m[2],m[3],float(m[4]),m[5],m[6].strip()
        O=[(a.split('=')[0].strip(),float(a.split('=')[1])) for a in opts.split(',') if '=' in a]
        if len(O)<2 or k=='throwin' or O[0][0]=='throwin': continue
        i=bisect.bisect_right(T,t)-1
        if i<0 or P[i][2]!=who[:4]: ex['otherteam']+=1; continue
        p=P[i]; y=p[3]-p[4]-p[5]; rows.append((sd,e,O,k,how,y,s)); ex[how]+=1
print(dict(ex),rows[:2])
def probs(O):
    o=[O[0]]+[x for x in O[1:] if not(x[0]=='shoot' and x[1]<0.15)]
    if len(o)<2: return o,[]
    g=[max(0,o[0][1]-x[1]) for x in o[1:]]; m=sum(g)/len(g) or 1; w=[math.exp(-a/m) for a in g]; z=sum(w); return o,[a/z for a in w]
def est(rs,fav,tr):
    tn=td=bn=bd=0
    for sd,e,O,k,how,y,s in rs:
        if O[0][0]!=fav: continue
        o,p=probs(O); q=sum(pp for x,pp in zip(o[1:],p) if x[0]==tr)
        if q<=0: continue
        if how=='drawn' and k==tr: tn+=y;td+=1
        elif how=='top': bn+=q*y*1;bd+=q
    return (tn/td-bn/bd if td and bd else float('nan')),td
by=collections.defaultdict(list)
for r in rows: by[r[0]].append(r)
S=list(by); random.seed(1)
for fav,tr in [('drive','shoot'),('pass','attack'),('pass','shoot'),('drive','attack'),('shoot','drive'),('shoot','pass'),('attack','pass'),('attack','drive')]:
    v,n=est(rows,fav,tr); B=[]
    for _ in range(60):
        rs=[r for g in random.choices(S,k=len(S)) for r in by[g]]; B.append(est(rs,fav,tr)[0])
    mu=sum(B)/len(B); sdv=(sum((b-mu)**2 for b in B)/len(B))**.5
    print(f'{fav} -> {tr}: n {n}  {v:+.3f} +-{1.96*sdv:.3f}')
