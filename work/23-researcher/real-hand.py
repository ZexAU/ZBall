# real-hand.py JSONDIR [more] : what a real hand does with the ball from the catch to the push. BallPlay-M as ballplay_dump.py (07) gives it: joints with fingers, the ball, 60 a second, his own metres, z up.
# The hand has the ball while the push the ball needs, a + g, is not nothing and it is not at the floor. Contact point: the hand's joints and finger bones as lines, the nearest to the ball's middle.
import json, sys, glob, os, numpy as np
D = sys.argv[1]; G = 9.81; R = .12
CL = ['011_018pickle_lrun_1', '012_018pickle_pick2rrun_2', '013_018pickle_pick2run_3', '013_018pickle_run2_3', '013_018pickle_run_3', '009_006pickle_dribble2shot', '031_015pickle_layup_001_001', '034_015pickle_layup_013_008', '034_023pickle_layup_007_019', '040_018pickle_rturnover_30', '041_018pickle_pick2back_7', '043_018pickle_llegturn_35', '044_006pickle_lleg_2', '045_017pickle_lleg_008']
FN = ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb']
def load(id):
    d = json.load(open(f'{D}/{id}.json')); P = np.array(d['pos'])[:, :, [0, 2, 1]]*[1, 1, -1]; b = np.array(d['ball'])[:, [0, 2, 1]]*[1, 1, -1]; N = {n: i for i, n in enumerate(d['names'])}
    lo = b[:, 1].min(); b = b.copy(); shift = (.12-max(.09, min(.12, lo))) if lo < .2 else 0; b[:, 1] += shift; P = P.copy(); P[:, :, 1] += shift
    return d, P, b, N
def sm(x):   # second-order fit over 5 pictures: place, speed, push
    n = len(x); v = np.zeros_like(x); a = np.zeros_like(x); t = np.arange(-2, 3)/60
    for i in range(n):
        j = np.clip(np.arange(i-2, i+3), 0, n-1); c = np.polyfit(t, x[j], 2); v[i] = c[1]; a[i] = 2*c[0]
    return v, a
def near(p, a, b):
    d = b-a; k = np.clip(((p-a)*d).sum(-1)/np.maximum(1e-9, (d*d).sum(-1)), 0, 1); return a+d*k[..., None]
def touches(id):
    """each touch: (i0, i1, hand, before=i of the floor before or None, after)"""
    d, P, b, N = load(id); c = np.array(d['contact']); n = len(c); v, a = sm(b); out = []
    pal = {h: (P[:, N[h+'_Wrist']]+P[:, N[h+'_Middle1']])/2 for h in 'LR'}
    fl = [i for i in range(2, n-2) if b[i, 1] < .25 and b[i, 1] <= b[i-1, 1] and b[i, 1] < b[i+1, 1]]; fl = [f for k, f in enumerate(fl) if k == 0 or f-fl[k-1] > 8]
    for f0, f1 in zip(fl, fl[1:]):
        push = np.linalg.norm(a+[0, G, 0], axis=1); idx = [i for i in range(f0+3, f1-1) if push[i] > 4 or c[i]]
        idx = [i for i in idx if c[i]] or idx
        i0, i1 = min(idx), max(idx); m = (i0+i1)//2; h = min('LR', key=lambda s: np.linalg.norm(pal[s][m]-b[m])); out.append((i0, i1, h, f0, f1))
    return d, P, b, N, v, a, pal, out
def hand(P, N, h, b):
    segs = [(h+'_Wrist', h+'_'+f+'1') for f in FN]+[(h+'_'+f+str(k), h+'_'+f+str(k+1)) for f in FN for k in (1, 2)]
    Q = np.array([near(b, P[:, N[x]], P[:, N[y]]) for x, y in segs]); g = np.linalg.norm(Q-b, axis=2); return Q, g
def rows():
    """one entry a touch: pictures from the catch (first with the hand within 4 cm of the skin and a push or the file's mark) to the push's end"""
    out = []
    for id in CL:
        d, P, b, N, v, a, pal, T = touches(id)
        for i0, i1, h, f0, f1 in T:
            Q, g = hand(P, N, h, b); L = P[:, N['L_Hip']]-P[:, N['R_Hip']]; L[:, 1] = 0; L /= np.linalg.norm(L, axis=1)[:, None]; fw = np.cross(L, [0, 1, 0]); o = L*(1 if h == 'L' else -1); pv, pa = sm(pal[h]); gm = g.min(0)-R
            while i0 < i1 and gm[i0] > .04: i0 += 1
            while i1 > i0 and gm[i1] > .04: i1 -= 1
            I = np.arange(i0, i1+1); u = []
            for i in I: w = np.exp(-(g[:, i]-g[:, i].min())/.02); c = (Q[:, i]*w[:, None]).sum(0)/w.sum()-b[i]; u.append(c/np.linalg.norm(c))
            u = np.array(u); f = a[I]+[0, G, 0]; r = b[I]-P[I, N['Pelvis']]; k = 'LR'[h == 'L']; bv = sm(P[:, N['Pelvis']])[0]
            out.append(dict(id=id, hand=h, I=I, u=u, f=f, v=v[I], y=b[I, 1], out=(u*o[I]).sum(1), ahead=(u*fw[I]).sum(1), up=u[:, 1], rout=(r*o[I]).sum(1), rahead=(r*fw[I]).sum(1), palv=pv[I], rel=np.linalg.norm((v[I]-bv[I]), axis=1), other=np.linalg.norm(pal[k][I]-b[I], axis=1), speed=float(np.linalg.norm(bv[I][:, [0, 2]], axis=1).mean()), held=len(I)/60, air=(i0-f0)/60, down=(f1-i1)/60, sh=P[I, N[h+'_Shoulder'], 1]))
    return out
if __name__ == '__main__':
    q = lambda x, p=(10, 50, 90): ' / '.join('%.2f' % v for v in np.percentile(x, p)); A = rows()
    print(len(A), 'touches from floor to floor with one hand or two; 10 / 50 / 90% unless said')
    for nm, S in (('all', A), ('over 1.5 m/s', [r for r in A if r['speed'] > 1.5]), ('slower', [r for r in A if r['speed'] <= 1.5])):
        c = lambda k: np.concatenate([r[k] for r in S]); print(f"\n{nm}: {len(S)}"); print('hand on the ball s', q([r['held'] for r in S]), '| floor to catch s', q([r['air'] for r in S]), '| last touch to floor s', q([r['down'] for r in S]))
        print('caught at m', q([r['y'][0] for r in S]), 'rising at', q([r['v'][0, 1] for r in S]), '| highest m', q([r['y'].max() for r in S]), 'under his shoulder by', q([(r['sh']-r['y']).min() for r in S]), '| let go at m', q([r['y'][-1] for r in S]), 'down at', q([-r['v'][-1, 1] for r in S]))
        t = [np.argmax(r['y'])/60 for r in S]; print('from the catch to the highest point s', q(t), '| from there to letting go s', q([r['held']-x for r, x in zip(S, t)]))
        for w, sel in (('while it rises over 0.5 m/s', lambda r: r['v'][:, 1] > .5), ('slower than 0.5 m/s up or down', lambda r: abs(r['v'][:, 1]) <= .5), ('goes down faster', lambda r: r['v'][:, 1] < -.5)):
            z = lambda f: np.concatenate([f(r)[sel(r)] for r in S]); print(f"  {w}: s a touch {q([sel(r).sum()/60 for r in S])} | hand's place on the ball: over its middle (1 top, 0 side, -1 under) {q(z(lambda r: r['up']))}, to his outside {q(z(lambda r: r['out']))}, ahead {q(z(lambda r: r['ahead']))} | push up or down m/s2 {q(z(lambda r: r['f'][:, 1]))}, sideways {q(z(lambda r: np.hypot(r['f'][:, 0], r['f'][:, 2])))}")
        F = c('f'); U = c('u'); m = np.linalg.norm(F, axis=1); an = np.degrees(np.arccos(np.clip(-(F*U).sum(1)/np.maximum(m, 1e-9), -1, 1)))
        print('push against the way the hand faces, all moments: over 90 deg %.0f%%, over 45 deg %.0f%% | only where the push is over 4 m/s2 (%.0f%% of the time): over 90 deg %.0f%%, over 45 deg %.0f%%' % (100*(an > 90).mean(), 100*(an > 45).mean(), 100*(m > 4).mean(), 100*(an[m > 4] > 90).mean(), 100*(an[m > 4] > 45).mean()), '| push that would be a pull, over 4 m/s2, of all time %.0f%%' % (100*((an > 90) & (m > 4)).mean()))
        up = c('up'); vy = c('v')[:, 1]; print('hand under the middle (place under -0.3): %.0f%% of the time; under -0.7: %.0f%%; under -0.3 while the ball does not rise: %.0f%%' % (100*(up < -.3).mean(), 100*(up < -.7).mean(), 100*((up < -.3) & (vy < .3)).mean()))
        rate = np.concatenate([np.degrees(np.arccos(np.clip((r['u'][3:]*r['u'][:-3]).sum(1), -1, 1)))*20 for r in S if len(r['u']) > 3]); print('hand goes round the ball deg/s', q(rate)); print('ball from his hips: out', q(c('rout')), 'ahead', q(c('rahead')), '| the free hand to the ball m, nearest', q([r['other'].min() for r in S]))
        rest = []
        for r in S:
            k = m2 = 0
            for x in r['rel'] < .6: k = k+1 if x else 0; m2 = max(m2, k)
            rest.append(m2/60)
        print('longest still in the hand against his body (under 0.6 m/s) s', q(rest), 'most %.2f' % max(rest)); print('turned from down to up again inside one touch (over 0.4 m/s each way):', sum(any(r['v'][i, 1] < -.4 and (r['v'][i:, 1] > .4).any() for i in range(len(r['I']))) for r in S), 'of', len(S))
