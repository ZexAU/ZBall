"""c3d.py: reads a C3D file (Intel, DEC or MIPS numbers): {rate, first, labels, xyz[frames, points, 3] in metres (nan = not seen)}"""
import struct,sys,numpy as np
def read(f):
    b=open(f,'rb').read(); pb=(b[0]-1)*512; proc=b[pb+3]-83; E='>' if proc==3 else '<'
    def flt(x):
        if proc==2: a=np.frombuffer(x,'<u2').reshape(-1,2); return (((a[:,0].astype('u4')<<16)|a[:,1]).view('f4')/4).astype(float)
        return np.frombuffer(x,E+'f4').astype(float)
    H=lambda o:struct.unpack(E+'H',b[o:o+2])[0]
    n,na,f0,f1=H(2),H(4),H(6),H(8); sc=flt(b[12:16])[0]; ds=H(16); rate=flt(b[20:24])[0]
    P={};G={};p=pb+4
    while p<len(b):
        nl=struct.unpack('b',b[p:p+1])[0]; g=struct.unpack('b',b[p+1:p+2])[0]
        if nl==0 or g==0: break
        nl=abs(nl); name=b[p+2:p+2+nl].decode('latin1').strip().upper(); q=p+2+nl; nx=H(q); d=q+2
        if g<0: G[-g]=name
        else:
            t=struct.unpack('b',b[d:d+1])[0]; nd=b[d+1]; dim=list(b[d+2:d+2+nd]); s=d+2+nd; c=int(np.prod(dim)) if nd else 1; P[(g,name)]=(t,dim,b[s:s+c*abs(t)])
        if nx==0: break
        p=q+nx
    pt={k[1]:v for k,v in P.items() if G.get(k[0])=='POINT'}
    def s(k): t,dim,x=pt[k]; return [x[i:i+dim[0]].decode('latin1').strip() for i in range(0,len(x),dim[0])]
    lab=s('LABELS')[:n]; unit=(s('UNITS')[0].lower() if 'UNITS' in pt else 'mm'); w=4*n+na; start=(ds-1)*512; nf=f1-f0+1
    if sc<0: nf=min(nf,(len(b)-start)//(4*w)); a=flt(b[start:start+nf*w*4]).reshape(nf,w)[:,:4*n].reshape(nf,n,4); X=a[:,:,:3]; r=a[:,:,3]
    else: nf=min(nf,(len(b)-start)//(2*w)); a=np.frombuffer(b[start:start+nf*w*2],E+'i2').reshape(nf,w)[:,:4*n].reshape(nf,n,4); X=a[:,:,:3]*sc; r=a[:,:,3]
    X=X.astype(float).copy(); X[(r<0)|(np.abs(X).sum(2)==0)]=np.nan
    return dict(rate=rate,first=f0,labels=lab,unit=unit,proc=proc,xyz=X*{'mm':.001,'cm':.01,'m':1}.get(unit,.001))
if __name__=='__main__':
    for f in sys.argv[1:]:
        c=read(f); X=c['xyz']; L=[l.split(':')[-1].upper() for l in c['labels']]
        W=[i for i,l in enumerate(L) if l in('LFWT','RFWT','LBWT','RBWT','LASI','RASI','LPSI','RPSI')]
        with np.errstate(all='ignore'): h=np.nanmean(X[:,W],1)
        up=int(np.nanargmin(np.abs(np.nanmean(h,0)-.95))); 
        fl=[k for k in range(3) if k!=2]; k=max(1,round(.2*c['rate'])); v=np.hypot(*(h[2*k:,fl]-h[:-2*k,fl]).T)/(2*k/c['rate'])
        ok=np.flatnonzero(np.isfinite(v)); 
        if not len(ok): print(f.split('/')[-1],'no hips',L); continue
        t=lambda s:max((len(z) for z in ''.join('1' if x>=s else ' ' for x in np.nan_to_num(v)).split()),default=0)/c['rate']
        print(f"{'/'.join(f.split('/')[-2:]):62s} {c['rate']:.0f}Hz n{len(X)} hipz {np.nanmedian(h[:,2]):.2f} hips seen {ok[0]+k}-{ok[-1]+k} v first {v[ok[0]]:.1f} last {v[ok[-1]]:.1f} low {np.nanmin(v):.1f} top {np.nanmax(v):.2f} | t4 {t(4):.2f} t4.5 {t(4.5):.2f} t5 {t(5):.2f} t6 {t(6):.2f}")
