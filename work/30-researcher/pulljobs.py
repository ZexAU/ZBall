import json
L=[]
for run in (0,1.0):
    p={'run':run}; q='run' if run else 'near'
    for w,s in (('t',0),('t',1),('b',0),('b',1)): L.append((f'{q}-bot-{w}{s}',dict(way=w,duel={'stand':s},pull=p,rounds=30,seed=5)))
    for d in ('read','late','back','lean','step','hop'): L.append((f'{q}-man-{d}',{'way':'t','def':d,'pull':p,'rounds':30,'seed':5}))
open('pull.txt','w').write('\n'.join(n+' '+json.dumps(j,separators=(',',':')) for n,j in L)+'\n')
