# The researcher's step-by-step table, read again from the raw trace
import json,math
for l in open('../09-researcher/out/trace931.jsonl'):
    r=json.loads(l)
    if not r.get('tr'): print({k:str(v)[:80] for k,v in r.items()}); continue
    print('##',r.get('v'),r.get('t'),'open',r.get('open'),'end',r.get('end'))
    T=r['tr'];x0,z0=T[0]['mx'],T[0]['mz'];hx,hz=T[0]['hx']-x0,T[0]['hz']-z0;h=math.hypot(hx,hz);hx/=h;hz/=h
    for q in T:
        if any(abs(q['t']-t)<.0043 for t in (.008,.1,.19,.267,.325,.45,.5,.6,.8)): print('  ',q['t'],'man on',round((q['mx']-x0)*hx+(q['mz']-z0)*hz,2),round(math.hypot(q['mvx'],q['mvz']),1),'| guard',round((q['gx']-x0)*hx+(q['gz']-z0)*hz,2),'out',round(-(q['gvx']*hx+q['gvz']*hz),1),'speed',round(math.hypot(q['gvx'],q['gvz']),1),'sees',q['seenAge'],'s ago, man at',round(math.hypot(q['svx'],q['svz']),1),q['plant'] and (q['plant']['ph'],round(q['plant']['ang'])),'reach',(q.get('D') or {}).get('reach'))
