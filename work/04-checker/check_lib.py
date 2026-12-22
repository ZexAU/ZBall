"""check_lib.py: the checker's own reading and measuring. Shares no code with work/04-researcher or the project's tools.
BVH -> joint positions (numpy), C3D -> marker positions, speed, strides, fall. Metres and seconds."""
import re, struct, numpy as np
from scipy.signal import find_peaks
OUR_LEG = 0.947   # thigh + shin of the 1.90 m man (given in 04-data.md; checked against motion.js in the check)

ALIAS = dict(root='Hips', lowerback='Spine', upperback='Spine1', neck='Neck', head='Head', lhumerus='LeftArm', lradius='LeftForeArm', lhand='LeftHand', rhumerus='RightArm', rradius='RightForeArm', rhand='RightHand', lfemur='LeftUpLeg', ltibia='LeftLeg', lfoot='LeftFoot', ltoes='LeftToeBase', rfemur='RightUpLeg', rtibia='RightLeg', rfoot='RightFoot', rtoes='RightToeBase')   # ericrun.bvh

def axis_rot(ax, deg):
    a = np.radians(deg); c, s = np.cos(a), np.sin(a); R = np.zeros((len(a), 3, 3)); i = 'XYZ'.index(ax); j, k = (i+1) % 3, (i+2) % 3
    R[:, i, i] = 1; R[:, j, j] = c; R[:, k, k] = c; R[:, j, k] = -s; R[:, k, j] = s
    return R

def bvh(path):
    txt = open(path, errors='replace').read(); head, mot = txt.split('MOTION', 1)
    J, stack, n = [], [], 0
    for ln in head.splitlines():
        t = ln.split()
        if not t: continue
        if t[0] in ('ROOT', 'JOINT', 'End'):
            J.append(dict(name=ALIAS.get(t[1], t[1]) if t[0] != 'End' else 'end', par=stack[-1] if stack else -1, ch=[], c0=n, off=None)); cur = len(J)-1
        elif t[0] == '{': stack.append(cur)
        elif t[0] == '}': stack.pop()
        elif t[0] == 'OFFSET': J[stack[-1]]['off'] = np.array([float(x) for x in t[1:4]])
        elif t[0] == 'CHANNELS': J[stack[-1]]['ch'] = t[2:]; J[stack[-1]]['c0'] = n; n += int(t[1])
    m = re.search(r'Frames:\s*(\d+)\s+Frame Time:\s*([\d.eE+-]+)', mot)
    D = np.array(mot[m.end():].split(), float).reshape(-1, n); N = len(D)
    W, P, out = [], [], {}
    for j in J:
        off = np.tile(j['off'], (N, 1)); R = np.tile(np.eye(3), (N, 1, 1)); tr = np.zeros((N, 3))
        for q, ch in enumerate(j['ch']):
            v = D[:, j['c0']+q]
            if ch.endswith('position'): tr[:, 'XYZ'.index(ch[0])] = v
            else: R = R @ axis_rot(ch[0], v)
        if j['par'] < 0: p, w = tr, R          # the root's own offset is not added: its position channels are the place
        else: p = P[j['par']] + np.einsum('nij,nj->ni', W[j['par']], off+tr); w = W[j['par']] @ R
        P.append(p); W.append(w)
        if j['name'] != 'end': out[j['name']] = p
    legs = [np.linalg.norm(next(j for j in J if j['name'] == s+b)['off']) for s in ('Left', 'Right') for b in ('Leg', 'Foot')]
    return dict(P=out, dt=float(m.group(2)), n=N, leg=sum(legs)/2)

def c3d(path):
    """own C3D reader: returns {label: (n,3) in metres, nan where not seen}, rate"""
    b = open(path, 'rb').read(); pb = b[0]; proc = b[(pb-1)*512+3]; assert proc in (84, 85, 86); E = '>' if proc == 86 else '<'
    def fl(raw):   # floats; proc 85 is DEC: the two halves are swapped and the number is four times too big
        return np.frombuffer(np.frombuffer(raw, '<u2').reshape(-1, 2)[:, ::-1].tobytes(), '<f4')/4 if proc == 85 else np.frombuffer(raw, E+'f4')
    nmk, _, f0, f1 = struct.unpack(E+'4H', b[2:10]); scale = float(fl(b[12:16])[0]); dstart, nana = struct.unpack(E+'2H', b[16:20]); rate = float(fl(b[20:24])[0])
    # parameters: labels and units
    i = (pb-1)*512+4; groups, params = {}, {}
    while True:
        ln = struct.unpack('b', b[i:i+1])[0]; gid = struct.unpack('b', b[i+1:i+2])[0]
        if ln == 0: break
        L = abs(ln); name = b[i+2:i+2+L].decode('latin1').upper(); o = i+2+L; nxt = struct.unpack(E+'h', b[o:o+2])[0]
        if gid < 0: groups[-gid] = name
        else:
            ty = struct.unpack('b', b[o+2:o+3])[0]; nd = b[o+3]; dim = list(b[o+4:o+4+nd]); s = o+4+nd; cnt = int(np.prod(dim)) if nd else 1
            raw = b[s:s+cnt*abs(ty)]
            if ty == -1 and nd >= 1: val = [raw[k*dim[0]:(k+1)*dim[0]].decode('latin1').strip() for k in range(cnt//max(dim[0], 1))]
            elif ty == 2: val = np.frombuffer(raw, E+'i2')
            elif ty == 4: val = fl(raw)
            else: val = raw
            params[(gid, name)] = val
        if nxt == 0: break
        i = o+nxt
    par = {(groups.get(g, g), n): v for (g, n), v in params.items()}
    lab = list(par.get(('POINT', 'LABELS'), [])); unit = (par.get(('POINT', 'UNITS')) or ['mm'])[0].lower(); k = {'mm': .001, 'cm': .01, 'm': 1}.get(unit, .001)
    n = f1-f0+1; per = nmk*4+nana; off = (dstart-1)*512
    A = np.frombuffer(b, E+'f4' if scale < 0 else E+'i2', n*per, off).reshape(n, per)[:, :nmk*4].reshape(n, nmk, 4).astype(float)
    X = A[..., :3]*(1 if scale < 0 else scale)*k; X[A[..., 3] < 0] = np.nan; X[np.all(X == 0, -1)] = np.nan
    return {(lab[m] if m < len(lab) else 'm%d' % m): X[:, m] for m in range(nmk)}, rate, dict(first=f0, last=f1, unit=unit, par=par)

def slope_speed(xy, dt, win=0.4):
    """speed at each picture: straight line fitted (least squares) to the hips over win seconds, only where the whole window fits"""
    h = int(round(win/2/dt)); n = len(xy); v = np.full(n, np.nan); t = np.arange(-h, h+1)*dt
    for i in range(h, n-h): v[i] = np.hypot(*(t @ xy[i-h:i+h+1] / (t @ t)))
    return v

def end_speed(xy, dt, win=0.4):
    """the researcher's stated way: end minus start over win seconds"""
    h = int(round(win/2/dt)); n = len(xy); v = np.full(n, np.nan)
    for i in range(h, n-h): v[i] = np.hypot(*(xy[i+h]-xy[i-h]))/(2*h*dt)
    return v

def ahead(foot, hips, dt):
    """foot in front of the hips along the way he goes, metres"""
    h = max(1, int(round(.2/dt))); n = len(hips); a = np.maximum(np.arange(n)-h, 0); b = np.minimum(np.arange(n)+h, n-1); d = hips[b]-hips[a]; d /= np.linalg.norm(d, axis=1)[:, None]
    return np.sum((foot-hips)*d, 1)

def peaks(a, dt, gap=.35, prom=.25):
    p, _ = find_peaks(a, distance=max(1, int(gap/dt)), prominence=prom); out = []
    for i in p:
        y0, y1, y2 = a[i-1:i+2]; den = y0-2*y1+y2; out.append((i+(0 if den == 0 else .5*(y0-y2)/den))*dt)
    return np.array(out)

def at(xy, t, dt): x = np.arange(len(xy))*dt; return np.array([np.interp(t, x, xy[:, 0]), np.interp(t, x, xy[:, 1])])

def strides(foot, hips, dt, sign=1, **k):
    t = peaks(sign*ahead(foot, hips, dt), dt, **k)
    return t, [(t[i], t[i+1]-t[i], np.hypot(*(at(hips, t[i+1], dt)-at(hips, t[i], dt)))/(t[i+1]-t[i])) for i in range(len(t)-1)]

def held(v, dt, lim):
    best = cur = 0
    for x in v:
        cur = cur+1 if x >= lim else 0; best = max(best, cur)
    return best*dt

WT = dict(Hips=.15, Spine1=.35, Head=.08, LeftUpLeg=.05, RightUpLeg=.05, LeftLeg=.12, RightLeg=.12, LeftFoot=.03, RightFoot=.03, LeftForeArm=.025, RightForeArm=.025, LeftHand=.015, RightHand=.015)
