import json,sys,math
# python3 trace.py file : one drive a block, in the man's frame at the catch: f = toward the rim, s = to his left/right (+ = away from where the guard is... sign fixed per block so that the way he goes is +)
for l in open(sys.argv[1]):
    c=json.loads(l)
    if 'tr' not in c: print(c); continue
    T=c['tr']; a=T[0]; hx,hz=a['hx']-a['mx'],a['hz']-a['mz']; h=math.hypot(hx,hz); hx/=h; hz/=h
    f=lambda x,z:(x*hx+z*hz, x*hz-z*hx)
    g=lambda p:"%5.2f %5.2f"%p
    print(f"\n== {c['v']} {c['id']} end {c['end']} {c['why']} open {c.get('open')} clear {c.get('clear')}; f toward rim, s sideways, from the man at the catch")
    print("  t   | man f,s      speed f,s   | guard f,s    speed f,s   | sees man f,s  speed f,s  age held | place f,s    | wants vel f,s | hips cap plant")
    last=None
    for r in T:
        i=round(r['t']*120); ph=r['plant'] and (r['plant']['ph']+' '+str(round(r['plant']['ang']))+' '+str(r['plant']['dur']))
        ev=(ph and r['plant']['ph'],r['stance'],r['st'],r.get('held'))
        if i%3 and ev==last: continue
        if r['t']>1.3: break
        last=ev; o=(a['mx'],a['mz']); D=r['D']
        P=lambda x,z:g(f(x-o[0],z-o[1]))
        place=P(D['gx'],D['gz']) if D and c['v'].startswith('bot') else '     -     '
        print("%.3f | %s | %s | %s | %s | %s | %s %s %s | %s | %s | %s %.1f %s %s"%(r['t'],P(r['mx'],r['mz']),g(f(r['mvx'],r['mvz'])),P(r['gx'],r['gz']),g(f(r['gvx'],r['gvz'])),P(r['sx'],r['sz']),g(f(r['svx'],r['svz'])),r['seenAge'],r.get('held'),place,g(f(r['wx'],r['wz'])),r['stance'],r['cap'],ph or '',r['st']))
