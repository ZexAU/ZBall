"""strip.py TRK OUT id[:t0-t1[:n]] ... : a strip of the retargeted man (dump.js), top row from his right side, bottom row from the front, both by the way he faces at the first picture (so a turn shows). Left arm and leg blue, right red.
Under each picture: the second in the clip, hips' height in cm, and L / R when that foot is down. The line is the floor, its ticks are 50 cm apart and fixed to the floor."""
import sys, json, numpy as np
from PIL import Image, ImageDraw
W, H, S = 150, 190, 82
def load(d, i):
    m = json.load(open(f'{d}/{i}.json')); a = np.fromfile(f'{d}/{i}.f32', 'f4').reshape(m['n'], len(m['keys']), 3); return m, {k: a[:, j].astype(float) for j, k in enumerate(m['keys'])}
def yaw(P): l = P['hipL']-P['hipR']; return np.arctan2(-l[:,2], l[:,0])
def downs(P, near=.045, slow=1.1):
    out = {}
    for s in 'LR':
        d = np.zeros(len(P['pelvis']), bool)
        for k in ('heel','toe'):
            p = P[k+s]; q = np.pad(p, ((2,2),(0,0)), 'edge'); v = np.hypot(q[4:,0]-q[:-4,0], q[4:,2]-q[:-4,2])*30; d |= (p[:,1] < near) & (v < slow)
        out[s] = d
    return out
LIMB = [('hip','knee',7),('knee','ankle',6),('heel','toe',5),('toe','tiptoe',5),('ankle','heel',4),('sh','elbow',5),('elbow','wrist',4),('wrist','tip',4)]
def draw(P, f, th, side):
    im = Image.new('RGB', (W, H), 'white'); g = ImageDraw.Draw(im); c, s = np.cos(th), np.sin(th); o = P['pelvis'][f]
    def q(p):
        x, y, z = p; fw = x*s+z*c; lf = x*c-z*s; ofw = o[0]*s+o[2]*c; olf = o[0]*c-o[2]*s
        # side: seen from his right, facing right; front: seen from ahead, his left is on the right
        return ((fw-ofw) if side else (lf-olf))*S+W/2, H-22-y*S, (-lf if side else fw)
    base = (o[0]*s+o[2]*c) if side else (o[0]*c-o[2]*s); g.line((0,H-22,W,H-22), fill='#999')
    for t in range(-3, 4): x = (np.round(base*2)/2+t*.5-base)*S+W/2; g.line((x,H-22,x,H-18), fill='#999')
    seg = []
    for L, col in (('L','#2b6cd4'),('R','#d4452b')):
        for a, b, w in LIMB: A, B = q(P[a+L][f]), q(P[b+L][f]); seg.append(((A[2]+B[2])/2, A, B, w, col))
    for a, b, w in (('pelvis','spine',11),('spine','mid',11),('mid','neck',12)): A, B = q(P[a][f]), q(P[b][f]); seg.append(((A[2]+B[2])/2, A, B, w, '#555'))
    for a, b, w in (('shL','shR',7),('hipL','hipR',8)): A, B = q(P[a][f]), q(P[b][f]); seg.append(((A[2]+B[2])/2, A, B, w, '#555'))
    h, n = q(P['head'][f]), q(P['nose'][f]); seg.append((h[2], h, n, 0, '#555'))
    for _, A, B, w, col in sorted(seg, key=lambda x: x[0]):
        if w: g.line((A[0],A[1],B[0],B[1]), fill=col, width=w); [g.ellipse((p[0]-w/2,p[1]-w/2,p[0]+w/2,p[1]+w/2), fill=col) for p in (A,B)]
        else: g.ellipse((A[0]-9,A[1]-10,A[0]+9,A[1]+10), fill='#777'); g.ellipse((B[0]-3,B[1]-3,B[0]+3,B[1]+3), fill='black')
    return im
def strip(d, out, spec):
    p = spec.split(':'); m, P = load(d, p[0]); n = m['n']; a, b = [float(x) for x in p[1].split('-')] if len(p) > 1 and p[1] else (0, (n-1)/120); N = int(p[2]) if len(p) > 2 else 12
    F = np.clip(np.round(np.linspace(a, b, N)*120).astype(int), 0, n-1); th = yaw(P)[F[0]]; D = downs(P); im = Image.new('RGB', (W*N, 2*H+14), 'white')
    for i, f in enumerate(F):
        im.paste(draw(P, f, th, True), (i*W, 0)); im.paste(draw(P, f, th, False), (i*W, H)); g = ImageDraw.Draw(im); g.text((i*W+8, 2*H-8), f'{f/120:.2f}s hips {P["pelvis"][f,1]*100:.0f} '+('L' if D['L'][f] else '-')+('R' if D['R'][f] else '-'), fill='black')
    ImageDraw.Draw(im).text((4, 2), f'{p[0]}  {a:.1f}-{b:.1f} s   top: side, bottom: front', fill='black')
    f = f'{out}/{p[0]}' + (f'_{a:.1f}-{b:.1f}' if len(p) > 1 and p[1] else '') + '.png'; im.quantize(32).save(f); return f, im
if __name__ == '__main__':
    import os; os.makedirs(sys.argv[2], exist_ok=True); from multiprocessing import Pool
    with Pool(4) as pool: r = pool.starmap(strip, [(sys.argv[1], sys.argv[2], s) for s in sys.argv[3:]])
    # one tall page to look at
    ims = [x[1] for x in r]; page = Image.new('RGB', (max(i.width for i in ims), sum(i.height for i in ims)), 'white'); y = 0
    for i in ims: page.paste(i, (0, y)); y += i.height
    page.save(sys.argv[2]+'/../page.png'); print(page.size)
