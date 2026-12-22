"""05-checker: own strip, bare bones from the side (along the way he runs in) and from above. python3 strip.py FILE fps t0 t1 out.jpg"""
import sys,numpy as np
from PIL import Image,ImageDraw
from chk import measure
f,fps,a,b,out=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),float(sys.argv[4]),sys.argv[5]
m=measure(f,fps);P,H,k=m['P'],m['H'],m['k'];N=14;W=128;im=Image.new('RGB',(N*W,640),'white');d=ImageDraw.Draw(im)
i0=int(a*fps);u=m['v'][i0:i0+int(.3*fps)].mean(0);u/=np.linalg.norm(u);w=np.array([-u[1],u[0]])
B=[('Hips','Neck','k'),('Neck','Head','k')]+[(s+p,s+q,c) for s,c in(('Left','b'),('Right','r')) for p,q in(('UpLeg','Leg'),('Leg','Foot'),('Foot','ToeBase'),('Arm','ForeArm'),('ForeArm','Hand'))]
col=dict(k=(40,40,40),b=(40,90,210),r=(210,50,40))
for n,t in enumerate(np.linspace(a,b,N)):
    i=min(int(t*fps),len(m['sp'])-1)
    for row,ax in((0,u),(1,w)):
        q=lambda j:(n*W+W/2+110*k*float((P[j]-P['Hips'])[i][[0,2]]@ax),230+row*220-110*k*H[j][i])
        for x,y,c in B: d.line([q(x),q(y)],fill=col[c],width=4)
    d.text((n*W+4,4),'%.2f s %.1f m/s'%(t,m['sp'][i]),fill='black')
h=m['h'][i0:int(b*fps)]*k;h=np.c_[h@u,h@w];h-=h.min(0);sc=min(150/max(h[:,1].max(),.1),900/h[:,0].max())
d.line([(20+x*sc,630-y*sc) for x,y in h],fill='black',width=2)
for j in range(0,len(h),int(.1*fps)): x,y=h[j];d.ellipse([18+x*sc,628-y*sc,22+x*sc,632-y*sc],fill='black')
d.text((1100,480),'path from above, a dot each 0.1 s, %.1f m long'%h[:,0].max(),fill='black');im.save(out,quality=80)
