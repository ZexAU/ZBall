# Tennis files: (1) how fast a body in the air falls, (2) does one row of the authors' table equal one picture, in shape AND in size.
# python3 ten_rate.py DIR clean-list all_data.csv
import sys, csv, re, numpy as np, ezc3d
from multiprocessing import Pool
from scipy.signal import butter, filtfilt
# joints: 1 hips 2,3 back 4 neck 5 head 6-9 left arm 10-13 right arm 14-17 left leg 18-21 right leg (index -1)
def com(P):
    s = lambda a, b, k: P[:, a-1]*(1-k)+P[:, b-1]*k
    hip = (P[:, 13]+P[:, 17])/2; o = .497*(hip*.45+P[:, 3]*.55)+.081*P[:, 4]*1.0
    for a, l in ((7, 14), (11, 18)): o = o+.028*s(a, a+1, .44)+.022*s(a+1, a+2, .6)+.1*s(l, l+1, .433)+.0465*s(l+1, l+2, .433)+.0145*s(l+2, l+3, .5)
    return o/(.497+.081+2*(.028+.022+.1+.0465+.0145))
def one(l):
    f = sys.argv[1]+'/'+l.split()[0].replace('~', ' '); P = ezc3d.c3d(f)['data']['points'][:3].transpose(2, 1, 0); c = com(P)[:, 2]; o = []
    ft = P[:, [15, 16, 19, 20], 2]; clr = (ft-np.percentile(ft, 25, axis=0)).min(1); air = clr > 2.0; i = 0
    while i < len(air):
        if air[i]:
            j = i
            while j < len(air) and air[j]: j += 1
            if j-i >= 16:
                a, b = i+2, j-2; t = np.arange(b-a); q = np.polyfit(t, c[a:b], 2); rs = np.std(np.polyval(q, t)-c[a:b]); o.append((-2*q[0], rs, j-i, clr[i:j].max()))
            i = j
        i += 1
    return o
if __name__ == '__main__':
    L = open(sys.argv[2]).read().strip().split('\n')
    with Pool(3) as p: R = [x for r in p.map(one, L, 16) for x in r]
    R = np.array(R)
    for lo, hi in ((16, 24), (25, 40), (41, 90)):
        q = R[(R[:, 2] >= lo) & (R[:, 2] <= hi) & (R[:, 1] < .15) & (R[:, 0] > 0)]
        if len(q) > 3: a = np.percentile(q[:, 0], [25, 50, 75]); print(f'in the air {lo}-{hi} pictures: {len(q)} flights, fall {a.round(4)} cm a picture squared -> pictures a second if it falls at 9.81:', np.sqrt(981/a).round())
    T = {}
    for i, r in enumerate(csv.reader(open(sys.argv[3]))):
        if i == 0: a = r.index('side_tendency_minus_200'); continue
        try: T[r[0], int(r[1])] = np.array([float(x) for x in r[a:]])
        except ValueError: pass
    G = []
    for l in L[::25]:
        f = l.split()[0]; k = (f.split('/')[0], int(re.search(r'_(\d+)\.c3d', f)[1]))
        if k not in T: continue
        P = ezc3d.c3d(sys.argv[1]+'/'+f.replace('~', ' '))['data']['points'][:3].transpose(2, 1, 0); s = T[k]; n = len(s)
        q = (com(P)-(P[:, 15]+P[:, 19])/2)[:, 0]/100; m = len(q)
        res = {}
        for step in (.6, .7, .75, .8, .85, .9, .95, 1., 1.05, 1.1, 1.2):
            nn = int((n-1)*step)+1
            if nn >= m: continue
            pos = np.arange(n)*step; best = 0; gain = 0
            for st in range(0, m-nn, 2):
                y = np.interp(st+pos, np.arange(m), q); r = np.corrcoef(y, s)[0, 1]
                if abs(r) > abs(best): best, gain = r, np.polyfit(y, s, 1)[0]
            res[step] = (abs(best), gain)
        if res: b = max(res, key=lambda z: res[z][0]); G.append((b, res[b][0], res[b][1], res.get(1., (0, 0))[0]))
    G = np.array(G); g = G[G[:, 1] > .98]; print(len(G), 'trials tried,', len(g), 'fit over .98; best pictures-per-row: ', dict(zip(*np.unique(g[:, 0], return_counts=True))), 'size of theirs over mine', np.percentile(abs(g[:, 2]), [10, 50, 90]).round(2), 'fit at exactly 1:', np.percentile(g[:, 3], [10, 50]).round(4))
