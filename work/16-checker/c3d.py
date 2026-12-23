"""Own small C3D reader (checker, job 16). read(path) -> rate, {label: (n,3) metres, nan where missing}"""
import struct, numpy as np
def dec(raw):
    """DEC (VAX) floats to IEEE: swap the two 16-bit words, divide by 4"""
    w = np.frombuffer(raw, '<u2').reshape(-1, 2)[:, ::-1].copy()
    return np.frombuffer(w.tobytes(), '<f4').astype(float) / 4
def read(path):
    b = open(path, 'rb').read(); pb = (b[0] - 1) * 512; vax = b[pb + 3] == 85
    npt, nan_, f0, f1, gap, scale, start, naf, rate = struct.unpack('<HHHHHfHHf', b[2:24])
    if vax: scale = dec(b[12:16])[0]; rate = dec(b[20:24])[0]
    p = pb + 4; groups = {}; params = []
    while True:
        nl = struct.unpack('b', b[p:p+1])[0]; gid = struct.unpack('b', b[p+1:p+2])[0]
        if nl == 0 or gid == 0: break
        nl = abs(nl); name = b[p+2:p+2+nl].decode('latin1').upper(); q = p + 2 + nl; off = struct.unpack('<h', b[q:q+2])[0]
        if gid < 0: groups[-gid] = name
        else:
            t = struct.unpack('b', b[q+2:q+3])[0]; nd = b[q+3]; dims = list(b[q+4:q+4+nd]); d = q + 4 + nd
            n = int(np.prod(dims)) if dims else 1
            if t == -1:
                L = dims[0]; val = [b[d+i*L:d+(i+1)*L].decode('latin1').strip() for i in range(n // L if L else 0)]
            else: val = np.frombuffer(b[d:d+n*abs(t)], {1: 'u1', 2: '<i2', 4: '<f4'}[t])
            params.append((gid, name, val))
        if off == 0: break
        p = q + off
    P = {(groups.get(g), n): v for g, n, v in params}
    labels = P[('POINT', 'LABELS')]; units = P.get(('POINT', 'UNITS'), ['mm'])[0]
    nf = f1 - f0 + 1
    if ('POINT', 'FRAMES') in P: nf = max(nf, 0)
    flt = scale < 0; w = 4 if flt else 2; per = npt * 4 + nan_
    body = b[(start-1)*512:]; body = body[:len(body) // 4 * 4]
    raw = dec(body) if flt and vax else np.frombuffer(body, '<f4' if flt else '<i2'); nf = min(nf, len(raw) // per)
    raw = raw[:nf*per].reshape(nf, per)[:, :npt*4].reshape(nf, npt, 4).astype(float)
    xyz = raw[:, :, :3] * (1 if flt else scale); bad = (raw[:, :, 3] < 0) | (np.abs(xyz).sum(2) == 0); xyz[bad] = np.nan
    xyz *= .001 if units.lower().startswith('mm') else 1
    return rate, {l: xyz[:, i] for i, l in enumerate(labels) if i < npt}
