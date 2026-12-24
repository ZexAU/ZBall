import json,glob,re,os,collections
G=collections.OrderedDict()
for f in sorted(glob.glob(os.path.dirname(os.path.abspath(__file__))+'/rows/back2-*.json')): G.setdefault(re.sub(r'-\d+\.json','',os.path.basename(f))[6:],[]).extend(json.load(open(f)))
m=lambda a:sorted(a)[len(a)//2] if a else float('nan')
for n,R in G.items():
    N=len(R); p=lambda k:'%3.0f%%'%(100*sum(1 for r in R if k(r))/N); S=[r for r in R if 'R' in r]
    print('%-22s n %2d | metres made in 2 s %5.2f, in 7 s %5.2f | touching %3.0f%% turned away %3.0f%% | lost %s poked %s by him %s | shot: gap %.2f from %.1f m contest %.2f made (of all) %s'%(n,N,m([r['d0']-r['d2'] for r in R if 'd2' in r]),m([r['d0']-r['d7'] for r in R if 'd7' in r]),100*sum(r.get('T',0) for r in R)/max(1,sum(r.get('N',0) for r in R)),100*sum(r.get('A',0) for r in R)/max(1,sum(r.get('N',0) for r in R)),p(lambda r:r.get('loose') is not None),p(lambda r:'poked' in r['ev']),p(lambda r:r.get('by')),m([r['R'] for r in S]),m([r['dS'] for r in S]),m([r['con'] for r in S if r.get('con') is not None]),p(lambda r:r['end']=='made')))
