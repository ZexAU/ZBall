"""Headless runner for the motion sandbox.
usage: python3 run.py <html> tests Jog,Cuts,... [--off curves]  -> JSON results
       python3 run.py <html> eval '<js>'             -> runs JS after load, prints result
"""
import sys, json, os, threading, http.server, functools
from playwright.sync_api import sync_playwright

NM = './node_modules/three'
# --off LAYER[,LAYER]: switch sandbox layers off before the tests (e.g. --off curves)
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
        rel = u.split('three@0.160.0/')[1]
        return r.fulfill(path=os.path.join(NM, rel), content_type='application/javascript')
    if '127.0.0.1' in u: return r.continue_()
    return r.abort()

RUN_TESTS = r"""async ([names,off])=>{
  const SB=window.SB;SB.setPause(true);const out={};for(const k of off)SB.LY[k]=false;
  for(const n of names){
    SB.startTest(n);let k=0;
    while(SB.TEST.on&&k<120*200){SB.step(1/120);k++}
    const r=SB.TEST.result;
    out[n]={result:r?{entries:r.entries,failedReps:r.failedReps,byType:r.byType}:null,
      log:SB.PH.log.slice().reverse().map(e=>({t:+e.t.toFixed(2),type:e.type,val:e.val,msg:e.msg,rep:e.rep}))};
  }
  return out}"""

def main():
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
        errs = []
        def page():
            pg = b.new_page(viewport={'width': 1000, 'height': 700})
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: errs.append('console: ' + m.text) if m.type == 'error' and 'ERR_FAILED' not in m.text else None)
            pg.route('**/*', route)
            pg.add_init_script('window.requestAnimationFrame=()=>0;')
            pg.goto(url); pg.wait_for_function('window.SB', timeout=30000)
            return pg
        if sys.argv[2] == 'tests':   # each test on a fresh page, so earlier tests can't change the result
            res = {}
            for n in sys.argv[3].split(','):
                pg = page(); res.update(pg.evaluate(RUN_TESTS, [[n], OFF])); pg.close()
        else:
            res = page().evaluate(sys.argv[3])
        print(json.dumps({'errors': errs, 'res': res}, indent=1))
        b.close()
main()
