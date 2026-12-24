# draw29.py IN.json OUT.png [scale] [gap]: rows of stick men side by side, seen from his side (or front). IN: [{label, view, frames:[{J:{joint:[x,y,z]}, yaw, note, ball:[x,y,z]}]}]
import json,math,sys
from PIL import Image,ImageDraw
B=[('hipL','hipR'),('pelvis','spine'),('spine','mid'),('mid','neck'),('shL','shR'),('neck','head')]
for s in 'LR': B+=[('sh'+s,'elbow'+s),('elbow'+s,'wrist'+s),('wrist'+s,'tip'+s),('hip'+s,'knee'+s),('knee'+s,'ankle'+s),('ankle'+s,'heel'+s),('heel'+s,'toe'+s),('toe'+s,'tiptoe'+s)]
rows=json.load(open(sys.argv[1]));S=float(sys.argv[3]) if len(sys.argv)>3 else 80;W=int(S*(float(sys.argv[4]) if len(sys.argv)>4 else 1.7));H=int(S*2.25);n=max(len(r['frames']) for r in rows)
im=Image.new('RGB',(n*W,len(rows)*H),'#fff');d=ImageDraw.Draw(im);lw=max(2,int(S/28))
for k,r in enumerate(rows):
    y0=k*H+H-int(S*.1);d.line((0,y0,n*W,y0),fill='#bbb')
    for i,f in enumerate(r['frames']):
        c,s=math.cos(f['yaw']),math.sin(f['yaw']);J=f['J'];p=J['pelvis'];cx=i*W+W*.48
        def P(q):
            x,z=q[0]-p[0],q[2]-p[2];a=(x*s+z*c) if r.get('view','side')=='side' else (x*c-z*s);return (cx+a*S,y0-q[1]*S)
        for a,b in sorted(B,key=lambda e:e[0].endswith('L')):
            d.line((*P(J[a]),*P(J[b])),fill='#1466c8' if b.endswith('L') and a!='hipL' else '#d8541e' if b.endswith('R') and a not in('hipL','shL') else '#333',width=lw)
        h=P(J['head']);R=S*.1;d.ellipse((h[0]-R,h[1]-R,h[0]+R,h[1]+R),outline='#333',width=2);q=P(J['nose']);d.ellipse((q[0]-2,q[1]-2,q[0]+2,q[1]+2),fill='#333')
        if f.get('ball'):
            q=P(f['ball']);R=S*.12;d.ellipse((q[0]-R,q[1]-R,q[0]+R,q[1]+R),outline='#e08000' ,width=3)
        d.text((i*W+4,k*H+12),f['note'],fill='#666')
    d.text((2,k*H),r['label'],fill='#c00')
im.save(sys.argv[2])
