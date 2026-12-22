"""Own reader of C3D marker files (Intel or DEC numbers), for the first-hand ACCAD recordings."""
import struct, numpy as np
def load(path):
    b = open(path, 'rb').read(); pp = b[0]; proc = b[(pp - 1) * 512 + 3]
    if proc not in (84, 85): raise SystemExit('%s: processor type %d not handled' % (path, proc))
    def flt(raw):
        if proc == 84: return np.frombuffer(raw, '<f4')
        w = np.frombuffer(raw, '<u2').reshape(-1, 2)[:, ::-1].astype('<u2'); return np.frombuffer(w.tobytes(), '<f4') / 4   # DEC: words swapped, times 4
    npt, nan, first, last, gap = struct.unpack('<5H', b[2:12]); scale = float(flt(b[12:16])[0]); start = struct.unpack('<H', b[16:18])[0]; rate = float(flt(b[20:24])[0])
    groups, params, at = {}, {}, (pp - 1) * 512 + 4
    while True:
        ln, gid = struct.unpack('bb', b[at:at + 2])
        if ln == 0 or gid == 0: break
        ln = abs(ln); name = b[at + 2:at + 2 + ln].decode('latin1').upper(); q = at + 2 + ln; nxt = struct.unpack('<h', b[q:q + 2])[0]
        if gid < 0: groups[-gid] = name
        else:
            ty, nd = struct.unpack('bB', b[q + 2:q + 4]); dims = list(b[q + 4:q + 4 + nd]); r = q + 4 + nd; n = int(np.prod(dims)) if dims else 1
            raw = b[r:r + n * abs(ty)]
            if ty == -1: w = dims[0] if dims else 1; val = [raw[i:i + w].decode('latin1').strip() for i in range(0, len(raw), w)]
            elif ty == 4: val = flt(raw)
            else: val = np.frombuffer(raw, {1: 'i1', 2: '<i2'}[ty])
            params[(gid, name)] = val
        if nxt == 0: break
        at = q + nxt
    par = {groups.get(g, '?') + ':' + n: v for (g, n), v in params.items()}
    nf = last - first + 1; ty = '<f4' if scale < 0 else '<i2'; w = npt * 4 + nan
    size = np.dtype(ty).itemsize; raw = b[(start - 1) * 512:]; raw = raw[:min(nf * w, len(raw) // size) * size]
    d = flt(raw) if scale < 0 else np.frombuffer(raw, ty); nf = len(d) // w
    d = d[:nf * w].reshape(nf, w)[:, :npt * 4].reshape(nf, npt, 4).astype(float); X = d[:, :, :3] * (1 if scale < 0 else scale)
    X[d[:, :, 3] < 0] = np.nan
    return X, par.get('POINT:LABELS', []), float(rate), par
if __name__ == '__main__':
    import sys
    for f in sys.argv[1:]:
        X, L, r, p = load(f); print(f.split('/')[-1], X.shape, 'rate', r, 'units', p.get('POINT:UNITS'), 'gaps %.1f%%' % (100 * np.isnan(X[:, :, 0]).mean())); print('  ', L); print('   range', np.nanmin(X, (0, 1)).round(), np.nanmax(X, (0, 1)).round())
