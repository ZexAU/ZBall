import json,glob,os,sys
D=os.path.dirname(os.path.abspath(__file__))
for n in ['k0-jump','k1-jump']:
    R=sum([json.load(open(f))['rows'] for f in sorted(glob.glob(D+'/rows/'+n+'-*.json'))],[]); N=len(R); S=[r for r in R if r.get('shot')]
    for nm,f in [('all',lambda r:1),('man nearer the rim at the shot',lambda r:not r['shot']['front']),('guard in front',lambda r:r['shot']['front'])]:
        Q=[r for r in S if f(r)]; B=[r for r in Q if r['bl'] or 'reached it in the air' in r['ev'] or 'blocked from behind' in r['ev']]
        print(n,nm,'shots',len(Q),'of',N,'rounds; reached',len(B),'%d%%'%(100*len(B)/max(1,len(Q))),'made',sum(r['end']=='made' for r in Q),'gap',sorted(r['shot']['R'] for r in Q)[len(Q)//2] if Q else '-', 'passed (0.25 s)',sum(r['by25'] for r in R))
