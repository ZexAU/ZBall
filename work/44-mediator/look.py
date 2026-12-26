import json,math
d=json.load(open('raw.json'));q=lambda a,p:sorted(a)[int(p*(len(a)-1))]
for k,F in d.items():
    print('==',k)
    for a in range(0,len(F)-59,120):
        W=F[a:a+120];r=lambda n:q([x[n][1] for x in W],.95)-q([x[n][1] for x in W],.05)
        px=[x['pelvis'] for x in W];mv=math.hypot(px[-1][0]-px[0][0],px[-1][2]-px[0][2]);f=W[len(W)//2]
        t=[f['neck'][i]-f['pelvis'][i] for i in range(3)];lean=math.degrees(math.atan2(math.hypot(t[0],t[2]),t[1]))
        yaw=lambda x:math.degrees(math.atan2(-(x['hipL'][2]-x['hipR'][2]),x['hipL'][0]-x['hipR'][0]));dy=(yaw(W[-1])-yaw(W[0])+180)%360-180
        print(f" {a/60:4.0f}s hands move R {r('tipR'):3.0f} L {r('tipL'):3.0f} | went {mv:4.0f} cm turned {dy:4.0f} | pelvis height {f['pelvis'][1]:3.0f} lean {lean:3.0f} feet {math.hypot(f['ankleL'][0]-f['ankleR'][0],f['ankleL'][2]-f['ankleR'][2]):3.0f} | shoulder R moves {r('shR'):3.0f}")
