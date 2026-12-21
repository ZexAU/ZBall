# passes a possession, where thrown from, and the time to bring it over half way, from a game's track (P, R lines) and log (PASS lines)
import sys,gzip,glob,re,collections,statistics as S,bisect,math,os
op=lambda f: gzip.open(f,'rt') if f.endswith('gz') else open(f)
PX=re.compile(r'^\s*([\d.]+)s HANDLE (\w+) -> free \((\w+) pass')
def read(tr,lg):
    P=[];R=[];H={};G=None
    for l in op(tr):
        f=l.rstrip('\n').split('\t')
        if f[0]=='H': H[f[1]]={k:i for i,k in enumerate(f[2:],1)}
        elif f[0]=='G': G=f
        elif f[0]=='P': P.append(f)
        elif f[0]=='R': R.append(f)
        elif f[0] in 'Ff': break
    T=[float(m[1]) for l in op(lg) if ' HANDLE ' in l for m in [PX.match(l)] if m]
    return G,P,R,H,T
def main(d,seeds,ld=None):
    A=collections.defaultdict(lambda:collections.Counter()); X=collections.defaultdict(list); L=collections.defaultdict(list); run=collections.defaultdict(collections.Counter); pv=collections.defaultdict(lambda:[0,0]);ppg=collections.defaultdict(list)
    for s in seeds:
        t=glob.glob(f'{d}/track/game-5v5-{s}.tsv*')
        if not t: continue
        l=glob.glob(f'{ld or d}/logs/game-5v5-{s}.txt*')[0]; G,P,R,H,T=read(t[0],l); e=float(G[3]); h=H['R']; a=A[e]; a['games']+=1
        seats=[k[:-2] for k in h if k.endswith('_x')]; rt=[float(r[h['t']]) for r in R]
        for p in P:
            if p[8]=='1': continue
            t0,t1=float(p[9]),float(p[10]); way=1 if p[2]=='home' else -1; a['poss']+=1; a['pts']+=int(p[5])
            i,j=bisect.bisect_left(rt,t0),bisect.bisect_left(rt,t1); cross=None; own0=False
            for r in R[i:j]:
                if r[h['has']]=='-' or r[h['has']][:4]!=p[2] or r[h['inbound']]!='-': continue
                x=way*float(r[h['bx']])
                if x<0 and not own0: own0=True; st=float(r[h['t']])
                if own0 and x>0: cross=float(r[h['t']])-st; break
            ps=[q for q in T if t0<=q<t1]; a['passes']+=len(ps); back=0
            for q in ps:
                k=min(bisect.bisect_left(rt,q),len(R)-1); r=R[max(0,k-1)]
                if r[h['inbound']]!='-': a['throwins']+=1; continue
                x=way*float(r[h['bx']]); bx,bz=float(r[h['bx']]),float(r[h['bz']])
                near=min(math.hypot(float(r[h[o+'_x']])-bx,float(r[h[o+'_z']])-bz) for o in seats if o[:4]!=p[2])
                if x<0:
                    a['ownhalf']+=1; back+=1
                    if near>4: a['ownhalf_free']+=1
            if own0:
                a['startown']+=1
                if cross is not None: X[e].append(cross)
                else: a['never_over']+=1
                run[e][min(back,9)]+=1; b=min(back,5); pv[e,b][0]+=1; pv[e,b][1]+=int(p[5])
                if back>=4: a['back4']+=1
            L[e].append(t1-t0)
    print('==',d)
    for e in sorted(A):
        a=A[e]; n=a['poss']; so=a['startown']; x=sorted(X[e])
        print(f"explore {e}: games {a['games']} pts/poss {a['pts']/n:.3f} passes/poss {a['passes']/n:.2f} own-half passes/poss {a['ownhalf']/n:.2f}, {100*a['ownhalf_free']/max(1,a['ownhalf']):.0f}% with nobody within 4 m | poss that begin in own half {so}: over half way median {S.median(x):.1f} s, 90th {x[int(.9*len(x))]:.1f} s, never {100*a['never_over']/so:.0f}%; 4+ own-half passes {100*a['back4']/so:.0f}%")
        print('   pts by own-half passes:',', '.join(f'{b}: {pv[e,b][1]/pv[e,b][0]:.2f} ({100*pv[e,b][0]/so:.0f}%)' for b in range(6) if pv[e,b][0]))
if __name__=='__main__':
    a=sys.argv; lo,hi=map(int,a[2].split('-')); main(a[1],range(lo,hi+1))
