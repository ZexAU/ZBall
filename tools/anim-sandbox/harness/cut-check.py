"""Planted cuts in the motion sandbox (task M10): checks, headless, deterministic.
usage (repo root, three in ./node_modules, Playwright installed):
  python3 tools/anim-sandbox/harness/cut-check.py tools/anim-sandbox/index.html [--off pcuts] [--only sweep|recordings]
Every run on a fresh page, falls on (PH.fall = true).
- Recordings: CJ's two (recordings/stick-2026-12-16-sharp-turns-arc.json, ...-stand-after-running.json): every cut (angle, planned
  or plain), catch lifts during cuts (overstretch, past-lift-point, missed-step), falls, slips.
- Sweep: stick jumps of 45, 60, 90, 120, 150, 180 deg at 3, 4.5 and 6 m/s (full stick and R2 scaled so the stick asks for that
  speed; 3 s straight, then the jump, held 3 s). Per case: the cut (angle, planned), plant contact (the plant foot's touchdown to
  its lift; the plant foot is the foot that lands to start the plant phase), approach speed (speed when the plant phase starts,
  the speed the briefs' exit share is taken of), exit speed (the highest speed in the 0.6 s after the cut ends... see exitSpeed),
  the run's heading 0.5 s after the cut against the asked direction, pelvis turn at the plant (facing at plant contact against
  the facing when the cut started), time from the flick to the first visible brake (pelvis height off by over 1 cm or facing by
  over 2 deg against the same script with no jump), catch lifts during the cut, falls and slips.
Prints JSON.
"""
import sys, json, os, math, threading, http.server, functools
from playwright.sync_api import sync_playwright

OFF = []
if '--off' in sys.argv: i = sys.argv.index('--off'); OFF = sys.argv[i+1].split(','); del sys.argv[i:i+2]
ONLY = None
if '--only' in sys.argv: i = sys.argv.index('--only'); ONLY = sys.argv[i+1]; del sys.argv[i:i+2]
html = os.path.abspath(sys.argv[1]); root = os.path.dirname(html); name = os.path.basename(html)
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

TOP = 8.5
def sc(rows): return {'format': 'zball-stick', 'version': 1, 'dt': 1/120, 'cols': ['x', 'y', 'r2', 'cam'], 'note': 'cut-check.py (M10)', 'rows': rows}
def sweep_script(deg, v, jump=True, before=3.0, after=3.0):
    m = 0.15 + 0.85 * v / TOP; a = math.radians(deg) if jump else 0
    return sc([[0.0, round(m, 6), 1, 0.0]] * round(before*120) + [[round(m*math.sin(a), 6), round(m*math.cos(a), 6), 1, 0.0]] * round(after*120))

JS = r"""
([sc,off])=>{SB.setPause(true);for(const k of off)SB.LY[k]=false;
  sc=JSON.parse(JSON.stringify(sc));sc.settings=Object.assign(sc.settings||{},{fall:true});if(sc.settings.LY)for(const k of off)sc.settings.LY[k]=false;
  const out=[],log=[];let seen=SB.PH.log[0];if(!SB.startPlay(sc))return null;
  while(SB.STICK.play){const pl=SB.STICK.play;if(pl.i>=pl.sc.rows.length){SB.step(1/120);break}const k=pl.i;
    const pre=SB.feet.map(f=>f.state);SB.step(1/120);const C=SB.C;
    for(const e of SB.PH.log){if(e===seen)break;log.push({k,type:e.type,fatal:!!e.fatal})}if(SB.PH.log.length)seen=SB.PH.log[0];
    const c=C.cut;
    const J=SB.PH.J,kn=s=>{if(!J)return null;const a=J.hip[s].clone().sub(J.knee[s]),b=J.ank[s].clone().sub(J.knee[s]);return Math.PI-a.angleTo(b)};
    out.push({k,aF:[SB.PH.aF.x,SB.PH.aF.y,SB.PH.aF.z],knee:SB.feet.map(f=>kn(f.s)),v:[C.vel.x,C.vel.z],yaw:C.yaw,py:C.ppos.y,cut:c?{deg:c.deg,script:!!c.script,pc:!!c.pc,ph:c.phase,fb:!!c.fellBack}:null,
      feet:SB.feet.map((f,i)=>({s:f.s,st:f.state,lift:pre[i]==='plant'&&f.state==='swing'?(f.why||'?'):null,land:pre[i]!=='plant'&&f.state==='plant'}))})}
  return{out,log}}"""

def ang(a, b): return math.degrees(math.atan2(math.sin(a-b), math.cos(a-b)))

def cuts_of(out):
    """Each cut: the steps from C.cut appearing to it going away."""
    res = []; cur = None
    for i, o in enumerate(out):
        if o['cut'] and cur is None: cur = {'i0': i, 'deg': o['cut']['deg'], 'script': o['cut']['script'], 'pc': o['cut'].get('pc', False)}
        if cur is not None and o['cut']: cur['script'] = cur['script'] or o['cut']['script']; cur['i1'] = i
        if cur is not None and not o['cut']: res.append(cur); cur = None
    if cur is not None: res.append(cur)
    return res

CATCH = ('overstretch', 'past-lift-point', 'missed-step')
def analyse_cut(out, c, ctrl=None, asked=None):
    i0, i1 = c['i0'], c['i1']
    r = {'t': round(i0/120, 3), 'deg': round(c['deg'], 1), 'planned': c['script'], 'planner': 'planted cut' if c.get('pc') else ('180 script' if c['script'] else 'plain cut')}
    ent = math.hypot(*out[max(0, i0-1)]['v']); r['plan_approach'] = round(min(ent, 5.6 - .009*c['deg']), 3)
    lifts = [f['lift'] for o in out[i0:i1+1] for f in o['feet'] if f['lift']]
    r['catches'] = sum(1 for w in lifts if w in CATCH); r['lifts'] = {w: lifts.count(w) for w in sorted(set(lifts))}
    r['brake_phase_s'] = round(sum(1 for o in out[i0:i1+1] if o['cut'] and o['cut']['ph'] == 'brake')/120, 4)
    r['fallback'] = any(o['cut'] and o['cut'].get('fb') for o in out[i0:i1+1])
    ie0 = next((i for i in range(i0, i1+1) if out[i]['cut'] and out[i]['cut']['ph'] == 'exit'), None)
    r['to_exit_s'] = None if ie0 is None else round((ie0 - i0)/120, 4)
    # the plant: the first step in the cut whose phase is 'plant'; its plant foot is the foot that landed at that step or the latest
    # to have landed before it
    ip = next((i for i in range(i0, i1+1) if out[i]['cut'] and out[i]['cut']['ph'] == 'plant'), None)
    if ip is not None:
        land_i = {}
        for i in range(i0 - 60, ip + 1):
            if i < 0: continue
            for j, f in enumerate(out[i]['feet']):
                if f['land']: land_i[j] = i
        planted = [j for j, f in enumerate(out[ip]['feet']) if f['st'] == 'plant']
        if planted:
            j = max(planted, key=lambda j: land_i.get(j, -1)); t0 = land_i.get(j, ip)
            t1 = next((i for i in range(ip, len(out)) if out[i]['feet'][j]['lift'] or out[i]['feet'][j]['st'] != 'plant'), None)
            r['plant_contact_s'] = None if t1 is None else round((t1 - t0)/120, 4)
            r['plant_foot'] = out[ip]['feet'][j]['s']
            seg = out[t0:(t1 if t1 is not None else ip) + 1]
            r['peak_vertical_bw'] = round(max(1 + o['aF'][1]/9.81 for o in seg), 3)
            r['peak_horizontal_bw'] = round(max(math.hypot(o['aF'][0], o['aF'][2])/9.81 for o in seg), 3)
            vs = out[t0-1:(t1 if t1 is not None else ip) + 1]
            r['peak_horizontal_planned_bw'] = round(max(math.hypot(vs[i]['v'][0]-vs[i-1]['v'][0], vs[i]['v'][1]-vs[i-1]['v'][1])*120/9.81 for i in range(1, len(vs))), 3)
            kk = [o['knee'][j] for o in seg if o['knee'][j] is not None]; r['plant_knee_max_rad'] = round(max(kk), 3) if kk else None
            other = 1 - j; pseg = out[max(i0, t0 - 60):t0 + 1]
            pk = [o['knee'][other] for o in pseg if o['knee'][other] is not None]; r['penultimate_knee_max_rad'] = round(max(pk), 3) if pk else None
            r['approach_speed'] = round(math.hypot(*out[t0]['v']), 3)
            r['pelvis_turn_at_plant_rad'] = round(abs(math.radians(ang(out[t0]['yaw'], out[max(0, i0-1)]['yaw']))), 4)
            if t1 is not None: r['speed_at_plant_end'] = round(math.hypot(*out[t1]['v']), 3); r['exit_share_m14'] = round(r['speed_at_plant_end']/r['plan_approach'], 4)
    # exit speed: the speed when the cut ends (phase exit begins); heading 0.5 s after it
    ie = next((i for i in range(i0, i1+1) if out[i]['cut'] and out[i]['cut']['ph'] == 'exit'), i1)
    r['exit_speed'] = round(math.hypot(*out[ie]['v']), 3)
    if 'approach_speed' in r and r['approach_speed'] > 0: r['exit_share'] = round(r['exit_speed']/r['approach_speed'], 4)
    ih = min(len(out)-1, ie + 60); vh = out[ih]['v']
    if asked is not None and math.hypot(*vh) > .3: r['heading_error_deg'] = round(ang(math.atan2(vh[0], vh[1]), asked), 2)
    if ctrl is not None:
        k = next((i for i in range(i0 - 12, len(out)) if i >= 0 and (abs(out[i]['py'] - ctrl[i]['py']) > .01 or abs(ang(out[i]['yaw'], ctrl[i]['yaw'])) > 2)), None)
        r['first_visible_ms'] = None if k is None else round((k - 360 + 1) * 1000/120, 1)   # the jump is row 360: step 360 is the first to see it
    return r

def main():
    out = {'off': OFF}
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        errs = []
        def run(script):
            pg = b.new_page(viewport={'width': 1000, 'height': 700}); pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.route('**/*', route); pg.add_init_script('window.requestAnimationFrame=()=>0;'); pg.goto(url); pg.wait_for_function('window.SB', timeout=30000)
            r = pg.evaluate(JS, [script, OFF]); pg.close(); return r
        if ONLY in (None, 'recordings'):
            for f in ('stick-2026-12-16-sharp-turns-arc.json', 'stick-2026-12-16-stand-after-running.json'):
                r = run(json.load(open(os.path.join(root, 'recordings', f))))
                cs = [analyse_cut(r['out'], c) for c in cuts_of(r['out'])]
                spans = [(c['i0'], c['i1']) for c in cuts_of(r['out'])]
                inc = lambda k: any(a <= k <= b for a, b in spans)
                out[f] = {'cuts': cs, 'catches_in_cuts': sum(c['catches'] for c in cs),
                          'falls': sum(1 for e in r['log'] if e['fatal']), 'slips': sum(1 for e in r['log'] if e['type'] == 'slip'),
                          'falls_in_cuts': sum(1 for e in r['log'] if e['fatal'] and inc(e['k'])), 'slips_in_cuts': sum(1 for e in r['log'] if e['type'] == 'slip' and inc(e['k'])),
                          'fatal': sorted((round(e['k']/120, 2), e['type']) for e in r['log'] if e['fatal']),
                          'log': {t: sum(1 for e in r['log'] if e['type'] == t) for t in sorted({e['type'] for e in r['log']})}}
        if ONLY in (None, 'm18'):
            # M18: recording 2's 79 deg cut, frame by frame; and a flick of 90 deg at 4.5 m/s let go 0.15 s later
            r = run(json.load(open(os.path.join(root, 'recordings', 'stick-2026-12-16-stand-after-running.json'))))['out']
            ci = [i for i, o in enumerate(r) if o['cut']]; i0 = ci[0]
            seq = [i for i in ci if i < i0 + 300]; i1 = max(seq)
            ib = [i for i in seq if r[i]['cut']['ph'] == 'brake']
            sp = [math.hypot(*r[i]['v']) for i in range(len(r))]
            flat = 0; run_ = 0
            for i in ib[1:]:
                run_ = run_ + 1 if abs(sp[i] - sp[i-1]) < 1e-9 else 0; flat = max(flat, run_)
            ie = next((i for i in seq if r[i]['cut']['ph'] == 'exit'), None)
            rel = round(15.19*120); first_brake = next((i for i in range(rel, rel + 60) if sp[i] < sp[i-1] - 1e-9), None)
            lifts = [f['lift'] for i in seq for f in r[i]['feet'] if f['lift']]
            out['m18_recording'] = {'cut_start_s': round(i0/120, 3), 'brake_phase_s': round(len(ib)/120, 4), 'brake_speed_first_last': [round(sp[ib[0]], 3), round(sp[ib[-1]], 3)] if ib else None,
                                    'longest_constant_speed_in_brake_s': round(flat/120, 4), 'exit_starts_after_s': None if ie is None else round((ie - i0)/120, 4),
                                    'cut_over_after_s': round((i1 + 1 - i0)/120, 4), 'stick_release_s': 15.19, 'speed_at_release': round(sp[rel], 3),
                                    'first_speed_drop_after_release_ms': None if first_brake is None else round((first_brake - rel + 1)*1000/120, 1),
                                    'cut_phase_at_release': r[rel]['cut']['ph'] if r[rel]['cut'] else None,
                                    'overstretch_lifts_in_cut': lifts.count('overstretch'), 'lifts_in_cut': {w: lifts.count(w) for w in sorted(set(lifts))}}
            m = 0.15 + 0.85*4.5/TOP; a = math.radians(90)
            rows = [[0.0, round(m, 6), 1, 0.0]]*360 + [[round(m*math.sin(a), 6), round(m*math.cos(a), 6), 1, 0.0]]*18 + [[0.0, 0.0, 0, 0.0]]*360
            rr = run(sc(rows)); r2 = rr['out']; sp2 = [math.hypot(*o['v']) for o in r2]
            rel2 = 378; stop = next((i for i in range(rel2, len(r2)) if sp2[i] < 0.1), None)
            plant = any(o['cut'] and o['cut']['ph'] in ('pen', 'plant') for o in r2[rel2:])
            v0 = sp2[rel2 - 1]; amax = min(1.7*v0, 5.6 - .25*(v0 - 4.5))
            avg = None if stop is None else (v0 - sp2[stop])/((stop - rel2 + 1)/120)
            out['m18_release'] = {'speed_at_release': round(v0, 3), 'cut_after_release': any(o['cut'] for o in r2[rel2+1:]), 'plant_after_release': plant,
                                  'stop_s': None if stop is None else round((stop - rel2 + 1)/120, 4), 'avg_braking': None if avg is None else round(avg, 3),
                                  'max_braking_brief9': round(amax, 3), 'k': None if avg is None else round(avg/amax, 3),
                                  'falls': sum(1 for e in rr['log'] if e['fatal']), 'slips': sum(1 for e in rr['log'] if e['type'] == 'slip')}
        if ONLY in (None, 'sweep'):
            sw = {}
            for v in (3, 4.5, 6):
                ctrl = run(sweep_script(0, v, jump=False))['out']
                for deg in (45, 60, 90, 120, 135, 150, 180):
                    r = run(sweep_script(deg, v))
                    cs = cuts_of(r['out'])
                    key = f'{deg}@{v}'
                    sw[key] = {'cuts': len(cs), 'falls': sum(1 for e in r['log'] if e['fatal']), 'slips': sum(1 for e in r['log'] if e['type'] == 'slip'),
                               'fatal': sorted((e['k'], e['type']) for e in r['log'] if e['fatal']),
                               'cut': analyse_cut(r['out'], cs[0], ctrl, None) if cs else None,
                               'heading_after_deg': None}
                    if cs:
                        c = cs[0]; ie = next((i for i in range(c['i0'], c['i1']+1) if r['out'][i]['cut'] and r['out'][i]['cut']['ph'] == 'exit'), c['i1'])
                        ih = min(len(r['out'])-1, ie + 60); vh = r['out'][ih]['v']
                        # asked direction: the stick's new direction in the world (camera yaw 0: stick (sin a, cos a) -> world (sin a, -cos a))
                        aw = math.atan2(math.sin(math.radians(deg)), -math.cos(math.radians(deg)))
                        sw[key]['cut']['heading_error_deg'] = round(ang(math.atan2(vh[0], vh[1]), aw), 2)
                    sw[key]['path_end'] = r['out'][-1]['v']
            out['sweep'] = sw
        b.close()
    out['errors'] = errs
    print(json.dumps(out, indent=1))
main()
