python3 run.py $1 eval "$(cat trace.js)" | python3 -c "
import json,sys;d=json.load(sys.stdin);print(d['errors'])
for r in d['res']:print(*[f'{k}={v}' for k,v in r.items()])"
