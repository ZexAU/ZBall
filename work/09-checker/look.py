# python3 look.py <file.jsonl> [n]: catches and one line every 0.1 s
import json,sys
n=int(sys.argv[2]) if len(sys.argv)>2 else 3
for l in open(sys.argv[1]):
    r=json.loads(l)
    if r.get('bad'): print(r); continue
    print('seed',r['s'],r['v'],r['w'],'| catch',round(r['t'],2),'from rim',round(r['h'],1),'man',round(r['mv'],1),'m/s, guard off',round(r['gd'],1),'side',round(r['lat'],1),'speed',round(r['gv'],1),'| end',r['end'],round(r['te'],2),r['log'][-1:] )
    if n>0:
        n-=1
        for q in r['row'][::12]: print('   ',q)
