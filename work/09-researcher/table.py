import json,sys,collections
def show(rows,keep=lambda r:True):
    by=collections.OrderedDict()
    for r in rows:
        if 'err' in r: print(r['err'][:400]); continue
        by.setdefault(r.get('v','-'),[]).append(r)
    print("%-26s %5s %5s %6s %6s | guard's speed at .3 .5, m ahead of the man at .4 .6 .8 | ends <=.6 s | how"%('variant','n','open','past','clear'))
    for v,R in by.items():
        none=sum('none' in r for r in R); R=[r for r in R if 'none' not in r and keep(r)]; n=len(R)
        if not n: print(v,'none'); continue
        m=lambda t,i:(lambda a:"%5.2f"%(sum(a)/len(a)) if a else '  -  ')([r['at'][t][i] for r in R if r['at'].get(t)])
        why=collections.Counter(((r['why']=='ball free' and r.get('how')) or r['why'] or '-').split(':')[0][:40] for r in R)
        print("%-26s %5d %5d %6d %6d | %s %s, %s %s %s | %d | %s%s"%(v,n,sum(r['open'] for r in R),sum(r['past'] for r in R),sum(r['clear'] for r in R),m('0.3',5),m('0.5',5),m('0.4',1),m('0.6',1),m('0.8',1),sum((r['end'] or 9)<=.6 for r in R),dict(why),' none %d'%none if none else ''))
if __name__=='__main__':
    for f in sys.argv[1:]: print('##',f); show([json.loads(l) for l in open(f)])
