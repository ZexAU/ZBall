# strips.py IN.json OUT.png : stick men with the ball, from film.js. Each picture stands on his own hips; blue is his left, orange his right, grey dashes the arm Trial A would have shown.
import json,sys,math
from PIL import Image,ImageDraw
B=[('hipL','hipR'),('pelvis','spine'),('spine','mid'),('mid','neck'),('shL','shR'),('neck','head')]
for s in 'LR': B+=[('sh'+s,'elbow'+s),('elbow'+s,'wrist'+s),('wrist'+s,'tip'+s),('hip'+s,'knee'+s),('knee'+s,'ankle'+s),('ankle'+s,'heel'+s),('heel'+s,'toe'+s),('toe'+s,'tiptoe'+s)]
rows=json.load(open(sys.argv[1])); W,H=150,212; S=96
n=max(len(r['frames']) for r in rows); im=Image.new('RGB',(n*W,len(rows)*H),'#fff'); d=ImageDraw.Draw(im)
for k,r in enumerate(rows):
    y0=k*H+H-14; d.line((0,y0,n*W,y0),fill='#bbb'); y=r['yaw']; c,s=math.cos(y),math.sin(y)
    for i,f in enumerate(r['frames']):
        J=f['J']; p=J['pelvis']; cx=i*W+W/2
        def P(q): x,z=q[0]-p[0],q[2]-p[2]; return (cx+((x*s+z*c) if r['view']=='side' else -(x*c-z*s)*-1)*S,y0-q[1]*S)
        for a,b in B:
            if a in f['A'] and ('elbow' in b or 'wrist' in b or 'tipL'==b or 'tipR'==b): d.line((*P(f['A'][a]),*P(f['A'][b])),fill='#ccc',width=2)
        q=P(f['ball']); g=.12*S; d.ellipse((q[0]-g,q[1]-g,q[0]+g,q[1]+g),fill='#f0a060' if f['hand'] else '#fbe0c8',outline='#a04010')
        for a,b in sorted(B,key=lambda e:e[0].endswith('L')): d.line((*P(J[a]),*P(J[b])),fill='#1466c8' if b.endswith('L') and a!='hipL' else '#d8541e' if b.endswith('R') and a not in('hipL','shL') else '#333',width=3)
        h=P(J['head']); d.ellipse((h[0]-10,h[1]-10,h[0]+10,h[1]+10),outline='#333',width=2); q=P(J['nose']); d.ellipse((q[0]-2,q[1]-2,q[0]+2,q[1]+2),fill='#333')
        d.text((i*W+3,k*H+2),'%.2f %s'%(f['t'],f['note']),fill='#555')
    d.text((3,k*H+14),r['label'],fill='#000')
im.save(sys.argv[2])
