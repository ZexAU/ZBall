"""My own plain strip, side and front, on the recorded man's own size: python3 strip.py OUT.jpg FILE.pt..."""
import sys,matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt;from mine import *
fs=sys.argv[2:];fig,ax=plt.subplots(len(fs)*2,1,figsize=(15,3.0*len(fs)));N=12
for k,p in enumerate(fs):
    J,Q,B,A=pt(p);n=len(B);x=(J['Lthigh']-J['Rthigh']).mean(0);x[1]=0;x/=np.linalg.norm(x);f=np.cross(x,[0,1,0])
    for row,ax_ in((f,ax[2*k]),(-x,ax[2*k+1])):
        for c,i in enumerate(np.linspace(0,n-1,N).astype(int)):
            o=J['hip'][i]@row;P=lambda a:((J[a][i]@row)-o+c*1.6,J[a][i][1])
            for chain,col in((('hip','neck','head'),'k'),(('neck','Lsho','Lelb','Lwri','Lknu'),'b'),(('neck','Rsho','Relb','Rwri','Rknu'),'r'),(('hip','Lthigh','Lknee','Lankle','Lball'),'b'),(('hip','Rthigh','Rknee','Rankle','Rball'),'r')): ax_.plot(*zip(*[P(a) for a in chain]),col,lw=1.5)
            ax_.add_patch(plt.Circle((B[i]@row-o+c*1.6,B[i,1]),.12,fill=bool(A[i,336]),color='orange'));ax_.text(c*1.6,-.25,f'{i/60:.2f}',fontsize=7)
        ax_.set_aspect('equal');ax_.set_xlim(-.9,N*1.6);ax_.set_ylim(-.3,2.9);ax_.axis('off')
    ax[2*k].set_title(p.split('/')[-1],fontsize=8,loc='left')
plt.tight_layout(pad=.2);plt.savefig(sys.argv[1],dpi=75,pil_kwargs={'quality':70})
