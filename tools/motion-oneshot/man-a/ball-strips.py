# ball-strips.py IN.json OUT.png : rows of stick men out of ball-film.js, with the ball (filled: in a hand), seen from his own side and front; the piece, then speed and hip height
import json,math,sys
from PIL import Image,ImageDraw
B=[('hipL','hipR'),('pelvis','spine'),('spine','mid'),('mid','neck'),('shL','shR'),('neck','head')]
for s in 'LR': B+=[('sh'+s,'elbow'+s),('elbow'+s,'wrist'+s),('wrist'+s,'tip'+s),('hip'+s,'knee'+s),('knee'+s,'ankle'+s),('ankle'+s,'heel'+s),('heel'+s,'toe'+s),('toe'+s,'tiptoe'+s)]
rows=json.load(open(sys.argv[1]));W,H,S=78,112,50
for pg in range(0,len(rows),16):
    rr=rows[pg:pg+16];im=Image.new('RGB',(20*W,len(rr)*H),'#fff');d=ImageDraw.Draw(im)
    for k,r in enumerate(rr):
        y0=k*H+H-6;d.line((0,y0,20*W,y0),fill='#bbb' if r['view']=='side' else '#444')
        for i,f in enumerate(r['frames']):
            c,s=math.cos(f['yaw']),math.sin(f['yaw']);J=f['J'];p=J['pelvis'];cx=i*W+W/2
            def P(q):
                x,z=q[0]-p[0],q[2]-p[2];a=(x*s+z*c) if r['view']=='side' else (x*c-z*s);return (cx+a*S,y0-q[1]*S)
            for a,b in sorted(B,key=lambda e:e[0].endswith('L')):
                d.line((*P(J[a]),*P(J[b])),fill='#1466c8' if b.endswith('L') and a!='hipL' else '#d8541e' if b.endswith('R') and a not in('hipL','shL') else '#333',width=2)
            if f.get('ball'):
                b=P(f['ball']);d.ellipse((b[0]-6,b[1]-6,b[0]+6,b[1]+6),outline='#c60',fill='#fb8' if f['ball'][3] else None)
            h=P(J['head']);d.ellipse((h[0]-5,h[1]-5,h[0]+5,h[1]+5),outline='#333',width=1);q=P(J['nose']);d.ellipse((q[0]-1,q[1]-1,q[0]+1,q[1]+1),fill='#333')
            d.text((i*W+2,k*H),('%.1f|'%f['t'] if r['view']=='side' else '')+f['note'],fill='#666')
        d.text((2,k*H+10),r['label'] if r['view']=='side' else '',fill='#c00')
    im.save(sys.argv[2] if pg==0 else sys.argv[2].replace('.png','-%d.png'%(pg//16)))
