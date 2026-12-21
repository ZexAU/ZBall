"""Where the drawn body's weight is, against its feet (task M5). Measure only.
usage (repo root, three in ./node_modules, Playwright installed):
  python3 tools/anim-sandbox/harness/balance.py tools/anim-sandbox/index.html [recording.json ...] [--tests] [--out FILE]
Steps the sandbox at 120 Hz, headless, from a stick recording (played from the reset start, as Play does) or from the
sandbox's own nine tests. After every step it reads the drawn joints the page has just computed for drawing (PH.J, from
computeJ) and computes the drawn body's centre of mass with the segment table of de Leva (1996), Table 4, males (below),
then records it against the feet along the direction of travel, against the support area when both feet are down, against
the movement root (C.pos), the trunk pitch, every foot lift with its reason (ft.why, set by lift()), and every new entry of
the sandbox's own failure log (PH.log). Phases are labelled from the motion (rules in phase(), below). Prints JSON.
"""
import sys, json, os, threading, http.server, functools, math
from playwright.sync_api import sync_playwright

args = [a for a in sys.argv[1:]]
OUT = None
if '--out' in args: i = args.index('--out'); OUT = args[i + 1]; del args[i:i + 2]
TESTS = '--tests' in args
args = [a for a in args if a != '--tests']
html = os.path.abspath(args[0]); recs = args[1:]
NM = './node_modules/three'
root = os.path.dirname(html); name = os.path.basename(html)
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

# de Leva P. (1996) Adjustments to Zatsiorsky-Seluyanov's segment inertia parameters. J Biomech 29(9):1223-1230, Table 4,
# males: [mass share, centre of mass as a share of the way from the first point to the second]. Mapped onto the sandbox's
# joints (computeJ): suprasternale ~ nb (neck base), xiphoid ~ mid, omphalion ~ sb (spine base), mid-hip ~ P0, vertex to
# mid-gonion ~ the head point itself (J.head is the head's centre), MET3 ~ hd (the hand's end), heel and toe tip ~ heel, tip.
JS_COM = r"""
const DL={head:.0694,upT:[.1596,.2999],midT:[.1633,.4502],lowT:[.1117,.6115],ua:[.0271,.5772],fa:[.0162,.4574],hand:[.0061,.79],
  thigh:[.1416,.4095],shank:[.0433,.4459],foot:[.0137,.4415]};
const at=(a,b,f)=>[a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,a.z+(b.z-a.z)*f];
function comDL(J){let c=[0,0,0];const add=(p,m)=>{c[0]+=p[0]*m;c[1]+=p[1]*m;c[2]+=p[2]*m};
  add([J.head.x,J.head.y,J.head.z],DL.head);
  add(at(J.nb,J.mid,DL.upT[1]),DL.upT[0]);add(at(J.mid,J.sb,DL.midT[1]),DL.midT[0]);add(at(J.sb,J.P0,DL.lowT[1]),DL.lowT[0]);
  for(const s of[1,-1]){add(at(J.sh[s],J.el[s],DL.ua[1]),DL.ua[0]);add(at(J.el[s],J.wr[s],DL.fa[1]),DL.fa[0]);add(at(J.wr[s],J.hd[s],DL.hand[1]),DL.hand[0]);
    add(at(J.hip[s],J.knee[s],DL.thigh[1]),DL.thigh[0]);add(at(J.knee[s],J.ank[s],DL.shank[1]),DL.shank[0]);add(at(J.heel[s],J.tip[s],DL.foot[1]),DL.foot[0])}
  return c}
const W=()=>.026*SB.D().H;   // half the foot's width, as the sandbox's own footPts
function rec(extra){const C=SB.C,J=SB.PH.J,c=comDL(J),f=[];
  for(const ft of SB.feet){const s=ft.s,fl=J.fl[s];f.push({s,st:ft.state,heel:[J.heel[s].x,J.heel[s].z],tip:[J.tip[s].x,J.tip[s].z],ball:[J.ball[s].x,J.ball[s].z],fl:[fl.x,fl.z]})}
  return Object.assign({c,root:[C.pos.x,C.pos.z],v:[C.vel.x,C.vel.z],yaw:C.yaw,air:!!C.air,jump:!!C.jump,move:C.move?C.move.type:null,
    cut:C.cut?{deg:C.cut.deg,ph:C.cut.phase,sc:!!C.cut.script}:null,P0:[J.P0.x,J.P0.y,J.P0.z],nb:[J.nb.x,J.nb.y,J.nb.z],f,w:W()},extra)}
function watchLog(seen){const L=SB.PH.log,out=[];for(const e of L){if(e===seen.last)break;out.unshift({t:e.t,type:e.type,val:e.val,act:e.act})}
  if(L.length)seen.last=L[0];return out}
function stepRec(seen,prev,extra){SB.step(1/120);const lifts=[];
  for(const ft of SB.feet){if(prev[ft.s]==='plant'&&ft.state==='swing')lifts.push([ft.s,ft.why||'?']);prev[ft.s]=ft.state}
  return rec(Object.assign({lifts,log:watchLog(seen)},extra))}
"""
JS_REC = JS_COM + r"""
(sc)=>{SB.setPause(true);const seen={last:SB.PH.log[0]},prev={},out=[];if(!SB.startPlay(sc))return null;
  for(const ft of SB.feet)prev[ft.s]=ft.state;
  while(SB.STICK.play){const pl=SB.STICK.play,i=pl.i;if(i>=pl.sc.rows.length){SB.step(1/120);break}
    const r=pl.sc.rows[i];out.push(stepRec(seen,prev,{k:i,stick:[r[0],r[1],r[2]]}))}
  return out}"""
JS_TEST = JS_COM + r"""
(n)=>{SB.setPause(true);const seen={last:SB.PH.log[0]},prev={},out=[];SB.startTest(n);for(const ft of SB.feet)prev[ft.s]=ft.state;let k=0;
  while(SB.TEST.on&&k<120*200){out.push(stepRec(seen,prev,{k}));k++}return out}"""
# judge the judge: the standing start, then the drawn pelvis and everything above it moved back 0.10 m (knees, ankles and feet kept)
JS_JUDGE = JS_COM + r"""
()=>{SB.setPause(true);SB.resetStart();for(let i=0;i<60;i++)SB.step(1/120);const J=SB.PH.J,c=comDL(J),C=SB.C;
  const F=[Math.sin(C.yaw),Math.cos(C.yaw)],d=-.10,mv=p=>{const q=p.clone();q.x+=F[0]*d;q.z+=F[1]*d;return q};
  const J2={...J};for(const k of['head','nt','nb','mid','sb','P0'])J2[k]=mv(J[k]);
  for(const k of['hip','sh','el','wr','hd']){J2[k]={};for(const s of[1,-1])J2[k][s]=mv(J[k][s])}
  const c2=comDL(J2),moved=(c2[0]-c[0])*F[0]+(c2[2]-c[2])*F[1];
  const share=DL.head+DL.upT[0]+DL.midT[0]+DL.lowT[0]+2*(DL.ua[0]+DL.fa[0]+DL.hand[0])+2*DL.thigh[0]*(1-DL.thigh[1]);
  let tot=DL.head+DL.upT[0]+DL.midT[0]+DL.lowT[0];for(const k of['ua','fa','hand','thigh','shank','foot'])tot+=2*DL[k][0];
  return{rec:rec({}),moved,expected:d*share,share,massSum:tot,standingFeet:SB.feet.map(f=>f.state)}}"""

def hull(pts):
    pts = sorted(set(pts))
    if len(pts) < 3: return pts
    def cr(o, a, b): return (a[0]-o[0])*(b[1]-o[1]) - (a[1]-o[1])*(b[0]-o[0])
    lo, up = [], []
    for p in pts:
        while len(lo) >= 2 and cr(lo[-2], lo[-1], p) <= 0: lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(up) >= 2 and cr(up[-2], up[-1], p) <= 0: up.pop()
        up.append(p)
    return lo[:-1] + up[:-1]
def outside(h, p):   # signed distance from the convex polygon h (counter-clockwise): > 0 outside, < 0 inside
    best_in = math.inf; out = 0; n = len(h)
    for i in range(n):
        a, b = h[i], h[(i+1) % n]; ex, ey = b[0]-a[0], b[1]-a[1]; L = math.hypot(ex, ey) or 1e-12
        side = (ex*(p[1]-a[1]) - ey*(p[0]-a[0])) / L       # > 0 left of the edge = inside for a CCW polygon
        t = max(0, min(1, ((p[0]-a[0])*ex + (p[1]-a[1])*ey) / (L*L)))
        dseg = math.hypot(p[0]-a[0]-t*ex, p[1]-a[1]-t*ey)
        if side < 0: out = max(out, dseg)
        best_in = min(best_in, side)
    return out if out > 0 else -best_in

def measures(r):
    sp = math.hypot(*r['v'])
    tr = (r['v'][0]/sp, r['v'][1]/sp) if sp > 0.3 else (math.sin(r['yaw']), math.cos(r['yaw']))
    lat = (tr[1], -tr[0])
    c = (r['c'][0], r['c'][2]); dot = lambda p: p[0]*tr[0] + p[1]*tr[1]
    planted = [f for f in r['f'] if f['st'] == 'plant']
    use = planted if planted else r['f']
    mid = [sum((f['heel'][i]+f['tip'][i])/2 for f in use)/len(use) for i in (0, 1)]
    m = {'speed': sp, 'rel_mid': dot(c) - dot(mid), 'n_planted': len(planted),
         'root_fwd': dot(c) - dot(r['root']), 'root_lat': (c[0]-r['root'][0])*lat[0] + (c[1]-r['root'][1])*lat[1]}
    v = (r['nb'][0]-r['P0'][0], r['nb'][1]-r['P0'][1], r['nb'][2]-r['P0'][2])
    m['trunk'] = math.atan2(v[0]*tr[0] + v[2]*tr[1], v[1])
    if planted:
        m['behind_rear'] = dot(c) < min(dot(f['heel']) for f in planted) - 1e-9
        m['rel_rear_heel'] = dot(c) - min(dot(f['heel']) for f in planted)
        m['rel_front_toe'] = dot(c) - max(dot(f['tip']) for f in planted)
    if len(planted) == 2:
        pts = []
        for f in planted:
            for p in (f['heel'], f['tip'], f['ball']):
                for sgn in (1, -1): pts.append((p[0]+sgn*r['w']*f['fl'][0], p[1]+sgn*r['w']*f['fl'][1]))
        m['support_out'] = outside(hull(pts), c)
    return m, tr

def label(recs, ms):
    """Phases from the motion: air (a jump), move (spin, juke), 180 (a cut of 135 deg or more, plain or scripted), cut (30 to
    135 deg), standing (under 0.3 m/s), start (within 1.5 s of standing and speeding up), stop (standing again within 2 s and
    slowing), circle (heading turning faster than 20 deg/s over 0.25 s at over 1 m/s), walk / jog / sprint straight
    (under 2.0, 2.0 to 4.6, over 4.6 m/s)."""
    n = len(recs); dt = 1/120; sp = [m['speed'] for m in ms]
    hd = [math.atan2(r['v'][0], r['v'][1]) for r in recs]
    stand = [s < 0.3 for s in sp]
    last_stand = [None]*n; t = None
    for i in range(n):
        if stand[i]: t = i
        last_stand[i] = t
    next_stand = [None]*n; t = None
    for i in range(n-1, -1, -1):
        if stand[i]: t = i
        next_stand[i] = t
    out = []
    for i, r in enumerate(recs):
        a = (sp[min(n-1, i+6)] - sp[max(0, i-6)]) / ((min(n-1, i+6) - max(0, i-6)) * dt or dt)
        j0, j1 = max(0, i-15), min(n-1, i+15)
        dh = math.atan2(math.sin(hd[j1]-hd[j0]), math.cos(hd[j1]-hd[j0])) / ((j1-j0)*dt or dt)
        if r['air'] or r['jump']: ph = 'air'
        elif r['move']: ph = 'move'
        elif r['cut'] and r['cut']['deg'] >= 135: ph = '180'
        elif r['cut']: ph = 'cut'
        elif stand[i]: ph = 'standing'
        elif last_stand[i] is not None and (i-last_stand[i])*dt < 1.5 and a > 0.3: ph = 'start'
        elif next_stand[i] is not None and (next_stand[i]-i)*dt < 2.0 and a < -0.3: ph = 'stop'
        elif sp[i] > 1 and abs(dh) > math.radians(20): ph = 'circle'
        elif sp[i] < 2.0: ph = 'walk straight'
        elif sp[i] <= 4.6: ph = 'jog straight'
        else: ph = 'sprint straight'
        out.append(ph)
    return out

def pct(xs, q):
    if not xs: return None
    xs = sorted(xs); k = (len(xs)-1)*q; f = math.floor(k); c = min(len(xs)-1, f+1)
    return xs[f] + (xs[c]-xs[f])*(k-f)

ORDER = ['standing', 'start', 'walk straight', 'jog straight', 'sprint straight', '180', 'cut', 'circle', 'stop', 'move', 'air']
def summarise(recs):
    ms = [measures(r)[0] for r in recs]; phs = label(recs, ms); res = {}
    for ph in ORDER:
        idx = [i for i, p in enumerate(phs) if p == ph]
        if not idx: continue
        g = lambda k: [ms[i][k] for i in idx if k in ms[i]]
        q = lambda xs: None if not xs else [round(pct(xs, .1), 4), round(pct(xs, .5), 4), round(pct(xs, .9), 4)]
        lifts = {}
        for i in idx:
            for s, why in recs[i]['lifts']: lifts[why] = lifts.get(why, 0) + 1
        logs = {}
        for i in idx:
            for e in recs[i]['log']: logs[e['type']] = logs.get(e['type'], 0) + 1
        br = g('behind_rear')
        res[ph] = {'steps': len(idx), 'seconds': round(len(idx)/120, 2), 'speed_p10_50_90': q(g('speed')),
                   'com_vs_feet_mid_m': q(g('rel_mid')), 'com_vs_rear_heel_m': q(g('rel_rear_heel')), 'com_vs_front_toe_m': q(g('rel_front_toe')),
                   'share_behind_rear_heel': None if not br else round(sum(br)/len(br), 4), 'steps_with_a_planted_foot': len(br),
                   'both_down_steps': len(g('support_out')), 'support_out_m': q(g('support_out')),
                   'share_outside_support': None if not g('support_out') else round(sum(1 for x in g('support_out') if x > 0)/len(g('support_out')), 4),
                   'share_trunk_back': round(sum(1 for x in g('trunk') if x < -0.05)/len(idx), 4),
                   'com_vs_root_fwd_m': q(g('root_fwd')), 'com_vs_root_lat_m': q(g('root_lat')), 'trunk_pitch_rad': q(g('trunk')),
                   'lifts': dict(sorted(lifts.items())), 'catches': sum(v for k, v in lifts.items() if k != 'clock'), 'catches_per_s': round(sum(v for k, v in lifts.items() if k != 'clock')/(len(idx)/120), 3),
                   'failure_log': dict(sorted(logs.items()))}
    return res, phs

def main():
    out = {'table': 'de Leva 1996, J Biomech 29(9):1223-1230, Table 4, males'}
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        errs = []
        def page():
            pg = b.new_page(viewport={'width': 1000, 'height': 700})
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.route('**/*', route); pg.add_init_script('window.requestAnimationFrame=()=>0;')
            pg.goto(url); pg.wait_for_function('window.SB', timeout=30000); return pg
        pg = page(); jj = pg.evaluate(JS_JUDGE); pg.close()
        m, _ = measures(jj['rec'])
        out['judge'] = {'standing_feet': jj['standingFeet'], 'standing_support_out_m': m.get('support_out'), 'standing_com_vs_feet_mid_m': m['rel_mid'],
                        'shift_m': -0.10, 'moved_m': jj['moved'], 'expected_m': jj['expected'], 'moved_share': jj['share'], 'mass_sum': jj['massSum'],
                        'difference_m': jj['moved'] - jj['expected']}
        runs = {}
        for f in recs:
            sc = json.load(open(f)); pg = page(); r = pg.evaluate(JS_REC, sc); pg.close()
            runs[os.path.basename(f)] = r
        if TESTS:
            for n in ['Walk', 'Cuts', 'Jog', 'Sprint', 'Defense', 'Jump', 'Backflip', 'Spin', 'Juke']:
                pg = page(); runs['test ' + n] = pg.evaluate(JS_TEST, n); pg.close()
        b.close()
    out['errors'] = errs; out['runs'] = {}
    for k, r in runs.items():
        res, phs = summarise(r)
        out['runs'][k] = {'steps': len(r), 'phases': res,
                          'log_total': {t: sum(1 for x in r for e in x['log'] if e['type'] == t) for t in sorted({e['type'] for x in r for e in x['log']})},
                          'lifts_total': {w: sum(1 for x in r for s, ww in x['lifts'] if ww == w) for w in sorted({ww for x in r for s, ww in x['lifts']})}}
    s = json.dumps(out, indent=1)
    if OUT: open(OUT, 'w').write(s)
    print(s)
main()
