import json,subprocess,sys,concurrent.futures as F,collections
# python3 run.py name '<json options>' : spreads the seeds over 4 processes, writes out/name.jsonl, prints a table
name,o=sys.argv[1],json.loads(sys.argv[2]); seeds=o.pop('seeds')
def one(s):
    return subprocess.run(['node','drive.js',json.dumps({**o,'seeds':[s]})],capture_output=True,text=True).stdout
with F.ThreadPoolExecutor(4) as ex: rows=[json.loads(l) for t in ex.map(one,seeds) for l in t.splitlines()]
open(f'out/{name}.jsonl','w').write(''.join(json.dumps(r)+'\n' for r in rows))
import table; table.show(rows)
