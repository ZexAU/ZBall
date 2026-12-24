import json,glob,re,os,collections
G=collections.OrderedDict()
for f in sorted(glob.glob(os.path.dirname(os.path.abspath(__file__))+'/rows/five-*.json')): G.setdefault(re.sub(r'-\d+\.json','',os.path.basename(f)),[]).extend(json.load(open(f)))
m=lambda a:sorted(a)[len(a)//2] if a else float('nan')
for n,R in G.items():
    for k in [None,0,1,2,3,4]:
        Q=[r for r in R if k is None or r['ix']==k]; S=[r for r in Q if 'Rr' in r and r.get('flew')]
        print('%-14s %4s n %3d shot %3d | gap pull %.2f ask %.2f let go %.2f | >1.8 m %3.0f%% contest %.2f open(<.2) %3.0f%% made %3.0f%% | w %.2f'%(n,'all' if k is None else k+1,len(Q),len(S),m([r['R0'] for r in Q if 'R0' in r]),m([r['Ra'] for r in S]),m([r['Rr'] for r in S]),100*sum(r['Rr']>1.8 for r in S)/max(1,len(S)),m([r['con'] for r in S if r.get('con') is not None]),100*sum((r.get('con') or 0)<.2 for r in S)/max(1,len(S)),100*sum(r['end']=='made' for r in S)/max(1,len(S)),m([r['w'] for r in Q])))
