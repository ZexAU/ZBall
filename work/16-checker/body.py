"""Checker's own body from raw ACCAD markers. No researcher code, no game code.
Hip joints by the rule from hip width (Bell), knees and ankles are the outer markers themselves, masses from Dempster/Winter."""
import numpy as np, c3d
from scipy.signal import butter, filtfilt
FILES = {'M2': ('/tmp/a/Male2Running-c3d/C16 - run turn around.c3d', 1.10), 'M1': ('/tmp/a/Male1Running-c3d/Run C17 - run turn around.c3d', 1.12)}
def low(x, fs, fc=8.):
    b, a = butter(2, fc / (fs / 2)); return filtfilt(b, a, x, axis=0)
def unit(v): return v / np.linalg.norm(v, axis=-1, keepdims=True)
def fill(x):
    x = x.copy(); t = np.arange(len(x)); ok = ~np.isnan(x[:, 0])
    for k in range(3): x[:, k] = np.interp(t, t[ok], x[ok, k])
    return x
def load(name):
    path, k = FILES[name]; fs, raw = c3d.read(path); m = {a.split(':')[-1]: v for a, v in raw.items()}
    ok = np.mean([~np.isnan(v[:, 0]) for v in m.values()], 0) > .8; i0, i1 = np.where(ok)[0][[0, -1]]
    m = {a: fill(v[i0:i1+1]) * k for a, v in m.items() if (~np.isnan(v[i0:i1+1, 0])).sum() > 30}
    return fs, m, i0
def joints(m):
    J = {}; mf = (m['LFWT'] + m['RFWT']) / 2; mb = (m['LBWT'] + m['RBWT']) / 2
    y = unit(m['LFWT'] - m['RFWT']); x = unit((mf - mb) - ((mf - mb) * y).sum(1, keepdims=True) * y); z = np.cross(x, y)
    w = np.median(np.linalg.norm(m['LFWT'] - m['RFWT'], axis=1))
    for s, sg in (('L', 1), ('R', -1)):
        J[s+'hip'] = mf - .19 * w * x - .30 * w * z + sg * .36 * w * y
        J[s+'kne'], J[s+'ank'], J[s+'hee'], J[s+'toe'] = m[s+'KNE'], m[s+'ANK'], m[s+'HEE'], m[s+'TOE']
        J[s+'mt5'] = m[s+'MT5'] if s+'MT5' in m else m[s+'TOE']
        J[s+'sho'], J[s+'elb'], J[s+'wri'], J[s+'fin'] = m[s+'SHO'], m[s+'ELB'], (m[s+'WRA'] + m[s+'WRB']) / 2, m[s+'FIN']
    J['head'] = (m['LFHD'] + m['RFHD'] + m['LBHD'] + m['RBHD']) / 4
    J['neck'] = (m['C7'] + m['CLAV']) / 2; J['pel'] = (J['Lhip'] + J['Rhip']) / 2; J['x'] = x; J['y'] = y
    return J
def com(J):
    c = .081 * J['head'] + .497 * (.5 * J['neck'] + .5 * J['pel'])
    for s in 'LR':
        c = c + .028 * (J[s+'sho'] * .564 + J[s+'elb'] * .436) + .022 * (J[s+'elb'] * .5 + J[s+'wri'] * .5 + (J[s+'fin'] - J[s+'wri']) * .25)
        c = c + .100 * (J[s+'hip'] * .567 + J[s+'kne'] * .433) + .0465 * (J[s+'kne'] * .567 + J[s+'ank'] * .433) + .0145 * (J[s+'hee'] + J[s+'toe']) / 2
    return c / (.081 + .497 + 2 * (.028 + .022 + .100 + .0465 + .0145))
def down(J, fs, s):
    """foot down: ball of the foot (toe and little-toe markers) low and slow"""
    b = (J[s+'toe'] + J[s+'mt5']) / 2; v = np.linalg.norm(np.gradient(low(b, fs, 12), 1 / fs, axis=0), axis=1); h = b[:, 2] - np.percentile(b[:, 2], 3)
    return (h < .05) & (v < .8), b, v, h
