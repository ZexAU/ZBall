# V-cuts straight from the measured markers and the FORCE PLATE (which the researcher's file does not mention). Usage: raw_vcut.py
import csv, glob, numpy as np
from scipy.signal import butter, filtfilt
D = '/tmp/d/vcut/x/'
def lp(x, r, fc): b, a = butter(2, fc/(r/2)); return filtfilt(b, a, x, axis=0, padlen=min(len(x)-1, 80))
ang = lambda a, b: np.degrees(np.arctan2(a[0]*b[1]-a[1]*b[0], a@b))
R = []
for m in csv.DictReader(open(D+'metaInfo.csv')):
    if m['Motion'] != 'vcut': continue
    p = f"{D}Participant_{m['Participant_ID']}/vcut/{m['Trial']}_measured_"
    L = open(p+'markers.trc').read().split('\n'); r = float(L[2].split()[0]); N = [n for n in L[3].rstrip().split('\t')[2:] if n.strip()]
    A = np.array([[float(q) if q.strip() else np.nan for q in l.split('\t')[:2+3*len(N)]] for l in L[5:] if l.strip() and l.split('\t')[0].strip().isdigit()])
    X = A[:, 2:].reshape(len(A), -1, 3)*(.001 if 'mm' in L[2] else 1); X = X[:, :, [0, 2, 1]]*[1, -1, 1]   # y was up
    M = {n: X[:, i] for i, n in enumerate(N)}
    w = lp((M['Sacr']+M['LAsi']+M['RAsi'])/3, r, 8); v = np.gradient(w, 1/r, axis=0)[:, :2]; s = np.linalg.norm(v, axis=1)
    G = np.array([[float(q) for q in l.split()] for l in open(p+'GRFs.mot').read().split('endheader')[1].strip().split('\n')[1:]])
    f = G[:, 1:4]; on = np.where((f[:, 1] > 30) & (abs(G[:, 0]-float(m['Time_first_right_IC_in_s'])) < .6))[0]
    t0, t1 = G[on[0], 0], G[on[-1], 0]; i, j = int(t0*r), min(int(t1*r), len(s)-1); n = int(.5*r)
    a = max(0, i-n)+int(np.argmax(s[max(0, i-n):i+1])); b = j+int(np.argmax(s[j:j+n+1])); W = float(m['Bodymass_in_kg'])*9.81
    F = f[on][:, [0, 2]].mean(0)/W; toe = lp((M['RToeM']+M['RToeL'])/2, r, 20)[i:j+1, :2]; q = len(toe)//5; tm = toe[q:len(toe)-q]
    R.append([s[a], s[b], s[a:b+1].min(), abs(ang(v[a], v[b])), abs(ang(v[i], v[j])), np.hypot(*F), np.linalg.norm(f[on][:, [0, 2]], axis=1).max()/W, f[on, 1].max()/W, t1-t0, 100*np.linalg.norm(tm-tm[0], axis=1).max(), 100*w[a:b+1, 2].min()/np.percentile(w[:, 2], 90)])
    print(m['Participant_ID'], m['Trial'], f'{t0:.2f}-{t1:.2f}', 'in %.1f out %.1f slow %.1f turn %.0f step %.0f plate: mean push %.2fg most %.2fg down %.1fg on %.2fs slide %.1fcm waist low %.0f%%' % tuple(R[-1]))
print('middle', np.round(np.median(R, 0), 2)); print('least', np.round(np.min(R, 0), 2)); print('most', np.round(np.max(R, 0), 2))
