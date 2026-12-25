"""people.py RAW_MARKERS_DIR : the recorded people again, own code (numpy only, no smoothing or raising of the picture rate). Marker numbers are checked by bone lengths. A stride: from one lowest-and-still foot to the next of the same side."""
import numpy as np, glob, sys, collections
M = {'R': dict(hip=6, knee=9, ank=15, heel=18, toe=19), 'L': dict(hip=24, knee=27, ank=33, heel=36, toe=37)}; deg = np.degrees
def one(f, kind):
    m = np.load(f)[:, :84] / 1000.; m = m[np.isfinite(m).all((1, 2)) & (np.abs(m).max((1, 2)) < 50)]; out = []
    if len(m) < 25: return out
    fps = 30 if kind == 'running' and '20250126' in f else 60
    way = m[-1, 0] - m[0, 0]; way[2] = 0; way /= np.linalg.norm(way)
    for s, k in M.items():
        P = {n: m[:, i] for n, i in k.items()}; F = lambda a, b: (P[b] - P[a]) @ way; U = lambda a, b: P[b][:, 2] - P[a][:, 2]
        th, sh = deg(np.arctan2(F('hip', 'knee'), -U('hip', 'knee'))), deg(np.arctan2(F('knee', 'ank'), -U('knee', 'ank'))); kn = th - sh
        ft = deg(np.arctan2(-U('heel', 'toe'), F('heel', 'toe'))); ft = np.where(ft < -100, ft + 360, ft)
        x = P['toe'] @ way; v = np.gradient(x) * fps; still = np.where((P['toe'][:, 2] < np.percentile(P['toe'][:, 2], 5) + .05) & (v < .35 * np.median(np.gradient(m[:, 0] @ way) * fps)))[0]
        if not len(still): continue
        g = np.split(still, np.where(np.diff(still) > 5)[0] + 1); c = [int(round(a.mean())) for a in g]
        for a, b in zip(c, c[1:]):
            T = (b - a) / fps
            if not .3 < T < .9: continue
            q = slice(a, b); out.append(dict(who=f.split('/')[-2], v=float((m[b, 0] - m[a, 0]) @ way / T), rate=2 / T, th=th[q].max(), back=-th[q].min(), kn=kn[q].max(), foot=ft[q].max(), p90=(ft[q] > 90).mean() * 100, p120=(ft[q] > 120).mean() * 100, leg=np.linalg.norm(P['hip'] - P['knee'], axis=1).mean() + np.linalg.norm(P['knee'] - P['ank'], axis=1).mean(), shoe=np.linalg.norm(P['heel'] - P['toe'], axis=1).mean(), lean=float(deg(np.arctan2((m[q, 46] - m[q, 0]) @ way, m[q, 46, 2] - m[q, 0, 2])).mean())))
    return out
def show(t, S): 
    a = lambda k: np.mean([r[k] for r in S]); print(f"{t:34s} {len({r['who'] for r in S})} people {len(S):4d} strides | {a('v'):.2f} m/s {a('rate'):.2f} steps/s | thigh {a('th'):.0f}/{a('back'):.0f} knee {a('kn'):.0f} | foot past down {a('p90'):.0f}%, past 120 {a('p120'):.0f}%, most {a('foot'):.0f} | leg {a('leg'):.2f} m, heel to toe {a('shoe'):.2f}, lean {a('lean'):.0f}")
R = {k: [r for f in sorted(glob.glob(f'{sys.argv[1]}/{k}/*/*.npy')) for r in one(f, k)] for k in ('sprint', 'running', 'sd')}
show('sprint', R['sprint']); show('two slowest (S04, S12)', [r for r in R['sprint'] if r['who'] in ('S04', 'S12')]); show('distance', R['running'])
U = [r for r in R['sd'] if 20 < r['lean'] < 75]
for lo, hi in ((3.5, 4.6), (4.6, 5.6), (5.6, 6.4), (6.4, 7), (7, 9)):
    S = [r for r in U if lo <= r['v'] < hi]
    if S: show(f'speeding up {lo} to {hi}', S)
