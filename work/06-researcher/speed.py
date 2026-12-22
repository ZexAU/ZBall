import sys; sys.path.insert(0,'/home/user/lab/work/06-researcher'); from strip import *; from scan import sm
for i in sys.argv[1:]:
    i,a,b=i.split(':'); m,P=load('trk',i); y=np.unwrap(yaw(P)); p=sm(P['pelvis'],31); v=np.gradient(p,axis=0)*120; ys=sm(y[:,None],25)[:,0]; f=v[:,0]*np.sin(ys)+v[:,2]*np.cos(ys); l=v[:,0]*np.cos(ys)-v[:,2]*np.sin(ys)
    print(i,' '.join(f'{t:.1f}:{f[k]:.1f}/{l[k]:.1f}/{np.degrees(ys[k]-ys[int(float(a)*120)]):.0f}' for t in np.arange(float(a),min(float(b),(m["n"]-1)/120),.25) for k in [int(t*120)]))
