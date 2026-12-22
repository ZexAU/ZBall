"""05-checker: own search of the whole CMU library by the path of the hips only.
Use: python3 -I scan.py cmu.tar.gz > scan.tsv     Reads the archive as a stream, unpacks nothing.
Every file is tried at 120 pictures a second and, marked 60, at 60 (some were recorded so)."""
import sys,tarfile,re,numpy as np
U=.0254/.45;LEG=.947
def sm(x,w):
    w=max(3,int(round(w))|1);p=np.pad(x,((w//2,w//2),(0,0)),mode='reflect',reflect_type='odd');c=np.cumsum(np.r_[np.zeros((1,x.shape[1])),p],0);return (c[w:]-c[:-w])/w
def look(name,xz,k,f):
    n=len(xz)
    if n<.6*f: return
    h=sm(sm(xz,.1*f),.1*f);v=np.gradient(h,1/f,axis=0)*k;s=np.hypot(*v.T);out=[]
    if s.max()>9: tag='jump'            # faster than anyone here runs: a break in the file
    else: tag=''
    below=np.where((s[:-1]>=1)&(s[1:]<1))[0]
    for i in below:
        a=np.where(s[max(0,i-int(f)):i]>=4)[0]
        if len(a): out.append(('stop',i/f,'4 to 1 in %.2f s'%((i-(max(0,i-int(f))+a[-1]))/f)))
    # way before and after a window of w seconds, moving at least vmin at both ends
    ang=np.unwrap(np.arctan2(v[:,0],v[:,1]))
    for lab,w,lo,vmin,vmid in(('cut',.35,45,2.5,2),('round',.9,150,2.3,0),('round',1.6,150,2.3,0),('round',2.4,150,2.3,0)):
        W=int(w*f)
        if n<=W: continue
        a,b=v[:-W],v[W:];sa,sb=s[:-W],s[W:]
        d=np.degrees(np.abs(np.arctan2(a[:,0]*b[:,1]-a[:,1]*b[:,0],(a*b).sum(1))))
        ok=(d>=lo)&(sa>=vmin)&(sb>=vmin)
        if vmid: ok&=np.array([s[i:i+W].min()>=vmid for i in range(n-W)]) if ok.any() else ok
        i=0
        while ok.any() and i<len(ok):
            if ok[i]:
                j=i
                while j<len(ok) and ok[j]: j+=1
                q=i+int(d[i:j].argmax());out.append((lab,q/f,'%.0f deg in %.2f s, %.1f in, %.1f least, %.1f out'%(d[q],w,sa[q],s[q:q+W].min(),sb[q])));i=j
            i+=1
    for o in out: print(name,int(f),o[0],'%.2f'%o[1],o[2],tag,sep='\t')
N=0
with tarfile.open(sys.argv[1],'r|gz') as T:
    for m in T:
        if not m.name.endswith('.bvh'): continue
        t=T.extractfile(m).read().decode('latin1');N+=1;name=m.name.split('/')[-1][:-4]
        try:
            head,mot=t.split('MOTION');o={a:np.linalg.norm(list(map(float,b.split()))) for a,b in re.findall(r'JOINT (\w+)\s*\{\s*OFFSET ([^\n]+)',head)}
            leg=U*(o['LeftLeg']+o['LeftFoot']+o['RightLeg']+o['RightFoot'])/2
            xz=np.array([(float(a[0]),float(a[2])) for a in(l.split(None,3) for l in mot.strip().splitlines()[2:]) if len(a)>2])[1:]*U
            for f in(120.,60.): look(name,xz,LEG/leg,f)
        except Exception as e: print(name,0,'unread',0,repr(e),'',sep='\t')
print('#files',N,sep='\t')
