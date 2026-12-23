#!/usr/bin/env python3
"""tenths.py MANDIR : what the body does at each tenth of a half turn (question 1). Reads the clips that work/13-researcher/man.js put on the 1.90 m man.
0 % = the swinging leg's ankle passes the hips on its way out in front (the leg starts to go out), or, where he brakes so hard that it never was behind them, its moment nearest to them; 100 % = the push foot leaves the floor.
Speeds in the recorded person's own size; places in cm on the 1.90 m man, along the way he came in (+ = still ahead). Body's middle and its smoothing: as in 13's measure.py."""
import sys, json, numpy as np
sys.dont_write_bytecode = True; sys.path.insert(0, __file__.rsplit('/', 1)[0] + '/../13-researcher'); import measure as M
CL = [('Female1 C17', 'f1_C17_run_turn_around'), ('Male1 C17', 'm1_Run_C17_run_turn_around'), ('Male2 C16', 'm2_C16_run_turn_around'), ('Football 8', 'fb_trial8'), ('Football 9', 'fb_trial9'), ('135 M1 C16', 'm1_Run_C16_run_turn_right_135'), ('135 M1 C13', 'm1_Run_C13_run_turn_left_135'), ('135 M2 C13', 'm2_C13_run_turn_left_135')]
def look(f):
    d = M.load(f); o, sp, v, c = M.analyse(d); J = d['J']; k = d['size']
    r = max([r for r in o if not r['open'] and not r['cut']] or o, key=lambda r: r['dv']); S = r['s']; O = 'R' if S == 'L' else 'L'; a, b = round(r['t0'] * 120), round(r['t1'] * 120)
    ia = max(0, a - 60) + int(np.argmax(sp[max(0, a - 60):a + 1])); w = v[ia] / sp[ia]; com = M.com(J)[:, [0, 2]]
    rel = ((J['ankle' + S] - J['pelvis'])[:, [0, 2]] @ w); s = a
    while s > 0 and rel[s] > 0 and not (rel[max(0, s - 6):s].min() > rel[s] and a - s > 12): s -= 1
    yaw = np.unwrap(np.arctan2(-(J['hipL'] - J['hipR'])[:, 2], (J['hipL'] - J['hipR'])[:, 0])); chest = np.unwrap(np.arctan2(-(J['shL'] - J['shR'])[:, 2], (J['shL'] - J['shR'])[:, 0])); along = v @ w
    return dict(d=d, J=J, S=S, O=O, a=a, b=b, s=s, w=w, v=v, sp=sp, along=along, com=com, yaw=yaw, chest=chest, r=r, k=k, down=lambda S, i: any(z['s'] == S and z['i0'] <= i < z['i1'] for z in d['steps']))
if __name__ == '__main__':
    D = sys.argv[1]; rows = []
    for n, f in CL:
        try: q = look('%s/%s.json' % (D, f))
        except FileNotFoundError as e: print('missing', e); continue
        s, a, b, J, S, O = [q[k] for k in ('s', 'a', 'b', 'J', 'S', 'O')]; L = b - s; al = q['along']; pct = lambda i: 100 * (i - s) / L
        rev = a + int(np.argmax(al[a:b] < 0)) if (al[a:b] < 0).any() else -1; low = s + int(np.argmin(J['pelvis'][s:b, 1])); T = np.abs(q['yaw'][s:b + 1] - q['yaw'][s]); tot = abs(q['yaw'][b] - q['yaw'][s])
        ol = [z for z in q['d']['steps'] if z['s'] == O and z['i1'] > a and z['i0'] < b]
        print('\n## %s  plant foot %s  0%%=%.2f s  lands %.2f (%.0f%%)  stops %.2f (%.0f%%)  lowest %.0f%%  100%%=%.2f  whole %.2f s  15-70%% = %.2f s   other foot down %s' % (n, S, s / 120, a / 120, pct(a), rev / 120, pct(rev), pct(low), b / 120, L / 120, .55 * L / 120, ' '.join('%.0f-%.0f%%' % (pct(z['i0']), pct(z['i1'])) for z in ol)))
        print(' %   sec   feet  speed along  hips turned  chest turned  middle ahead of foot  aside  hips high  knee')
        for p in range(0, 101, 10):
            i = min(len(al) - 1, round(s + L * p / 100)); w = q['w']; lat = np.array([w[1], -w[0]]); m = q['com'][i] - J['toe' + S][i][[0, 2]]; h, kn, an = J['hip' + S][i], J['knee' + S][i], J['ankle' + S][i]; kb = np.degrees(np.arccos(np.clip((kn - h) @ (an - kn) / np.linalg.norm(kn - h) / np.linalg.norm(an - kn), -1, 1)))
            print('%3d  %.2f   %s%s   %5.1f %7.1f %10.0f %12.0f %14.0f %14.0f %10.0f %7.0f' % (p, (i - s) / 120, S if q['down'](S, i) else '-', O if q['down'](O, i) else '-', q['sp'][i], al[i], abs(np.degrees(q['yaw'][i] - q['yaw'][s])), abs(np.degrees(q['chest'][i] - q['chest'][s])), m @ w * 100, m @ lat * 100, J['pelvis'][i, 1] * 100, kb))
