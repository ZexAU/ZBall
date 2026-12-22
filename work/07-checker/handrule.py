"""Does "the hands stop closing" give the moment of the catch? Tried on BallPlay-M catches, where the ball tells. python3 handrule.py REC"""
import sys,glob,os;from mine import *
D=[]
for p in sorted(glob.glob(sys.argv[1]+'/bp/003_008*catch*'))+[f'{sys.argv[1]}/bp/002_025pickle_rebound_{k}.pt' for k in(11,6,17,7,10,9,5)]:
    J,Q,B,A=pt(p);g=np.linalg.norm((J['Lwri']+J['Lknu'])/2-(J['Rwri']+J['Rknu'])/2,axis=1);a=np.zeros_like(B);a[1:-1]=(B[2:]-2*B[1:-1]+B[:-2])*3600;a[:,1]+=9.81
    i=next(i for i in range(1,len(B)) if A[i,336]>.5 and A[i-1,336]<.5);n=np.linalg.norm(Q[:,18:53]-B[:,None],axis=2).min(1)
    while i>1 and np.linalg.norm(a[i-1])>15 and n[i-1]<.3: i-=1
    v=np.gradient(g)*60;k=int(np.argmin(v[2:-2]))+2                  # fastest closing, over the whole clip, ball not used
    while k<len(g)-2 and v[k]<-.2: k+=1
    D.append(k/60-i/60);print(os.path.basename(p)[:-3],'ball met %.2f, hands stop closing %.2f (gap %.2f), late by %.2f'%(i/60,k/60,g[k],D[-1]))
D=np.array(D);print('middle %.2f, from %.2f to %.2f; within 0.05 s: %d of %d'%(np.median(D),D.min(),D.max(),(abs(D)<=.05).sum(),len(D)))
