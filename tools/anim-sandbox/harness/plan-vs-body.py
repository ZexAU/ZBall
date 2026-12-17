"""Plan against the drawn body, frame by frame (task M17). Measure only.
usage (repo root, three in ./node_modules, Playwright, numpy and scipy installed):
  python3 tools/anim-sandbox/harness/plan-vs-body.py tools/anim-sandbox/index.html [--part 1|2|3|4|filtercheck] [--out FILE]
Runs on fresh pages, falls on, "Planted cuts" on (the page's default since M16), agility at the default.
Cases: the 21-case sweep of cut-check.py (45, 60, 90, 120, 135, 150, 180 deg at 3, 4.5 and 6 m/s) and CJ's two recordings.
Per frame (120 Hz) the page gives: the movement root C.pos (the planned centre of mass, horizontal), the height the pelvis placement
aims the centre of mass at (C.ppos.y + C.comOff.y), the drawn joints (PH.J) and from them the drawn centre of mass (de Leva 1996,
Table 4, males, as balance.py), the feet (state, lift reason, ankle), each leg's hip-to-ankle distance against its length (the IK
softens past 0.97), knee bends, and the cut (phase, angle, planned or not).
Filter: Butterworth, 2nd order, run forward and backward (scipy.signal.butter(2, fc/(fs/2)) + filtfilt: a 4th-order zero-lag
filter), fc = 20 Hz and 50 Hz, fs = 120 Hz, on each coordinate of the drawn centre of mass; acceleration by central differences.
Implied ground force per body weight: vertical 1 + a_y / g, horizontal |a_h| / g. Grip use = horizontal / vertical (no grace time).
Force-line angle: between the implied force and the line from the stance foot's ankle (the planted foot; the last to land when both)
to the centre of mass.
"""
import sys, json, os, math, threading, http.server, functools
import numpy as np
from scipy.signal import butter, filtfilt
from playwright.sync_api import sync_playwright

args = sys.argv[1:]
PART = None
if '--part' in args: i = args.index('--part'); PART = args[i+1]; del args[i:i+2]
OUT = None
OFF22 = []
if '--off' in args: i = args.index('--off'); OFF22 = args[i+1].split(','); del args[i:i+2]
ON22 = []
if '--on' in args: i = args.index('--on'); ON22 = args[i+1].split(','); del args[i:i+2]
if '--out' in args: i = args.index('--out'); OUT = args[i+1]; del args[i:i+2]
html = os.path.abspath(args[0]); root = os.path.dirname(html); name = os.path.basename(html)
NM = './node_modules/three'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=root))
threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_address[1]}/{name}'
def route(r):
    u = r.request.url
    if 'cdn.jsdelivr.net/npm/three@0.160.0/' in u:
        return r.fulfill(path=os.path.join(NM, u.split('three@0.160.0/')[1]), content_type='application/javascript')
    if '127.0.0.1' in u: return r.continue_()
    return r.abort()

G = 9.81; FS = 120; TOP = 8.5; MU = 1.0
CATCH = ('overstretch', 'past-lift-point', 'missed-step')
def sc(rows): return {'format': 'zball-stick', 'version': 1, 'dt': 1/120, 'cols': ['x', 'y', 'r2', 'cam'], 'rows': rows}
def sweep_script(deg, v, before=3.0, after=3.0):
    m = 0.15 + 0.85 * v / TOP; a = math.radians(deg)
    return sc([[0.0, round(m, 6), 1, 0.0]] * round(before*120) + [[round(m*math.sin(a), 6), round(m*math.cos(a), 6), 1, 0.0]] * round(after*120))

JS = r"""
const DL={head:.0694,upT:[.1596,.2999],midT:[.1633,.4502],lowT:[.1117,.6115],ua:[.0271,.5772],fa:[.0162,.4574],hand:[.0061,.79],
  thigh:[.1416,.4095],shank:[.0433,.4459],foot:[.0137,.4415]};
const at=(a,b,f)=>[a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,a.z+(b.z-a.z)*f];
function comDL(J){let c=[0,0,0];const add=(p,m)=>{c[0]+=p[0]*m;c[1]+=p[1]*m;c[2]+=p[2]*m};
  add([J.head.x,J.head.y,J.head.z],DL.head);
  add(at(J.nb,J.mid,DL.upT[1]),DL.upT[0]);add(at(J.mid,J.sb,DL.midT[1]),DL.midT[0]);add(at(J.sb,J.P0,DL.lowT[1]),DL.lowT[0]);
  for(const s of[1,-1]){add(at(J.sh[s],J.el[s],DL.ua[1]),DL.ua[0]);add(at(J.el[s],J.wr[s],DL.fa[1]),DL.fa[0]);add(at(J.wr[s],J.hd[s],DL.hand[1]),DL.hand[0]);
    add(at(J.hip[s],J.knee[s],DL.thigh[1]),DL.thigh[0]);add(at(J.knee[s],J.ank[s],DL.shank[1]),DL.shank[0]);add(at(J.heel[s],J.tip[s],DL.foot[1]),DL.foot[0])}
  return c}
// M19: each segment's own centre, in a fixed order (SEGS in the Python), so the drawn centre can be split by part
function segsDL(J){const o=[[J.head.x,J.head.y,J.head.z],at(J.nb,J.mid,DL.upT[1]),at(J.mid,J.sb,DL.midT[1]),at(J.sb,J.P0,DL.lowT[1])];
  for(const s of[1,-1])o.push(at(J.sh[s],J.el[s],DL.ua[1]),at(J.el[s],J.wr[s],DL.fa[1]),at(J.wr[s],J.hd[s],DL.hand[1]),
    at(J.hip[s],J.knee[s],DL.thigh[1]),at(J.knee[s],J.ank[s],DL.shank[1]),at(J.heel[s],J.tip[s],DL.foot[1]));
  return o}
([sc,opt])=>{SB.setPause(true);Object.assign(SB.P,opt.P||{});
  sc=JSON.parse(JSON.stringify(sc));sc.settings=Object.assign(sc.settings||{},{fall:true});if(sc.settings.P)Object.assign(sc.settings.P,opt.P||{});if(opt.LY)sc.settings.LY=Object.assign(sc.settings.LY||{},opt.LY);
  if(!SB.startPlay(sc))return null;const out=[];let seen=SB.PH.log[0],cid=0;const D=SB.D(),L=D.thigh+D.shin;
  while(SB.STICK.play){const pl=SB.STICK.play;if(pl.i>=pl.sc.rows.length){SB.step(1/120);break}const k=pl.i,row=pl.sc.rows[k];
    const pre=SB.feet.map(f=>f.state),cut0=SB.C.cut;SB.step(1/120);const C=SB.C,J=SB.PH.J;
    const log=[];for(const e of SB.PH.log){if(e===seen)break;log.push([e.type,!!e.fatal])}if(SB.PH.log.length)seen=SB.PH.log[0];
    if(C.cut&&C.cut.__m17==null)C.cut.__m17=++cid;   // the tool's own tag on each new cut object (nothing in the page reads it)
    const kn=s=>{const a=J.hip[s].clone().sub(J.knee[s]),b=J.ank[s].clone().sub(J.knee[s]);return Math.PI-a.angleTo(b)};
    out.push({k,row,dl:comDL(J),seg:segsDL(J),cofs:[C.comOff.x,C.comOff.y,C.comOff.z],py:C.pyParts?{...C.pyParts}:null,air:!!C.air,pp:[C.ppos.x,C.ppos.y,C.ppos.z],gph:C.phase,
      hip:[1,-1].map(s=>[J.hip[s].x,J.hip[s].y,J.hip[s].z]),dank:[1,-1].map(s=>[J.ank[s].x,J.ank[s].y,J.ank[s].z]),Lg:L,aH:D.ankle,pos:[C.pos.x,C.pos.z],vel:[C.vel.x,C.vel.z],aim:C.ppos.y+C.comOff.y,
      feet:SB.feet.map((f,i)=>({s:f.s,st:f.state,land:pre[i]!=='plant'&&f.state==='plant',lift:pre[i]==='plant'&&f.state==='swing'?(f.why||'?'):null,
        ank:[f.ankle.x,f.ankle.y,f.ankle.z],pl:[f.plant.x,f.plant.z],ball:[f.plant.x+Math.sin(f.yaw)*D.ball,f.plant.z+Math.cos(f.yaw)*D.ball],reach:J.hip[f.s].distanceTo(f.ankle)/L,knee:kn(f.s)})),
      cut:C.cut?{id:C.cut.__m17,deg:C.cut.deg,ph:C.cut.phase,pc:!!C.cut.pc,script:!!C.cut.script}:null,flickT:C.fl?C.fl.t:null,log})}
  return out}"""

SEGS = ['head', 'upper trunk', 'middle trunk', 'lower trunk (pelvis)'] + [f'{p} {"L" if s == 1 else "R"}' for s in (1, -1) for p in ('upper arm', 'forearm', 'hand', 'thigh', 'shank', 'foot')]
MASS = [.0694, .1596, .1633, .1117] + [.0271, .0162, .0061, .1416, .0433, .0137] * 2
GROUP = {'head': 'trunk', 'upper trunk': 'trunk', 'middle trunk': 'trunk', 'lower trunk (pelvis)': 'pelvis'}
for nm in SEGS[4:]:
    part, side = nm.rsplit(' ', 1)
    GROUP[nm] = 'arms' if part in ('upper arm', 'forearm', 'hand') else f'{part} {side}'
def bw(fc): return butter(2, fc/(FS/2))
def filt(x, fc):
    b, a = bw(fc); return filtfilt(b, a, x, axis=0)
def accel(p):   # central differences, m/s2
    a = np.zeros_like(p); a[1:-1] = (p[2:] - 2*p[1:-1] + p[:-2]) * FS * FS; return a

def forces(dl, fc=None):
    p = np.array(dl); q = p if fc is None else filt(p, fc); a = accel(q)
    vert = 1 + a[:, 1]/G; hor = np.hypot(a[:, 0], a[:, 2])/G
    return a, vert, hor

def events(out):
    ev = {}
    for i, o in enumerate(out):
        e = []
        for f in o['feet']:
            if f['land']: e.append('touchdown')
            if f['lift']: e.append('catch:' + f['lift'] if f['lift'] in CATCH else 'lift')
            if f['reach'] > .97 and f['st'] == 'plant': e.append('reach-limit')
        if e: ev[i] = sorted(set(e))
    return ev

def phase_of(o):
    if not o['cut']: return 'run'
    return 'cut:' + o['cut']['ph']

def stance(o, last_land):
    pl = [j for j, f in enumerate(o['feet']) if f['st'] == 'plant']
    if not pl: return None
    return max(pl, key=lambda j: last_land.get(j, -1))

def window(out, whole=False):
    """The frames judged: for a sweep case the cut from 0.5 s before it starts to 0.5 s after it ends; for a recording all of it
    after the first 0.5 s (the page settles from its reset pose in those). The filters run over the whole series first."""
    n = len(out)
    if whole: return range(60, n-2)
    ci = [i for i, o in enumerate(out) if o['cut']]
    if not ci: return range(60, n-2)
    return range(max(2, ci[0]-60), min(n-2, ci[-1]+60))

def part1(out, whole=False):
    n = len(out); dl = [o['dl'] for o in out]; W = window(out, whole)
    res = {'frames': n, 'window_s': [round(W.start/FS, 3), round(W.stop/FS, 3)]}
    # drift: drawn (de Leva) minus planned, by phase
    drift = {}
    for o in (out[i] for i in W):
        ph = phase_of(o); d = drift.setdefault(ph, {'h': [], 'v': []})
        d['h'].append(math.hypot(o['dl'][0]-o['pos'][0], o['dl'][2]-o['pos'][1])); d['v'].append(o['dl'][1]-o['aim'])
    res['drift_cm'] = {ph: {'frames': len(d['h']), 'horizontal_median': round(100*float(np.median(d['h'])), 2), 'horizontal_max': round(100*max(d['h']), 2),
                            'vertical_median': round(100*float(np.median(d['v'])), 2), 'vertical_maxabs': round(100*max(abs(x) for x in d['v']), 2)} for ph, d in sorted(drift.items())}
    ev = events(out)
    last_land = {}; st_idx = []
    for i, o in enumerate(out):
        for j, f in enumerate(o['feet']):
            if f['land']: last_land[j] = i
        st_idx.append(stance(o, last_land))
    for tag, fc in (('raw', None), ('20Hz', 20), ('50Hz', 50)):
        a, vert, hor = forces(dl, fc)
        sl = slice(W.start, W.stop)
        loaded = [i for i in W if st_idx[i] is not None]
        grip = [hor[i]/vert[i] if vert[i] > .05 else math.inf for i in loaded]
        ang = []
        for i in loaded:
            f = out[i]['feet'][st_idx[i]]; c = np.array(out[i]['dl']); an = np.array(f['ank'])
            line = c - an; F = np.array([a[i, 0], a[i, 1] + G, a[i, 2]])
            if np.linalg.norm(line) > 1e-6 and np.linalg.norm(F) > 1e-6:
                ang.append(math.degrees(math.acos(max(-1, min(1, float(line @ F)/np.linalg.norm(line)/np.linalg.norm(F))))))
        r = {'peak_vertical_bw': round(float(vert[sl].max()), 3), 'peak_horizontal_bw': round(float(hor[sl].max()), 3),
             'grip_peak': round(max(g for g in grip if g != math.inf), 3) if grip else None,
             'grip_over_1_share': round(sum(1 for g in grip if g > MU)/len(grip), 4) if grip else None,
             'unloaded_frames_on_a_foot': sum(1 for g in grip if g == math.inf),
             'force_line_angle_deg_median_p90': [round(float(np.median(ang)), 2), round(float(np.percentile(ang, 90)), 2)] if ang else None}
        if fc == 20:
            sp = []
            for i in W:
                if hor[i] > 1.9 or vert[i] > 1.9:
                    near = sorted({e for d in range(-2, 3) for e in ev.get(i+d, [])})
                    sp.append({'t': round(i/FS, 3), 'h': round(float(hor[i]), 2), 'v': round(float(vert[i]), 2), 'phase': phase_of(out[i]), 'events': near or 'none'})
            # merge runs of neighbouring frames into one spike
            merged = []
            for s_ in sp:
                if merged and s_['t'] - merged[-1]['t_end'] <= 1.5/FS:
                    m = merged[-1]; m['t_end'] = s_['t']; m['h'] = max(m['h'], s_['h']); m['v'] = max(m['v'], s_['v'])
                    if s_['events'] != 'none': m['events'] = sorted(set((m['events'] if m['events'] != 'none' else []) + s_['events']))
                else: merged.append(dict(s_, t_end=s_['t']))
            r['spikes_over_1.9'] = merged
            r['spikes_with_no_event'] = sum(1 for m in merged if m['events'] == 'none')
        res[tag] = r
    return res

def part19(out, name):
    """Every spike over 1.9 body weights at 20 Hz in the window part1 uses: which part moved the centre, what set it, the events."""
    n = len(out); W = window(out, name.startswith('rec:'))
    seg = np.array([o['seg'] for o in out])            # n x 16 x 3
    dl = np.array([o['dl'] for o in out])
    segf = filt(seg.reshape(n, -1), 20).reshape(seg.shape); aseg = accel(segf.reshape(n, -1)).reshape(seg.shape)
    dlf = filt(dl, 20); adl = accel(dlf)
    m = np.array(MASS); asum = (aseg * m[None, :, None]).sum(axis=1)
    cof = filt(np.array([o['cofs'] for o in out]), 20); acof = accel(cof)
    pos = filt(np.array([[o['pos'][0], 0, o['pos'][1]] for o in out]), 20); apos = accel(pos)
    pp = filt(np.array([o['pp'] for o in out]), 20); app = accel(pp)
    ev = events(out)
    # the pelvis height's terms (read hook C.pyParts): planned height, its spring's lag, the running bounce, the hold-the-centre
    # term, the leg-reach cap; plus the pose's centre relative to the pelvis. Their sum is the drawn centre's height.
    PYT = ['base', 'spring', 'bob', 'comp', 'cap']
    pyv = np.array([[(o['py'] or {}).get(k, 0) or 0 for k in PYT] for o in out])
    rel = np.array([o['dl'][1] - o['pp'][1] for o in out])
    yt = np.column_stack([pyv, rel]); aty = accel(filt(yt, 20))
    scr = [(o['py'] or {}).get('set') == 'turn script' for o in out]
    setby = [('air' if o['air'] else None) or ((o['py'] or {}).get('set') if (o['py'] or {}).get('set') != 'turn script' else None) for o in out]
    spikes = []
    for i in W:
        ah = math.hypot(adl[i, 0], adl[i, 2]) / G; av = 1 + adl[i, 1] / G
        if ah <= 1.9 and av <= 1.9: continue
        axis = 'horizontal' if ah > 1.9 else 'vertical'
        u = np.array([adl[i, 0], 0, adl[i, 2]]) / (ah*G) if axis == 'horizontal' else np.array([0, 1.0, 0])
        tot = float(adl[i] @ u); contrib = {}
        for k, nm in enumerate(SEGS): contrib[GROUP[nm]] = contrib.get(GROUP[nm], 0) + float(m[k] * aseg[i, k] @ u)
        dom = max(contrib, key=lambda g: contrib[g])
        err = float(np.linalg.norm(asum[i] - adl[i]) / max(1e-9, np.linalg.norm(adl[i])))
        near = sorted({e for d in range(-2, 3) for e in ev.get(i+d, [])})
        o = out[i]
        mt = sum(m[k] for k, nm in enumerate(SEGS) if GROUP[nm] == dom); carried = float(mt * app[i] @ u); own = contrib[dom] - carried
        if dom in ('pelvis', 'trunk') and abs(own) > abs(carried):
            mech = 'trunk pose on the pelvis (lean, twist and spine springs)' if dom == 'trunk' else 'pelvis segment pose (pelvis roll and tilt)'
        elif dom in ('pelvis', 'trunk'):
            if axis == 'vertical': mech = 'pelvis height (pY: plan and pelvis spring)'
            else:
                c_cof = float(-acof[i] @ u); c_pos = float(apos[i] @ u)
                mech = 'pelvis placement (comOff: the drawn centre put back on the plan)' if abs(c_cof) > abs(c_pos) else 'planned path (C.pos)'
        elif dom == 'arms': mech = 'arm springs'
        else:
            side = 1 if dom.endswith('L') else -1; j = 0 if side == 1 else 1; f = o['feet'][j]
            evf = [e for d in range(-2, 3) for fe in [out[min(n-1, max(0, i+d))]['feet'][j]] for e in (['touchdown'] if fe['land'] else []) + (['lift'] if fe['lift'] else [])]
            reach = any(out[min(n-1, max(0, i+d))]['feet'][j]['reach'] > .97 and out[min(n-1, max(0, i+d))]['feet'][j]['st'] == 'plant' for d in range(-2, 3))
            if evf: mech = 'foot ' + ('plant' if 'touchdown' in evf else 'lift') + ' (this leg)'
            elif reach: mech = 'IK at the reach limit (drawn ankle pulled off the plant)'
            elif f['st'] == 'swing': mech = 'swing path (foot planner)'
            else: mech = 'IK following the hips (foot planted)'
        nplant = sum(1 for f in o['feet'] if f['st'] == 'plant')
        ysplit = None
        if axis == 'vertical':
            names = ['planned height (base)', 'pelvis spring lag', 'running bounce', 'hold-the-centre term', 'leg-reach cap', 'pose relative to pelvis']
            cs = {nm: float(aty[i, q]) for q, nm in enumerate(names)}
            ok = all(setby[q] is None for q in range(max(0, i-3), min(n, i+4)))
            ysplit = {'terms_g': {k: round(v/G, 3) for k, v in cs.items()}, 'sum_rel_err': float(abs(sum(cs.values()) - adl[i, 1]) / max(1e-9, abs(adl[i, 1]))) if ok else None,
                      'largest': max(cs, key=lambda k: abs(cs[k])) if ok else 'set by ' + next(x for x in setby[max(0, i-3):i+4] if x),
                      'pair_comp_pose_g': round((cs['hold-the-centre term'] + cs['pose relative to pelvis'])/G, 3)}
            if dom in ('pelvis', 'trunk') and mech.startswith('pelvis height'):
                lg = ysplit['largest']
                if lg in ('hold-the-centre term', 'pose relative to pelvis'): lg = 'pose and hold-the-centre term (one step apart)'
                if lg == 'planned height (base)' and scr[i]: lg = 'planned height (base: the turn script\'s crouch)'
                if scr[i]: ysplit['turn_script'] = True
                mech = 'pelvis height: ' + lg
        spikes.append({'carried_by_pelvis': round(carried/tot, 3) if tot and dom in ('pelvis', 'trunk') else None, 't': round(i/FS, 3), 'axis': axis, 'bw': round(ah if axis == 'horizontal' else av, 2), 'phase': phase_of(o),
                       'gait_phase': round(o['gph'] % 1, 3), 'contact': {0: 'flight', 1: 'single', 2: 'double'}[nplant],
                       'part': dom, 'part_share': round(contrib[dom]/tot, 3) if tot else None, 'mechanism': mech, 'events': near or ['none'],
                       'sum_check_rel_err': err, 'i': i, 'height_split': ysplit})
    # merge neighbouring frames into one spike (as M17): the frame with the largest push speaks for the run
    merged = []
    for sp in spikes:
        if merged and sp['i'] - merged[-1][-1]['i'] <= 1: merged[-1].append(sp)
        else: merged.append([sp])
    res = []
    for grp in merged:
        top = max(grp, key=lambda x: x['bw']); top = dict(top); top['frames'] = len(grp); top['t_end'] = grp[-1]['t']
        top['events'] = sorted({e for x in grp for e in x['events'] if e != 'none'}) or ['none']
        top['sum_check_max_rel_err'] = max(x['sum_check_rel_err'] for x in grp); del top['sum_check_rel_err']
        if any(e == 'reach-limit' for e in top['events']): top['reach'] = reach_detail(out, [x['i'] for x in grp])
        del top['i']; res.append(top)
    return res

def reach_detail(out, idx):
    """At a reach-limit spike: each planted leg past 0.97 of its length within 2 frames: needed against real length, the knee,
    how far the drawn ankle sits off the plant, and which term grew the needed length over the last 0.05 s."""
    n = len(out); res = []
    for j in range(2):
        cand = sorted({min(n-1, max(0, i+d)) for i in idx for d in range(-2, 3)})
        k = max(cand, key=lambda q: out[q]['feet'][j]['reach'] if out[q]['feet'][j]['st'] == 'plant' else -1)
        f = out[k]['feet'][j]
        if f['st'] != 'plant' or f['reach'] <= .97: continue
        hip = np.array(out[k]['hip'][j]); ank = np.array(f['ank']); need = float(np.linalg.norm(hip - ank)); real = need / f['reach']
        off = float(np.linalg.norm(np.array(out[k]['dank'][j]) - ank))
        k0 = max(0, k - 6); hip0 = np.array(out[k0]['hip'][j]); ank0 = np.array(out[k0]['feet'][j]['ank'])
        d1 = hip - ank; d0 = hip0 - ank0
        landed = next((q for q in range(k0, k+1) if out[q]['feet'][j]['land']), None)
        dv = (abs(d1[1]) - abs(d0[1])) * abs(d1[1]) / need; dh = (math.hypot(d1[0], d1[2]) - math.hypot(d0[0], d0[2])) * math.hypot(d1[0], d1[2]) / need
        if landed is not None: why = 'the foot\'s plant spot (landed ' + str(round((k - landed)/FS*1000)) + ' ms before)'
        elif dv > dh: why = 'pelvis height (hips rose or the foot sank away)'
        else:
            dpos = math.hypot(out[k]['pos'][0]-out[k0]['pos'][0], out[k]['pos'][1]-out[k0]['pos'][1])
            dcof = math.hypot(out[k]['cofs'][0]-out[k0]['cofs'][0], out[k]['cofs'][2]-out[k0]['cofs'][2])
            why = 'pelvis offset (comOff moved the hips)' if dcof > dpos else 'body travel (C.pos) past the planted foot, which is not lifted yet'
        lq = next((q for q in range(k, n) if out[q]['feet'][j]['lift']), None)
        res.append({'lifts_after_ms': round((lq - k)/FS*1000) if lq is not None else None, 'lift_why': out[lq]['feet'][j]['lift'] if lq is not None else None,
                    'leg': 'L' if j == 0 else 'R', 'needed_m': round(need, 3), 'real_m': round(real, 3), 'ratio': round(f['reach'], 3),
                    'knee_rad': round(f['knee'], 3), 'saturates': 'knee straight, leg too short: the drawn ankle leaves the plant' if f['reach'] >= 1 else 'knee in the IK softening zone (0.97 to 1.0 of the leg)',
                    'drawn_ankle_off_plant_cm': round(100*off, 2), 'asked_by': why, 'needed_growth_vertical_m': round(dv, 4), 'needed_growth_horizontal_m': round(dh, 4)})
    return res

DUMP = {}
def part22(out, name, straight=False):
    """M22: planted legs asked past their length, drawn ankles leaving their spot, planted feet moving on the floor, lifts by reason,
    falls and slips from the page's log, and (straight runs) cadence and step length from 2 s to the end."""
    n = len(out); W = range(60, n); anchor = {}; hipout = 0; hipex = 0.0; hover = 0
    over = 0; worst = 0.0; off = 0.0; slide = 0.0; lifts = {}; logc = {}; frames_over = []
    for i in W:
        o = out[i]
        for j, f in enumerate(o['feet']):
            if f['lift']: lifts[f['lift']] = lifts.get(f['lift'], 0) + 1
            if f['st'] != 'plant': continue
            worst = max(worst, f['reach'])
            if f['reach'] > 1: over += 1; frames_over.append(round(i/FS, 3))
            off = max(off, float(np.linalg.norm(np.array(o['dank'][j]) - np.array(f['ank']))))
            if f['land'] or j not in anchor: anchor[j] = (f['pl'], f['ball'])
            h0, b0 = anchor[j]   # the floor contact that stays put: heel spot or ball of the foot (a pivot on the ball moves the heel)
            slide = max(slide, min(math.hypot(f['pl'][0]-h0[0], f['pl'][1]-h0[1]), math.hypot(f['ball'][0]-b0[0], f['ball'][1]-b0[1])))
        for j, f in enumerate(o['feet']):
            if f['st'] != 'plant': anchor.pop(j, None)
        for e in o['log']: logc[e[0]] = logc.get(e[0], 0) + 1
        ex = min(o['hip'][q][1] for q in range(2)) - o['aH'] - o['Lg']   # the lower hip's height over a flat-footed ankle, past the leg
        if ex > 0 and not o['air']: hipout += 1; hipex = max(hipex, ex)
        if not o['air'] and all(f['st'] == 'swing' for f in o['feet']): hover += 1
    if os.environ.get('M22_DUMP'):
        last = [None, None]; rows = []
        for i, o in enumerate(out):
            for j, f in enumerate(o['feet']):
                if f['land']: last[j] = i
                if i >= 60 and f['st'] == 'plant' and f['reach'] > 1:
                    hip = o['hip'][j]; v = o['vel']; sp = max(1e-6, math.hypot(*v)); fwd = ((f['ank'][0]-hip[0])*v[0]+(f['ank'][2]-hip[2])*v[1])/sp
                    rows.append((phase_of(o), 'front' if fwd > 0.15 else 'behind' if fwd < -0.15 else 'under', 'TD<=17ms' if last[j] is not None and i-last[j] <= 2 else 'later'))
        from collections import Counter
        DUMP.setdefault('rows', []).extend(rows)
    r = {'planted_frames_over_length': over, 'worst_ratio': round(worst, 4), 'drawn_ankle_off_plant_max_cm': round(100*off, 2),
         'planted_foot_floor_move_max_cm': round(100*slide, 3), 'lifts': dict(sorted(lifts.items())), 'log': dict(sorted(logc.items())),
         'first_over_s': frames_over[:5], 'hip_out_of_reach_frames': hipout, 'hip_out_of_reach_max_cm': round(100*hipex, 2), 'both_feet_up_frames': hover}
    if straight:
        a = 240; td = [i for i in range(a, n) if any(f['land'] for f in out[i]['feet'])]
        if len(td) > 2:
            T = (td[-1] - td[0]) / FS; steps = len(td) - 1
            dist = math.hypot(out[td[-1]]['pos'][0]-out[td[0]]['pos'][0], out[td[-1]]['pos'][1]-out[td[0]]['pos'][1])
            sp = dist / T; L = 1.0
            ct = []; t0 = {}
            for i in range(a, n):
                for j, f in enumerate(out[i]['feet']):
                    if f['land']: t0[j] = i
                    if f['lift'] and j in t0: ct.append((i - t0.pop(j)) / FS)
            r.update({'speed': round(sp, 3), 'cadence': round(steps/T, 4), 'step_length': round(dist/steps, 4), 'contact_s_mean': round(float(np.mean(ct)), 4) if ct else None})
    return r

def contacts(out):
    """Each foot's planted spans: [(foot, i_land, i_lift)]."""
    res = []
    for j in range(2):
        i0 = None
        for i, o in enumerate(out):
            f = o['feet'][j]
            if f['land']: i0 = i
            if f['lift'] and i0 is not None: res.append((j, i0, i)); i0 = None
    return sorted(res, key=lambda x: x[1])

def part2(out, deg):
    """Impulse budget around the cut: the penultimate contact, the plant, the first exit step."""
    cut_i = [i for i, o in enumerate(out) if o['cut']]
    if not cut_i: return None
    i0 = cut_i[0]
    ip = next((i for i in cut_i if out[i]['cut']['ph'] == 'plant'), None)
    if ip is None: return {'note': 'no plant phase'}
    cs = contacts(out)
    plant = max((c for c in cs if c[1] <= ip), key=lambda c: c[1], default=None)
    if plant is None: return {'note': 'no plant contact'}
    pen = max((c for c in cs if c[1] < plant[1] and c[0] != plant[0]), key=lambda c: c[1], default=None)
    ex = min((c for c in cs if c[1] > plant[1] and c[0] != plant[0]), key=lambda c: c[1], default=None)
    _, vert, _ = forces([o['dl'] for o in out], 20)
    def budget(c):
        if c is None: return None
        _, a, b = c; v0 = np.array(out[a]['vel']); v1 = np.array(out[b]['vel'])
        dv = float(np.linalg.norm(v1 - v0)); J = float(MU * sum(max(0, vert[i]) for i in range(a, b)) * G / FS)
        return {'t': [round(a/FS, 3), round(b/FS, 3)], 'speed_in': round(float(np.linalg.norm(v0)), 3), 'speed_out': round(float(np.linalg.norm(v1)), 3),
                'dv': round(dv, 3), 'friction_dv_max': round(J, 3), 'used_share': round(dv/J, 3) if J > 0 else None}
    r = {'penultimate': budget(pen), 'plant': budget(plant), 'first_exit_step': budget(ex)}
    entry = math.hypot(*out[max(0, i0-1)]['vel']); appr = min(entry, 5.6 - .009*deg)
    ref = (1 + (0.745-1)*min(1, max(0, (deg-45)/45))) if deg <= 90 else (0.745 + (0.55-0.745)*min(1, (deg-90)/90))
    pb = r['plant']
    if pb:
        vin = pb['speed_in']; J = pb['friction_dv_max']; th = math.radians(deg)
        best = None if J < vin*math.sin(min(th, math.pi/2)) and deg <= 90 else vin*math.cos(th) + math.sqrt(max(0, J*J - (vin*math.sin(th))**2))
        r['best_exit_one_plant'] = None if best is None else round(max(0, best), 3)
        r['best_exit_share'] = None if best is None else round(max(0, best)/appr, 3)
    r['reference_exit'] = round(ref*appr, 3); r['reference_share'] = round(ref, 3); r['plan_approach'] = round(appr, 3)
    return r

def knee_depth(out):
    cut_i = [i for i, o in enumerate(out) if o['cut']]
    if not cut_i: return None
    ip = next((i for i in cut_i if out[i]['cut']['ph'] == 'plant'), None)
    cs = contacts(out)
    plant = max((c for c in cs if ip is not None and c[1] <= ip), key=lambda c: c[1], default=None)
    if plant is None: return None
    j, a, b = plant
    pen = max((c for c in cs if c[1] < a and c[0] != j), key=lambda c: c[1], default=None)
    r = {'plant_knee_max': round(max(out[i]['feet'][j]['knee'] for i in range(a, b+1)), 3),
         'plant_foot_dist_at_touchdown': round(math.hypot(out[a]['dl'][0]-out[a]['feet'][j]['ank'][0], out[a]['dl'][2]-out[a]['feet'][j]['ank'][2]), 3),
         'com_drop_in_plant_cm': round(100*(out[a]['dl'][1] - min(out[i]['dl'][1] for i in range(a, b+1))), 2),
         'com_height_min': round(min(out[i]['dl'][1] for i in range(a, b+1)), 3)}
    if pen:
        jj, pa, pb = pen; r['pen_knee_max'] = round(max(out[i]['feet'][jj]['knee'] for i in range(pa, pb+1)), 3)
    return r

def main():
    out_all = {}
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        errs = []
        def run(script, opt={}):
            pg = b.new_page(viewport={'width': 1000, 'height': 700}); pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.route('**/*', route); pg.add_init_script('window.requestAnimationFrame=()=>0;'); pg.goto(url); pg.wait_for_function('window.SB', timeout=30000)
            r = pg.evaluate(JS, [script, opt]); pg.close(); return r
        recs = {f: json.load(open(os.path.join(root, 'recordings', f))) for f in ('stick-2026-12-16-sharp-turns-arc.json', 'stick-2026-12-16-stand-after-running.json')}
        if PART in (None, 'filtercheck'):
            # a known signal: the centre of mass steps up 1 mm for one frame, standing still
            x = np.zeros((241, 3)); x[:, 1] = 1.0; x[120, 1] += 0.001
            res = {}
            for tag, fc in (('raw', None), ('20Hz', 20), ('50Hz', 50)):
                a, vert, hor = forces(x, fc); res[tag] = {'peak_vertical_bw': round(float(vert.max()), 5), 'min_vertical_bw': round(float(vert.min()), 5),
                                                         'peak_accel_m_s2': round(float(np.abs(a[:, 1]).max()), 4)}
            out_all['filtercheck'] = res
        if PART in (None, '1', '2'):
            sweep = {}
            for v in (3, 4.5, 6):
                for deg in (45, 60, 90, 120, 135, 150, 180):
                    o = run(sweep_script(deg, v)); key = f'{deg}@{v}'
                    sweep[key] = {}
                    if PART in (None, '1'): sweep[key]['part1'] = part1(o)
                    if PART in (None, '2'): sweep[key]['part2'] = part2(o, deg)
            out_all['sweep'] = sweep
            if PART in (None, '1'):
                out_all['recordings_part1'] = {f: part1(run(s), whole=True) for f, s in recs.items()}
        if PART in (None, '3'):
            k3 = {}
            for deg in (90, 135):
                for v in (4.5, 6):
                    for lab, opt in (('drop x0.5', {'pcDrop45': .02, 'pcDrop90': .05, 'pcDrop180': .06}), ('drop x1', {}), ('drop x1.5', {'pcDrop45': .06, 'pcDrop90': .15, 'pcDrop180': .18}),
                                     ('foot x0.8', {'pcPlantDistK': .8}), ('foot x1.2', {'pcPlantDistK': 1.2})):
                        k3[f'{deg}@{v} {lab}'] = knee_depth(run(sweep_script(deg, v), {'P': opt}))
            out_all['part3'] = k3
        if PART == '19':
            allsp = {}
            for v in (3, 4.5, 6):
                for deg in (45, 60, 90, 120, 135, 150, 180):
                    allsp[f'{deg}@{v}'] = part19(run(sweep_script(deg, v)), f'{deg}@{v}')
            for f, s_ in recs.items(): allsp['rec:' + f.replace('stick-2026-12-16-', '').replace('.json', '')] = part19(run(s_), 'rec:' + f)
            out_all['part19'] = allsp
        if PART == '22':
            opt = {'LY': dict({k: False for k in OFF22}, **{k: True for k in ON22})} if (OFF22 or ON22) else {}
            res = {}
            for lab, m in (('jog', 0.15 + 0.85*3.0/TOP), ('sprint', 1.0)):
                res['straight ' + lab] = part22(run(sc([[0.0, round(m, 6), 1, 0.0]] * 720), opt), lab, True)
            for v in (3, 4.5, 6):
                for deg in (45, 60, 90, 120, 135, 150, 180):
                    res[f'{deg}@{v}'] = part22(run(sweep_script(deg, v), opt), f'{deg}@{v}')
            for f, s_ in recs.items(): res['rec:' + f.replace('stick-2026-12-16-', '').replace('.json', '')] = part22(run(s_, opt), f)
            out_all['part22'] = res; out_all['off'] = OFF22; out_all['on'] = ON22
            if DUMP: from collections import Counter; out_all['dump'] = [[list(k), v] for k, v in Counter(DUMP['rows']).most_common()]
            if os.environ.get('M22_DUMP'):
                for lab, m in (('jog', 0.15 + 0.85*3.0/TOP), ('sprint', 1.0)):
                    o = run(sc([[0.0, round(m, 6), 1, 0.0]] * 720), opt); rows = []
                    last = [None, None]
                    for i, x in enumerate(o):
                        for j, f in enumerate(x['feet']):
                            if f['land']: last[j] = i
                            if f['st'] == 'plant' and f['reach'] > 1 and i >= 60:
                                hip = x['hip'][j]; fwd = (f['ank'][0]-hip[0])*x['vel'][0]+(f['ank'][2]-hip[2])*x['vel'][1]
                                rows.append([round(i/FS, 3), j, round(f['reach'], 3), round((i-last[j])/FS*1000) if last[j] is not None else None,
                                             round(fwd/max(1e-6, math.hypot(*x['vel'])), 3), round(hip[1]-f['ank'][1], 3), round(x['gph'] % 1, 3)])
                    out_all['dump_' + lab] = rows
        if PART in (None, '4'):
            o = run(recs['stick-2026-12-16-stand-after-running.json'])
            ids = [x['cut']['id'] for x in o if x['cut']]
            first = next(i for i, x in enumerate(o) if x['cut']); last = max(i for i, x in enumerate(o) if x['cut'])
            tr = []
            for i in range(max(0, first-24), min(len(o), last+24)):
                x = o[i]; lifts = [f"{f['s']}:{f['lift']}" for f in x['feet'] if f['lift']]; lands = [str(f['s']) for f in x['feet'] if f['land']]
                tr.append({'t': round(i/FS, 3), 'stick': [round(x['row'][0], 3), round(x['row'][1], 3), x['row'][2]], 'flick_at': None if x['flickT'] is None else round(x['flickT'], 3),
                           'cut': None if not x['cut'] else f"#{x['cut']['id']} {x['cut']['ph']} {round(x['cut']['deg'], 1)} {'planted' if x['cut']['pc'] else ''}",
                           'lifts': lifts, 'touchdowns': lands, 'speed': round(math.hypot(*x['vel']), 3)})
            out_all['part4'] = {'cut_objects': sorted(set(ids)), 'cut_frames': [round(first/FS, 3), round(last/FS, 3)], 'triggered_more_than_once': len(set(ids)) > 1,
                                'starts': [round(i/FS, 3) for i in range(len(o)) if o[i]['cut'] and (i == 0 or not o[i-1]['cut'] or o[i-1]['cut']['id'] != o[i]['cut']['id'])],
                                'trace': tr}
        b.close()
    out_all['errors'] = errs
    s = json.dumps(out_all, indent=1)
    if OUT: open(OUT, 'w').write(s)
    print(s if not OUT else 'written ' + OUT)
main()
