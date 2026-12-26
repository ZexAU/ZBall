# strip.py REC.json OUT.png T0 T1 DT COLS VIEWS(front,side,iso) [ID] : stick strips, seen in his own first frame's yaw
import json,sys,math
from PIL import Image,ImageDraw
f,out,t0,t1,dt,C,views=sys.argv[1:8];t0,t1,dt,C=float(t0),float(t1),float(dt),int(C)
d=json.load(open(f));JN=d['JN'];o=d['out'];F=o[sys.argv[8] if len(sys.argv)>8 else list(o)[0]]['F'];A={n:i for i,n in enumerate(JN)}
S=2;W,H=190,250;K=112*S
B=[('hipL','hipR',7),('pelvis','spine',8),('spine','mid',8),('mid','neck',8),('shL','shR',7),('neck','head',6)]
for s in 'LR':B+=[('sh'+s,'elbow'+s,6),('elbow'+s,'wrist'+s,5),('wrist'+s,'tip'+s,5),('hip'+s,'knee'+s,8),('knee'+s,'ankle'+s,6),('heel'+s,'toe'+s,5),('toe'+s,'tiptoe'+s,4),('ankle'+s,'heel'+s,5)]
y0=F[int(t0*60)]['yaw'];n=int(round((t1-t0)/dt));vs=views.split(',');rows=-(-n//C)
im=Image.new('RGB',(C*W,rows*len(vs)*H),'#c9a878')
for i in range(n):
  q=F[min(len(F)-1,int(round((t0+i*dt)*60)))];px,_,pz=q['p'][A['pelvis']]
  for vi,v in enumerate(vs):
    a=y0+{'front':0,'side':math.pi/2,'iso':math.pi/4,'left':-math.pi/2,'back':math.pi}[v];tl=0.5 if v=='iso' else 0.08
    r=(math.cos(a),0,-math.sin(a));b=(math.sin(a),0,math.cos(a))
    def P(p):
      x,y,z=p[0]-px,p[1],p[2]-pz;s=x*r[0]+z*r[2];dep=x*b[0]+z*b[2];return (W*S/2+s*K,H*S-26*S-(y*math.cos(tl)-dep*math.sin(tl))*K,dep*math.cos(tl)+y*math.sin(tl))
    c=Image.new('RGB',(W*S,H*S),'#d8b98a');g=ImageDraw.Draw(c);T=[]
    for x,y,w in B:
      p,e=P(q['p'][A[x]]),P(q['p'][A[y]]);col='#b2402a' if x.endswith('R') and y.endswith('R') else '#1f4f8a' if x.endswith('L') and y.endswith('L') else '#222'
      T.append(((p[2]+e[2])/2,'l',p,e,w,col))
    h=P(q['p'][A['head']]);T.append((h[2],'c',h,.107,'#444'));u=P(q['p'][A['nose']]);T.append((u[2],'c',u,.03,'#f4e4c0'))
    if q['b']:e=P(q['b']);T.append((e[2],'c',e,.12,'#e07020'))
    for t in sorted(T,key=lambda t:t[0]):
      if t[1]=='l':
        g.line([t[2][:2],t[3][:2]],fill=t[5],width=t[4]*S)
        for p in t[2:4]:w=t[4]*S/2;g.ellipse([p[0]-w,p[1]-w,p[0]+w,p[1]+w],fill=t[5])
      else:w=t[3]*K;g.ellipse([t[2][0]-w,t[2][1]-w,t[2][0]+w,t[2][1]+w],fill=t[4],outline='#111')
    c=c.resize((W,H),Image.LANCZOS);ImageDraw.Draw(c).text((4,3),f'{t0+i*dt:.2f}',fill=0);im.paste(c,((i%C)*W,(i//C*len(vs)+vi)*H))
im.save(out)
