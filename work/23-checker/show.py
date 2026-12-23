# show.py file...: the tables beside each other
import json,sys
D=[json.load(open(f)) for f in sys.argv[1:]]
for c in [k for k in D[0] if k not in('who','off')]:
    print('\n##',c); 
    for k in D[0][c]:
        v=[d[c][k] for d in D]
        if k!='x' and any(x is not None and x!=[None]*len(x if isinstance(x,list) else []) for x in v): print(f'{k:18}',*[f'{str(x):>28}' for x in v])
