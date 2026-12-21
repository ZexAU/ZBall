python3 run.py $1 tests ${2:-Jog,Cuts} | python3 -c "
import json,sys;d=json.load(sys.stdin);print([e for e in d['errors'] if 'ERR_FAILED' not in e])
for n,v in d['res'].items():
  r=v['result'];print(n,{k:(b['n'],round(b['worst'],2)) for k,b in r['byType'].items()})
  [print('  ',e['t'],e['type'],e['msg'][:100]) for e in v['log'] if e['type']!='joint' or e['val']>9]"
