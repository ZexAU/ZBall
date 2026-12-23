# strips.py IN.json OUT.png : rows of stick men. IN: [{label, view:'side'|'front', yaw, frames:[{t, J:{joint:[x,y,z]}, note}]}]. yaw: the way that counts as ahead.
import json,sys,math
from PIL import Image,ImageDraw
B=[('hipL','hipR'),('pelvis','spine'),('spine','mid'),('mid','neck'),('shL','shR'),('neck','head')]
for s in 'LR': B+=[('sh'+s,'elbow'+s),('elbow'+s,'wrist'+s),('wrist'+s,'tip'+s),('hip'+s,'knee'+s),('knee'+s,'ankle'+s),('ankle'+s,'heel'+s),('heel'+s,'toe'+s),('toe'+s,'tiptoe'+s)]
rows=json.load(open(sys.argv[1])); W,H=118,172; S=78
n=max(len(r['frames']) for r in rows); im=Image.new('RGB',(n*W,len(rows)*H),'#fff'); d=ImageDraw.Draw(im)
for k,r in enumerate(rows):
    y0=k*H+H-14; d.line((0,y0,n*W,y0),fill='#bbb'); y=r.get('yaw',0); c,s=math.cos(y),math.sin(y)
    for i,f in enumerate(r['frames']):
        J=f['J']; p=J['pelvis']; cx=i*W+W/2
        def P(q):
            x,z=q[0]-p[0],q[2]-p[2]; a=(x*s+z*c) if r.get('view')=='side' else -(x*c-z*s)*-1
            return (cx+a*S,y0-q[1]*S)
        for a,b in sorted(B,key=lambda e:e[0].endswith('L')):
            if a in J and b in J: d.line((*P(J[a]),*P(J[b])),fill='#1466c8' if b.endswith('L') and a!='hipL' else '#d8541e' if b.endswith('R') and a not in('hipL','shL') else '#333',width=3)
        h=P(J['head']); d.ellipse((h[0]-8,h[1]-8,h[0]+8,h[1]+8),outline='#333',width=2)
        if 'nose' in J: q=P(J['nose']); d.ellipse((q[0]-2,q[1]-2,q[0]+2,q[1]+2),fill='#333')
        if 'ball' in J: q=P(J['ball']); d.ellipse((q[0]-9,q[1]-9,q[0]+9,q[1]+9),outline='#000',fill='#f39a3a' if f.get('hand') is not None else '#ffe0b8',width=2)
        d.text((i*W+3,k*H+2),('%.2f '%f['t'])+f.get('note',''),fill='#555')
    d.text((3,k*H+14),r['label'],fill='#000')
im.save(sys.argv[2])
