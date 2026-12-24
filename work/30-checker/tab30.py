# python3 -I tab30.py ROWS : bot guards, my attackers, only seeds the researcher did not use (302, 303); then persons who guard; then both colours. by, by for 0.25 s, ball loose at least once, taken, made, median of the rounds' middle gap, gap at the shot, shots with the bodies touching (under 0.70 m)
import json,glob,sys,os,collections
G=collections.OrderedDict()
for f in sorted(glob.glob(sys.argv[1]+'/*.json')):
    p=os.path.basename(f)[:-5].split('-')
    if p[0]=='ease' or p[-1]=='301': continue
    G.setdefault('-'.join(p[:-1]),[]).extend(json.load(open(f))['rows'])
    if p[0]=='off': G.setdefault('ALL-'+p[1]+('-4' if p[2] in('runup','chest','zigzag','back') else '-5'),[]).extend(json.load(open(f))['rows'])
m=lambda a:sorted(a)[len(a)//2] if a else float('nan')
for n,R in sorted(G.items()):
    N=len(R);q=lambda k:'%3.0f%%'%(100*sum(map(k,R))/N);S=[r['shot']['R'] for r in R if r.get('shot')]
    print('%-18s %4d by %s by25 %s loose %s taken %s made %s gap %.2f shot %.2f touching %3.0f%%'%(n,N,q(lambda r:r['by']),q(lambda r:r['by25']),q(lambda r:r['loose']>0),q(lambda r:r['end']=='taken'),q(lambda r:r['end']=='made'),m([r['gap'] for r in R]),m(S),100*sum(s<.70 for s in S)/max(1,len(S))))
