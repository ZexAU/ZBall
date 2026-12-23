#!/usr/bin/env python3
"""measure.py man/*.json : the quick changes of direction in clips that man.js put on the 1.90 m man. One line a clip, for its hardest step; --all prints every step.
Speeds in the recorded person's own size (man's speed / size). Lengths in cm on the 1.90 m man (standing hips: 98 cm).
Body's middle: weights as in real.js. Its path is low-passed at 8 a second (Butterworth, both ways) before speeds are taken; nothing else is smoothed.
step: one time a foot is down (the project's RealMeasure.steps, slow = 1.4). For each: way and speed when it lands and when it lifts, angle between them, change of speed (m/s).
hard step = the step with the biggest change of speed. in/out = the most speed in the 0.5 s before it lands / after it lifts. turn = angle between the ways at those two moments.
share = the part of the turn done while that foot is down. low = hips' lowest within 0.3 s. wide = most distance between the ankles across the way he came, while it is down."""
import sys, json, numpy as np
from scipy.signal import butter, filtfilt
WT = {'pelvis': .15, 'mid': .35, 'head': .08, 'hipL': .05, 'hipR': .05, 'kneeL': .12, 'kneeR': .12, 'ankleL': .03, 'ankleR': .03, 'elbowL': .025, 'elbowR': .025, 'wristL': .015, 'wristR': .015}
B, A = butter(2, 8 / 60)
ang = lambda a, b: float(np.degrees(np.arctan2(a[1] * b[0] - a[0] * b[1], a @ b)))  # + = to his left (x, z, y up: way = atan2(x, z))
def load(f):
    d = json.load(open(f)); P = np.array(d['P']).reshape(len(d['P']), -1, 3); d['J'] = {k: P[:, i] for i, k in enumerate(d['keys'])}; return d
def com(J): w = sum(WT.values()); return sum(J[k] * v for k, v in WT.items()) / w
def analyse(d):
    J, k = d['J'], d['size']; c = com(J)[:, [0, 2]]; n = len(c); pad = min(30, n - 1); c = filtfilt(B, A, c, axis=0, padlen=pad); v = np.gradient(c, axis=0) * 120 / k; sp = np.linalg.norm(v, axis=1); out = []
    for s in d['steps']:
        a, b = s['i0'], min(s['i1'], n - 1); S = s['s']; O = 'R' if S == 'L' else 'L'
        if b - a < 5: continue
        va, vb = v[a], v[b]; dv = float(np.linalg.norm(vb - va)); i0, i1 = max(0, a - 60), min(n, b + 60); ia = i0 + int(np.argmax(sp[i0:a + 1])); ib = b + int(np.argmax(sp[b:i1])) if b < n else b
        w = v[ia] / max(sp[ia], 1e-6); lat = np.array([w[1], -w[0]]); q = (J['ankle' + S] - J['ankle' + O])[a:b, :][:, [0, 2]]; off = (J['toe' + S][:, [0, 2]] - com(J)[:, [0, 2]])[a:b]
        lo = slice(max(0, a - 36), min(n, b + 36)); bend = lambda i: 0
        kn = [np.degrees(np.arccos(np.clip(np.sum((J['knee' + S][i] - J['hip' + S][i]) * (J['ankle' + S][i] - J['knee' + S][i])) / np.linalg.norm(J['knee' + S][i] - J['hip' + S][i]) / np.linalg.norm(J['ankle' + S][i] - J['knee' + S][i]), -1, 1))) for i in range(a, b)]
        out.append(dict(s=S, t0=a / 120, t1=b / 120, open=a == 0, cut=s['i1'] >= n - 1, dv=dv, stepTurn=ang(va, vb) if min(sp[a], sp[b]) > .5 else float('nan'), vland=float(sp[a]), vlift=float(sp[b]), vin=float(sp[ia]), vout=float(sp[ib]), turn=ang(v[ia], v[ib]), tin=ia / 120, tout=ib / 120, vmin=float(sp[ia:ib + 1].min()), low=float(J['pelvis'][lo, 1].min() * 100), wide=float(np.abs(q @ lat).max() * 100), off=float(np.linalg.norm(off, axis=1).max() * 100), knee=float(max(kn)), g=dv / max((b - a) / 120, .01) / 9.81))
    return out, sp, v, c
def show(n, r): return '%-44s %s %5.2f-%5.2f dv %4.1f (%.1f g) step %4.0f° | in %4.1f out %4.1f slowest %4.1f turn %4.0f° in %4.2f s | hips %3.0f wide %3.0f foot off %3.0f knee %3.0f%s' % (n[:44], r['s'], r['t0'], r['t1'], r['dv'], r['g'], r['stepTurn'], r['vin'], r['vout'], r['vmin'], r['turn'], r['tout'] - r['tin'], r['low'], r['wide'], r['off'], r['knee'], ' (clip starts or ends in it)' if r['open'] or r['cut'] else '')
if __name__ == '__main__':
    al = '--all' in sys.argv
    for f in [a for a in sys.argv[1:] if not a.startswith('--')]:
        d = load(f); o, sp, v, c = analyse(d); n = d['file']
        if al: print('##', n, '%.2f s' % (len(sp) / 120), 'top %.1f' % sp.max()); [print('  ', show('', r)) for r in o]; continue
        p = [r for r in o if not r['open'] and not r['cut']] or o
        if p: print(show(n, max(p, key=lambda r: r['dv'])))
