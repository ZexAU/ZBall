"""True rate per person, ball events, copies, head and hands. python3 more.py REC"""
import sys,glob,os,collections;from mine import *;from check import feet,fl
R=sys.argv[1]
print('# fall of the body centre while both feet are up, at the STAMPED rate (0.15 s or longer stretches, middle part)')
P=collections.defaultdict(list)
for p in sorted(glob.glob(R+'/cmu/*.bvh')):
    n=os.path.basename(p)[:-4];J,f,_=bvh(p);f=120;c=com(J)[:,1];F=feet(J,f,fl(J));up=~(F['L',.045]|F['R',.045]);d=np.flatnonzero(np.diff(np.r_[0,up.astype(int),0]))
    lo=np.minimum.reduce([J[s+q][:,1]-fl(J)[s+q] for s in'LR' for q in('ankle','ball')])
    for a,b in zip(d[::2],d[1::2]):
        a+=3;b-=3
        if b-a>=(14 if len(sys.argv)<3 else 9) and a>5 and b<len(c)-5 and (lo[a:b]>float(sys.argv[2] if len(sys.argv)>2 else .02)).all(): P[n.split('_')[0]].append((-2*np.polyfit(np.arange(b-a)/f,c[a:b],2)[0],b-a,n))
for k,v in P.items():
    w=[x for x in v];print(k,'falls',len(w),'middle %.1f'%np.median([x[0] for x in w]),'| longest five',[(round(x[0],1),round(x[1]/120,2),x[2]) for x in sorted(w,key=lambda x:-x[1])[:5]])
print('# ball: falls, own touch test');S={}
for p in sorted(glob.glob(R+'/bp/*.pt')):
    n=os.path.basename(p)[:-3];J,Q,B,A=pt(p);S[n]=(J,Q,B,A);fl_=A[:,336].round()
    a=np.zeros_like(B);a[1:-1]=(B[2:]-2*B[1:-1]+B[:-2])*3600;a[:,1]+=9.81;off=np.linalg.norm(a,axis=1)
    H={'R':np.linalg.norm(Q[:,37:53]-B[:,None],axis=2).min(1),'L':np.linalg.norm(Q[:,18:34]-B[:,None],axis=2).min(1)}
    near=np.minimum(H['L'],H['R']);bo=[round(i/60,2) for i in range(1,len(B)-1) if B[i,1]<=B[i-1,1] and B[i,1]<B[i+1,1] and B[i,1]<.25]
    ev=[]
    for i in range(1,len(B)):
        if fl_[i]!=fl_[i-1]: ev.append(f"{'on' if fl_[i] else 'off'} {i/60:.2f} (gap L{H['L'][i]:.2f} R{H['R'][i]:.2f})")
    free=(fl_==0)&(B[:,1]>.2);g=[];i=0
    while i<len(B):
        if free[i]:
            j=i
            while j<len(B) and free[j]: j+=1
            if j-i>=14: g.append(round(-2*np.polyfit(np.arange(j-i-4)/60,B[i+2:j-2,1],2)[0],1))
            i=j
        else: i+=1
    t=[i for i in range(1,len(B)) if fl_[i] and not fl_[i-1]]
    met=[]
    for i in t:
        j=i
        while j>1 and off[j-1]>15 and near[j-1]<.3: j-=1
        met.append(round(j/60,2))
    if not 'pick_' in n or 'dribble' in n: print(n[:34],'falls',g,'bounce',bo,'met',met,'|',' '.join(ev),'| ball top %.2f start %.2f'%(B[:,1].max(),B[0,1]))
print('# copies: same hip path (after moving the start), mean gap under 1 cm, any offset up to 60 pictures')
N=list(S)
def rel(x): return x
for i,a in enumerate(N):
    for b in N[i+1:]:
        x,y=S[a][0],S[b][0]
        sig=lambda J:np.stack([np.linalg.norm(J['Lwri']-J['Rwri'],axis=1),np.linalg.norm(J['Lankle']-J['Rankle'],axis=1),J['hip'][:,1]],1)
        X,Y=sig(x),sig(y)
        for o in range(-60,61):
            u,v=(X[o:],Y) if o>=0 else (X,Y[-o:]);m=min(len(u),len(v))
            if m>30 and abs(u[:m]-v[:m]).mean()<.01: print(' ',a,'=',b,'offset',o,'over',m,'gap %.4f'%abs(u[:m]-v[:m]).mean());break
