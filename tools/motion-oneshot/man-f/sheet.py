# sheet.py REC.json OUT.png VIEW(iso|side) [T1 STEP] [case,case] : the starts of starts.js one under the other, a picture every STEP s from the moment the stick goes over. side: seen across the way he is sent
import json,sys,math
from PIL import Image,ImageDraw
f,out,view=sys.argv[1:4];t1=float(sys.argv[4]) if len(sys.argv)>4 else 1.0;dt=float(sys.argv[5]) if len(sys.argv)>5 else .07
d=json.load(open(f));JN=d['JN'];A={n:i for i,n in enumerate(JN)};names=sys.argv[6].split(',') if len(sys.argv)>6 else list(d['out']);S=2;W,H=112,150;K=66*S;n=int(t1/dt)+2;L=60
B=[('hipL','hipR',5),('pelvis','spine',5),('spine','mid',5),('mid','neck',5),('shL','shR',5),('neck','head',4)]
for s in 'LR':B+=[('sh'+s,'elbow'+s,4),('elbow'+s,'wrist'+s,3),('wrist'+s,'tip'+s,3),('hip'+s,'knee'+s,5),('knee'+s,'ankle'+s,4),('heel'+s,'toe'+s,3),('toe'+s,'tiptoe'+s,3),('ankle'+s,'heel'+s,3)]
im=Image.new('RGB',(L+n*W,len(names)*H),'#c9a878');T0=ImageDraw.Draw(im)
for r,c in enumerate(names):
  F=d['out'][c]['F'];way=float(c.split()[1])*math.pi/180;y0=F[0]['yaw'];a=y0+(math.pi/4 if view=='iso' else way-math.pi/2);tl=.5 if view=='iso' else .08;T0.text((4,r*H+60),c,fill=0)
  for i in range(n):
    t=(i-1)*dt;q=F[min(len(F)-1,12+int(round(t*60)))];px,_,pz=q['p'][A['pelvis']];rx,rz,bx,bz=math.cos(a),-math.sin(a),math.sin(a),math.cos(a)
    def P(p):
      x,y,z=p[0]-px,p[1],p[2]-pz;s=x*rx+z*rz;e=x*bx+z*bz;return (W*S/2+s*K,H*S-18*S-(y*math.cos(tl)-e*math.sin(tl))*K,e*math.cos(tl)+y*math.sin(tl))
    g0=Image.new('RGB',(W*S,H*S),'#d8b98a');g=ImageDraw.Draw(g0);T=[]
    for x,y,w in B:
      p,e=P(q['p'][A[x]]),P(q['p'][A[y]]);col='#b2402a' if x[-1]=='R' and y[-1]=='R' else '#1f4f8a' if x[-1]=='L' and y[-1]=='L' else '#222';T.append(((p[2]+e[2])/2,p,e,w,col))
    h=P(q['p'][A['head']]);T.append((h[2],h,None,.107,'#444'));u=P(q['p'][A['nose']]);T.append((u[2],u,None,.03,'#f4e4c0'));e=P(q['b']);T.append((e[2],e,None,.12,'#e07020'))
    for _,p,e,w,col in sorted(T,key=lambda t:t[0]):
      if e:
        g.line([p[:2],e[:2]],fill=col,width=w*S)
        for v in (p,e):g.ellipse([v[0]-w*S/2,v[1]-w*S/2,v[0]+w*S/2,v[1]+w*S/2],fill=col)
      else:g.ellipse([p[0]-w*K,p[1]-w*K,p[0]+w*K,p[1]+w*K],fill=col,outline='#111')
    if view=='side':g.line([0,H*S-18*S+3,W*S,H*S-18*S+3],fill='#a08050',width=2)
    g0=g0.resize((W,H),Image.LANCZOS);ImageDraw.Draw(g0).text((3,2),f'{max(t,-.07):.2f}',fill=0);im.paste(g0,(L+i*W,r*H))
im.save(out,quality=88)
