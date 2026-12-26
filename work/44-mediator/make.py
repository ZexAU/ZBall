import json,math,struct,base64
d=json.load(open('raw.json'));JN=['shL','shR','elbowL','elbowR','wristL','wristR','tipL','tipR','hipL','hipR','kneeL','kneeR','ankleL','ankleR','pelvis','spine','mid','neck','heelL','toeL','tiptoeL','heelR','toeR','tiptoeR','head','nose']
K=1.9/178.4;R=.12;G=9.81
def rot(q,v):
    x,y,z,w=q;a=(y*v[2]-z*v[1],z*v[0]-x*v[2],x*v[1]-y*v[0]);b=(y*a[2]-z*a[1],z*a[0]-x*a[2],x*a[1]-y*a[0]);return [v[i]+2*(w*a[i]+b[i]) for i in range(3)]
def qmul(a,b):
    ax,ay,az,aw=a;bx,by,bz,bw=b;return[aw*bx+ax*bw+ay*bz-az*by,aw*by-ax*bz+ay*bw+az*bx,aw*bz+ax*by-ay*bx+az*bw,aw*bw-ax*bx-ay*by-az*bz]
name={'01_Stationary_Dribble':'Stationary dribble','02_Dribble_01':'Dribble 1','03_Dribble_02':'Dribble 2','04_Dribble_03':'Dribble 3','05_Dribble_04':'Dribble 4','06_Dribble_05':'Dribble 5','07_Dribble_06':'Dribble 6','12_Defensive_Stance':'Defensive stance'}
out=[]
for k,F in d.items():
    q0=F[0]['hq'];inv=[-q0[0],-q0[1],-q0[2],q0[3]];M=[]
    for f in F:
        j={n:[c*K for c in v] for n,v in f.items() if n!='hq'};fw=rot(qmul(f['hq'],inv),[0,0,1]);up=rot(qmul(f['hq'],inv),[0,1,0])
        c=[(j['headb'][i]+j['headt'][i])/2 for i in range(3)];j['head']=c;j['nose']=[c[i]+fw[i]*.107 for i in range(3)]
        for s in 'LR':
            a,t=j['ankle'+s],j['toe'+s];u=[a[i]-t[i] for i in range(3)];l=math.hypot(*u) or 1;j['heel'+s]=[a[0]+u[0]/l*.05,max(.02,a[1]-.07),a[2]+u[2]/l*.05]
            j['hand'+s]=[(j['palm'+s][i]+j['tip'+s][i])/2 for i in range(3)]
        M.append(j)
    n=len(M);ball=None
    if 'Defensive' not in k:
        ev=[]
        for s in 'LR':
            y=[m['hand'+s][1] for m in M];y=[sum(y[max(0,i-2):i+3])/len(y[max(0,i-2):i+3]) for i in range(n)];v=[0]+[(y[i+1]-y[i-1])*30 for i in range(1,n-1)]+[0]
            for i in range(3,n-12):
                if v[i]<-1.1 and v[i]==min(v[max(0,i-9):i+10]):
                    r=i
                    while r<n-1 and v[r]<.45*v[i]: r+=1
                    ev.append((r,s,-v[i],y,v))
        ev.sort(key=lambda e:e[0]);E=[]
        for e in ev:
            if E and e[0]-E[-1][0]<16:
                if e[2]>E[-1][2]: E[-1]=e
            else: E.append(e)
        fl=[]
        for a,b in zip(E,E[1:]):
            r=a[0];y,v=b[3],b[4];p=max(range(max(r+8,b[0]-40),b[0]+1),key=lambda i:y[i]) if b[0]>r+9 else b[0];c=p
            while c>r+13 and v[c-1]>.25: c-=1
            c=max(r+13,min(c,r+42));fl.append((r,c,a[1],b[1]))
        at=lambda i,s:[M[i]['hand'+s][0],max(R,M[i]['hand'+s][1]-R*.95),M[i]['hand'+s][2]]
        ball=[None]*n
        for z,(r,c,a,b) in enumerate(fl):
            A,B=at(r,a),at(min(c,n-1),b);T=(c-r)/60;t1=T*.46;t2=T-t1;v0=(A[1]-R-.5*G*t1*t1)/t1;v1=(B[1]-R+.5*G*t2*t2)/t2
            for i in range(r,min(c,n)):
                t=(i-r)/60;u=t/T;yy=A[1]-v0*t-.5*G*t*t if t<t1 else R+v1*(t-t1)-.5*G*(t-t1)**2;ball[i]=[A[0]+(B[0]-A[0])*u,max(R,yy),A[2]+(B[2]-A[2])*u]
            e=fl[z+1][0] if z+1<len(fl) else n
            for i in range(c,min(e,n)): ball[i]=at(i,b)
        T=[(c-r)/60 for r,c,_,_ in fl];first=fl[0][0];ball=[b or at(i,fl[0][2]) for i,b in enumerate(ball)]
        print(k,'bounces',len(fl),'a second %.2f'%(len(fl)/(n/60)),'flight %.2f..%.2f'%(min(T),max(T)),'hands',''.join(a for _,_,a,_ in fl))
    a0=108 if n>700 else 96;S=M[a0:n-30];B=ball[a0:n-30] if ball else None
    m=S[len(S)//2];ya=lambda m:math.atan2(-(m['hipL'][2]-m['hipR'][2]),m['hipL'][0]-m['hipR'][0]);W=S[::20];cx=sum(math.cos(ya(x)) for x in W);sx=sum(math.sin(ya(x)) for x in W);a=math.radians(20)-math.atan2(sx,cx);c,s=math.cos(a),math.sin(a);ox=sum(x['pelvis'][0] for x in W)/len(W);oz=sum(x['pelvis'][2] for x in W)/len(W);v=[]
    for i,m in enumerate(S):
        for p in [m[x] for x in JN]+([B[i]] if B else []):
            x,z=p[0]-ox,p[2]-oz;v+=[round((x*c+z*s)*1000),round(p[1]*1000),round((-x*s+z*c)*1000)]
    out.append({'l':name[k],'ball':bool(B),'n':len(S),'q':base64.b64encode(struct.pack('<%dh'%len(v),*v)).decode()});print('   shown',round(len(S)/60,1),'s, wanders',round(max(math.hypot(m['pelvis'][0]-ox,m['pelvis'][2]-oz) for m in S),2),'m')
o=json.load(open('/home/claude/idle/idles.json'));ref=[x for x in o if x['l'] in('F','I')]
json.dump(out+ref,open('page/clips.json','w'),separators=(',',':'))
