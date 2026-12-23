#!/usr/bin/env python3
"""window.py clip.json t0 t1 [...more triples] : what a stretch holds, on the 1.90 m man: top speed (person's own size), top speed sideways to his chest, hips' middle and lowest (cm), ankles' distance least and most (cm),
crossed = pictures where the feet pass each other sideways, longest hard reversal: number of times the sideways way turns round with at least 0.7 m/s on both sides."""
import sys, numpy as np, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from measure import load, analyse
def win(f, t0, t1):
    d = load(f); o, sp, v, c = analyse(d); J = d['J']; s = slice(int(t0 * 120), int(t1 * 120)); lr = (J['shoulderL'] - J['shoulderR'] if 'shoulderL' in J else J['hipL'] - J['hipR'])[:, [0, 2]]; lr = lr / np.linalg.norm(lr, axis=1, keepdims=True)
    side = (v * lr).sum(1)[s]; w = (J['ankleL'] - J['ankleR'])[:, [0, 2]]; h = J['pelvis'][s, 1] * 100; rev = 0; last = 0
    for x in side:
        if abs(x) > .7: q = np.sign(x); rev += int(last * q < 0); last = q
    W = np.linalg.norm(w, axis=1)[s] * 100; return '%-32s %6.2f-%6.2f s  top %.1f  sideways %.1f  hips middle %.0f lowest %.0f  ankles %.0f-%.0f middle %.0f  crossed %.2f s  side-to-side turns %d' % (d['file'][:32], t0, t1, sp[s].max(), abs(side).max(), np.median(h), h.min(), W.min(), W.max(), np.median(W), ((w * lr).sum(1)[s] < 0).sum() / 120, rev)
if __name__ == '__main__':
    a = sys.argv[1:]
    for i in range(0, len(a), 3): print(win(a[i], float(a[i + 1]), float(a[i + 2])))
