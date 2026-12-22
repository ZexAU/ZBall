"""Every row of the tables in 07-data.md against the checker's own numbers. python3 all.py REC DATA.md"""
import sys,re,glob,os;from mine import *;from check import feet,fl,g
R,T=sys.argv[1:3];SLOW=re.compile(r'^(143|33|34|141)_')
def load(n):
    f=f'{R}/cmu/{n}.bvh'
    if os.path.exists(f): J,_,_=bvh(f);return J,60 if SLOW.match(n) else 120
    return pt(f'{R}/bp/{n}.pt')[0],60
if __name__=='__main__':
    seen={};bad=0;rows=0;names=set()
    for l in open(T):
        c=[x.strip() for x in l.strip().strip('|').split('|')]
        m=len(c)==11 and re.match(r'([\d.]+)-([\d.]+)$',c[1])
        if not m: continue
        rows+=1;n=c[0];names.add(n);a,b=map(float,m.groups());J,f=seen.setdefault(n,None) or load(n);seen[n]=(J,f)
        i,j=map(int,re.match(r'(\d+)-(\d+)',c[2]).groups());K={k:v[i:j+1] for k,v in J.items()};v=speed(K,f)
        sp=[v[0],v[len(v)//2],v[-1],v.max()];th=[float(x) for x in c[4].split('/')]
        way=np.linalg.norm(np.diff(K['hip'][:,[0,2]],axis=0),axis=1).sum()
        legs=np.mean([np.linalg.norm(J[s+'thigh'][0]-J[s+'knee'][0])+np.linalg.norm(J[s+'knee'][0]-J[s+'ankle'][0]) for s in'LR'])
        W=J if len(J['hip'])<2500 else {k:v[max(0,i-300):j+300] for k,v in J.items()}
        e=[(t,x) for t,x in feet(J,f,fl(W))[.045] if a<t<=b];st=sum(max(0,sum(x==y for _,y in e)-1) for x in'LR')
        h=np.linalg.norm((K['Lwri']+K['Lknu'])/2-(K['Rwri']+K['Rknu'])/2,axis=1).min()
        ds=max(abs(x-y) for x,y in zip(sp,th));bads=[]
        if ds>.15: bads.append('speed')
        if abs(way-float(c[5]))>.25+.03*way: bads.append('way')
        if st!=int(c[6]): bads.append('strides')
        if abs(h-float(c[10].split('/')[-1]))>.04: bads.append('hands')
        if j+1>len(J['hip']) : bads.append('window past end')
        print(n,c[1],'len',len(J['hip']),'| mine','/'.join(f'{x:.1f}' for x in sp),f'way {way:.1f} leg {legs:.3f} strides {st} hands {h:.2f}','|',c[4],c[5],c[3],c[6],c[10].split('/')[-1],'|',*bads)
        if 'strides' in bads: print('     mine',' '.join(f'{x}{t}' for t,x in e),'| his',c[7])
    print('rows',rows,'clips',len(names))
