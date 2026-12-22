"""Hands and head of the CMU clips read as catches, and how steady the hands' gap is while a ball is surely held. python3 heads.py REC"""
import sys;from mine import *
R=sys.argv[1]
def yaw(v): return np.degrees(np.arctan2(v[:,0],v[:,2]))
w=lambda a:(a+180)%360-180
for n,a,b in(('102_19',0,1.9),('102_18',0,1.9),('86_14',7,10.6),('86_14',11.6,13.8),('86_14',15,17)):
    J,_,G=bvh(f'{R}/cmu/{n}.bvh');f=120;h=(J['Lwri']+J['Lknu'])/2;r=(J['Rwri']+J['Rknu'])/2;gap=np.linalg.norm(h-r,axis=1)
    x=J['Lthigh']-J['Rthigh'];hy=np.degrees(np.arctan2(-x[:,2],x[:,0]));H=G['Head'];ny=yaw(H@np.array([0,0,1.]));t=w(ny-hy);v=lambda q:np.linalg.norm(np.gradient(q,1/f,axis=0),axis=1)
    fw=np.stack([np.sin(np.radians(hy)),0*hy,np.cos(np.radians(hy))],1);lf=np.stack([np.cos(np.radians(hy)),0*hy,-np.sin(np.radians(hy))],1);m=(h+r)/2-J['neck']
    print('==',n,'t gap | hands mid: height fwd left(+) | speed L R | head turned (+left) | hip turn')
    for i in range(int(a*f),min(int(b*f),len(gap)-1),6): print(f'{i/f:.2f} {gap[i]:.2f} | {(h+r)[i,1]/2:.2f} {m[i]@fw[i]:.2f} {m[i]@lf[i]:.2f} | {v(h)[i]:.1f} {v(r)[i]:.1f} | {t[i]:.0f} | {w(hy[i]-hy[int(a*f)]):.0f}')
print('== gap at the start of the other 102 clips, each 0.1 s to 1.0')
for k in(1,2,3,4,20,21,29,30,32,33):
    try: J,_,_=bvh(f'{R}/cmu/102_{k:02d}.bvh')
    except OSError: continue
    print(k,' '.join(f'{x:.2f}' for x in np.linalg.norm((J["Lwri"]+J["Lknu"])/2-(J["Rwri"]+J["Rknu"])/2,axis=1)[:264:12]))
