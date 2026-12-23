"""Takes only trials 7, 8, 9 of the football set out of the 987 MB zip, by asking for parts of the file."""
import io, re, subprocess, zipfile, os
U = 'https://zenodo.org/records/3732988/files/imuValidation.zip?download=1'; N = 987390584
class F(io.RawIOBase):
    p = 0
    def seekable(s): return True
    def readable(s): return True
    def seek(s, o, w=0): s.p = o if w == 0 else (s.p if w == 1 else N) + o; return s.p
    def tell(s): return s.p
    def readinto(s, b):
        n = min(len(b), N - s.p)
        if n <= 0: return 0
        d = subprocess.run(['curl', '-sSfL', '--retry', '4', '-r', '%d-%d' % (s.p, s.p + n - 1), U], capture_output=True, check=True).stdout; b[:len(d)] = d; s.p += len(d); return len(d)
z = zipfile.ZipFile(io.BufferedReader(F(), 1 << 20)); os.makedirs('/tmp/fb', exist_ok=True)
for n in z.namelist():
    m = re.search(r'(PP\d+).*trial([789])\.c3d$', n)
    if m: open('/tmp/fb/%s_%s.c3d' % m.groups(), 'wb').write(z.read(n)); print(n, flush=True)
