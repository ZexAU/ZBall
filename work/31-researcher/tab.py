# python3 tab.py PREFIX... : a line for each group of rows (the seed at the end of the name left out): rounds, by him, by for a quarter second, lost, shots: guard's distance, in front of him (within 60 degrees), man's distance from the rim, made of all rounds
import json,glob,sys,re,os,collections
D=os.path.dirname(os.path.abspath(__file__))+'/rows/'; G=collections.OrderedDict()
for f in sorted(glob.glob(D+'*.json')):
    n=os.path.basename(f)[:-5]
    if len(sys.argv)>1 and not any(re.match(a,n) for a in sys.argv[1:]): continue
    G.setdefault(re.sub(r'-\d+$','',n),[]).extend(json.load(open(f))['rows'])
def m(a): return sorted(a)[len(a)//2] if a else float('nan')
print('%-22s %4s %5s %5s %5s %5s | %5s %5s %5s %5s | %s'%('','n','by','by25','loose','taken','gap','front','rim m','<1.2','made'))
for n,R in G.items():
    N=len(R); p=lambda f:'%3.0f%%'%(100*sum(map(f,R))/N); S=[r['shot'] for r in R if r.get('shot')]; q=lambda f:'%3.0f%%'%(100*sum(map(f,S))/max(1,len(S)))
    print('%-22s %4d %5s %5s %5s %5s | %5.2f %5s %5.2f %5s | %s'%(n,N,p(lambda r:r['by']),p(lambda r:r['by25']),p(lambda r:r['loose']>0),p(lambda r:r['end']=='taken'),m([s['R'] for s in S]),q(lambda s:abs(s['off'])<60),m([s['d'] for s in S]),q(lambda s:s['R']<1.2),p(lambda r:r['end']=='made')))
