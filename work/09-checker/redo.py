# Checks on the researcher's own raw rows (work/09-researcher/out): table 7 made again, how many spells end at once, where the guard is late in the drive
import json,os
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../09-researcher/out/')
def rd(f): return [r for r in map(json.loads,open(O+f)) if 'at' in r]
skip={'no reaction time','no plant','no plant, brakes 50','no guess ahead','knows the man stops','man brakes as a body','man speeds up at 10','both speed up at 10','man a body (stop+go 10)','man a body, own','waits .5','waits .75','no sprint'}
for way,fs in (('far',['causes-far.jsonl','combos-far.jsonl','sweep.jsonl','last.jsonl']),('near',['near-all.jsonl','sweep.jsonl','last.jsonl'])):
    B={}
    for f in fs:
        for r in rd(f):
            v=r['v']
            if v in skip or 'lag 0' in v or 'stops' in v or 'noplant' in v or 'plant off' in v: continue
            if f in('sweep.jsonl','last.jsonl') and not v.startswith(way): continue
            a,b=r['at'].get('0.4'),r['at'].get('0.5')
            if a and b:
                s=(b[4]-a[4])/.1; k=0 if s<.5 else 1 if s<1.5 else 2 if s<2.5 else 3 if s<3.5 else 4
                B.setdefault(k,[]).append(r['open'])
    print('table 7 again',way,[(sum(B.get(k,[])),len(B.get(k,[]))) for k in range(5)])
print('of those not passed, how many ended within 0.6 s of the catch (variant, not passed, ended at once)')
for f in ('causes-far.jsonl','near-all.jsonl','combos-far.jsonl','sweep.jsonl','last.jsonl','again.jsonl','ways.jsonl'):
    R=rd(f)
    for v in dict.fromkeys(r['v'] for r in R):
        S=[r for r in R if r['v']==v]; N=[r for r in S if not r['open']]; e=sum((r['end'] or 9)<=.6 for r in N)
        print('  %-18s %-28s n %d, passed %d, not passed %d, of them ended at once %d'%(f,v,len(S),len(S)-len(N),len(N),e))
print('at 1.0 s after the catch: guard over 1 m to the side of the man\'s line, or behind')
R=rd('ways.jsonl')
for v in dict.fromkeys(r['v'] for r in R):
    S=[r['at']['1'] for r in R if r['v']==v and r['at'].get('1')]
    print('  ',v,'n',len(S),'behind',sum(q[1]<.15 for q in S),'ahead but over 1 m wide',sum(q[1]>=.15 and abs(q[2])>1 for q in S),'man from rim, middle',sorted(q[0] for q in S)[len(S)//2] if S else None)
