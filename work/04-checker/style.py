"""style.py: a few files out of 100STYLE.zip on Zenodo by byte range; top hip speed over 0.4 s, own size and on our man"""
import io, urllib.request, zipfile, numpy as np, re
from check_lib import *
U = 'https://zenodo.org/api/records/8127870/files/100STYLE.zip/content'
class Web(io.RawIOBase):
    def __init__(s): s.p = 0; s.n = 1468515354; s.buf = (0, b'')
    def seekable(s): return True
    def readable(s): return True
    def tell(s): return s.p
    def seek(s, o, w=0): s.p = [0, s.p, s.n][w]+o; return s.p
    def read(s, n=-1):
        n = s.n-s.p if n < 0 else min(n, s.n-s.p); a, d = s.buf
        if not (a <= s.p and s.p+n <= a+len(d)):
            e = min(s.n, s.p+max(n, 1 << 20))-1; d = urllib.request.urlopen(urllib.request.Request(U, headers={'Range': f'bytes={s.p}-{e}'}), timeout=60).read(); a = s.p; s.buf = (a, d)
        r = d[s.p-a:s.p-a+n]; s.p += n; return r
z = zipfile.ZipFile(Web()); L = [n for n in z.namelist() if n.endswith('.bvh')]; print(len(L), 'bvh files,', sum('_FR' in n for n in L), 'FR,', sum('_TR' in n for n in L), 'TR')
for w in ('Rushed_FR', 'Angry_FR', 'Neutral_FR', 'StartStop_FR'):
    for n in [n for n in L if w in n][:1]:
        open('/tmp/s.bvh', 'wb').write(z.read(n)); b = bvh('/tmp/s.bvh') if b'LeftUpLeg' in open('/tmp/s.bvh', 'rb').read(9000) else None
        t = open('/tmp/s.bvh').read(); m = re.search(r'Frame Time:\s*([\d.]+)', t); dt = float(m.group(1)); X = np.array([l.split(None, 3)[:3] for l in t[m.end():].split('\n') if l.strip()], float)*.01; v = slope_speed(X[:, [0, 2]], dt); print(n, 'rate', round(1/dt), 'top own size %.2f' % np.nanmax(v), 'on our man about %.2f' % (np.nanmax(v)*.947/.8696))
