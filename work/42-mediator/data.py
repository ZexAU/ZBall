import json,math,random,struct,base64
d=json.load(open('/tmp/w/idles60.json'));JN=d['JN'];o=d['out']
bad={}
for i,e in o.items():
    F=e['F']
    if F[0]['yaw'] is None: bad[(i,'yaw')]=1
    for f in F[::50]:
        for k,p in zip(JN,f['p']):
            if None in p: bad[(i,k)]=bad.get((i,k),0)+1
print('missing',bad)
def fix(f):
    P=f['p'];pe,sp,mi=JN.index('pelvis'),JN.index('spine'),JN.index('mid')
    if None in P[sp]: P[sp]=[(a+b)/2 for a,b in zip(P[pe],P[mi])]
def yaw(f):
    a,b=f['p'][JN.index('hipL')],f['p'][JN.index('hipR')];return math.atan2(-(a[2]-b[2]),a[0]-b[0])
ids=['C','D','E','A5','A6','W1','W2','J1','G1','N2','Z2','A1n','A2n','A3n']
random.seed(260326);ball=[i for i in ids if not i.endswith('n')];nb=[i for i in ids if i.endswith('n')];random.shuffle(ball);random.shuffle(nb)
L='ABCDEGHIJKLMNO';key={'F':'F'};out=[]
for l,i in zip(L,ball+nb): key[l]=i
pi=JN.index('pelvis')
for l,i in [('F','F')]+[(l,key[l]) for l in L]:
    F=o[i]['F']
    for f in F: fix(f)
    a=math.radians(20)-yaw(F[0]);c,s=math.cos(a),math.sin(a);r=list(F[0]['p'][pi]);v=[]
    for f in F:
        for p in f['p']+([f['b']] if f['b'] else []):
            x,z=p[0]-r[0],p[2]-r[2];v+=[round((x*c+z*s)*1000),round(p[1]*1000),round((-x*s+z*c)*1000)]
    print(l,i,'farthest from the start %.2f m'%(max(map(abs,v))/1000),'yaw drift',round((yaw(F[-1])-yaw(F[0]))*57.3))
    out.append({'l':l,'ball':bool(F[0]['b']),'n':len(F),'q':base64.b64encode(struct.pack('<%dh'%len(v),*v)).decode()})
json.dump(out,open('/tmp/idle/idles.json','w'),separators=(',',':'));json.dump({k:[v,o[v]['what']] for k,v in key.items()},open('/tmp/w/idle-key.json','w'),indent=0)
