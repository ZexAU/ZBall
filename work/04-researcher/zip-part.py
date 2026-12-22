"""zip-part.py URL OUTDIR REGEX [--list]: take single files out of a zip on a server without the rest of it"""
import sys,re,io,os,zipfile,urllib.request,time
class R(io.RawIOBase):
    def __init__(s,u):
        s.u=u;s.p=0;r=s.get(0,0);s.n=int(r.headers['Content-Range'].split('/')[1]);s.b=b'';s.bo=0
    def get(s,a,b):
        for k in range(4):
            try:return urllib.request.urlopen(urllib.request.Request(s.u,headers={'Range':f'bytes={a}-{b}','User-Agent':'curl/8'}),timeout=60)
            except Exception as e:
                if k==3: raise
                time.sleep(3*(k+1))
    def seekable(s):return True
    def readable(s):return True
    def tell(s):return s.p
    def seek(s,o,w=0):s.p=o if w==0 else s.p+o if w==1 else s.n+o;return s.p
    def read(s,n=-1):
        if n<0:n=s.n-s.p
        if n==0:return b''
        if not(s.bo<=s.p and s.p+n<=s.bo+len(s.b)):
            m=max(n,1<<21);s.b=s.get(s.p,min(s.n,s.p+m)-1).read();s.bo=s.p
        d=s.b[s.p-s.bo:s.p-s.bo+n];s.p+=len(d);return d
u,o,rx=sys.argv[1:4];z=zipfile.ZipFile(R(u));I=[i for i in z.infolist() if re.search(rx,i.filename) and not i.is_dir()]
print(len(z.infolist()),'in zip;',len(I),'match;',sum(i.compress_size for i in I)//10**6,'MB packed')
if '--list' in sys.argv:
    for i in I: print(i.file_size,i.filename)
else:
    os.makedirs(o,exist_ok=True)
    for i in I: open(os.path.join(o,os.path.basename(i.filename)),'wb').write(z.read(i))
