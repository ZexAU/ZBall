"""Stick input checks for the motion sandbox (task M2), in headless Chromium.
usage (from the repo root, three in ./node_modules):
  python3 tools/anim-sandbox/harness/stick-check.py tools/anim-sandbox/index.html
1. determinism: one stick script (a start from standing, a 180, a stop by letting go, a sprint start, a 90 cut; 10.5 s)
   played twice on one page, once on a fresh page, and once after 20 s of the random demo reel: largest difference
   in the centre-of-mass path (position, velocity, facing) at every step, which must be exactly 0.
2. live against playback: a fake pad (stick and R2 changing in real time, the camera orbited halfway) drives the page's
   own frame loop while Record runs; the recording is then played back and the two paths compared step by step.
Prints JSON. Exit code 1 if any difference is not 0.
"""
import sys, json, os, threading, http.server, functools
from playwright.sync_api import sync_playwright

NM = './node_modules/three'
# --off LAYER[,LAYER]: switch sandbox layers off on every page first (e.g. --off curves, task M6)
OFF = []
if '--off' in sys.argv: i = sys.argv.index('--off'); OFF = sys.argv[i+1].split(','); del sys.argv[i:i+2]
html = os.path.abspath(sys.argv[1]); root = os.path.dirname(html); name = os.path.basename(html)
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

# the script: [seconds, x, y, r2]; the stick is held at each value until the next row
SEGS = [[0.5, 0, 0, 0], [2.5, 0, 1, 0], [2.0, 0, -1, 0], [1.5, 0, 0, 0], [1.5, 0, 1, 1], [2.0, 1, 0, 0], [0.5, 0, 0, 0]]
def script():
    rows = []
    for d, x, y, r2 in SEGS: rows += [[x, y, r2, 0.0]] * round(d * 120)
    return {'format': 'zball-stick', 'version': 1, 'dt': 1 / 120, 'cols': ['x', 'y', 'r2', 'cam'], 'rows': rows}

DIFF = "(a,b)=>{if(a.length!==b.length)return{steps:[a.length,b.length],max:Infinity};let m=0,at=-1;for(let i=0;i<a.length;i++)for(let j=0;j<a[i].length;j++){const d=Math.abs(a[i][j]-b[i][j]);if(!(d<=m)){m=d;at=i}}return{steps:a.length,max:m,at}}"

def main():
    out = {}
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        errs = []
        def page(raf=False, init=''):
            pg = b.new_page(viewport={'width': 1000, 'height': 700})
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.route('**/*', route)
            if not raf: pg.add_init_script('window.requestAnimationFrame=()=>0;')
            if init: pg.add_init_script(init)
            pg.goto(url); pg.wait_for_function('window.SB', timeout=30000)
            if OFF: pg.evaluate('(off)=>{for(const k of off)SB.LY[k]=false}', OFF)
            return pg
        sc = script()
        # 1. determinism
        pg = page()
        r = pg.evaluate("(sc)=>{const D=" + DIFF + ";const a=SB.playNow(sc),b=SB.playNow(sc);window._a=a;return{twice:D(a,b),end:a[a.length-1]}}", sc)
        a = pg.evaluate("()=>window._a"); pg.close()
        pg = page(); f = pg.evaluate("(sc)=>SB.playNow(sc)", sc); pg.close()
        pg = page()
        d = pg.evaluate("(sc)=>{SB.STICK.src='keys';document.getElementById('demo').click();for(let i=0;i<120*20;i++)SB.C.air!==undefined&&SB.step(1/120);return SB.playNow(sc)}", sc); pg.close()
        def diff(x, y):
            if len(x) != len(y): return {'steps': [len(x), len(y)], 'max': None}
            m = 0; at = -1
            for i in range(len(x)):
                for j in range(len(x[i])):
                    dd = abs(x[i][j] - y[i][j])
                    if dd > m: m = dd; at = i
            return {'steps': len(x), 'max': m, 'at': at}
        out['determinism'] = {'twice_same_page': r['twice'], 'fresh_page': diff(a, f), 'after_demo_reel': diff(a, d),
                              'final_state': r['end'], 'distance_m': sum(((a[i+1][0]-a[i][0])**2 + (a[i+1][2]-a[i][2])**2) ** .5 for i in range(len(a)-1))}
        # 2. live (the page's own loop, real time) against playback
        fake = """(()=>{let t0=null;const seq=%s;
          navigator.getGamepads=()=>{const now=performance.now();if(t0===null)return[{connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}];
            const t=(now-t0)/1000;let acc=0,cur=seq[seq.length-1];for(const s of seq){acc+=s[0];if(t<acc){cur=s;break}}
            const btn=Array.from({length:17},()=>({pressed:false,value:0}));btn[7]={pressed:!!cur[3],value:cur[3]?0.9:0};
            return[{connected:true,axes:[cur[1]*0.97+0.004*Math.sin(t*7),-cur[2]*0.97,0,0],buttons:btn}]};
          window.__padGo=()=>{t0=performance.now()};})();""" % json.dumps(SEGS)
        pg = page(raf=True, init=fake)
        pg.evaluate("()=>{SB.startRecord();window.__padGo();}")
        pg.wait_for_timeout(5000)
        pg.evaluate("()=>{const c=SB.controls,cam=SB.camera,t=c.target,dx=cam.position.x-t.x,dz=cam.position.z-t.z,a=Math.PI/3;cam.position.x=t.x+dx*Math.cos(a)-dz*Math.sin(a);cam.position.z=t.z+dx*Math.sin(a)+dz*Math.cos(a);c.update()}")
        pg.wait_for_timeout(5800)
        live = pg.evaluate("()=>{SB.stopRecord(false);const L=SB.STICK.last;return{sc:L.script,path:L.path}}")
        back = pg.evaluate("(sc)=>SB.playNow(sc)", live['sc'])
        cams = sorted(set(round(r[3], 3) for r in live['sc']['rows']))
        out['live_vs_playback'] = {'steps': len(live['sc']['rows']), 'camera_yaws_seen': cams[:2] + ['...'] + cams[-2:] if len(cams) > 4 else cams,
                                   'r2_steps': sum(1 for r in live['sc']['rows'] if r[2]), 'diff': diff(live['path'], back)}
        out['live_vs_playback']['last_rows'] = {'live': live['path'][-2:], 'play': back[-2:]}
        pg2 = page(); fresh = pg2.evaluate("(sc)=>SB.playNow(sc)", live['sc']); pg2.close()
        out['live_vs_playback']['diff_fresh_page'] = diff(live['path'], fresh)
        pg.close(); b.close()
    out['errors'] = errs
    print(json.dumps(out, indent=1))
    ok = all(v['max'] == 0 for v in [out['determinism']['twice_same_page'], out['determinism']['fresh_page'], out['determinism']['after_demo_reel'],
                                       out['live_vs_playback']['diff'], out['live_vs_playback']['diff_fresh_page']]) and not errs
    sys.exit(0 if ok else 1)
main()
