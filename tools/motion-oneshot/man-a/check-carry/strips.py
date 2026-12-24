# strips.py PAGE.html OUT-FOLDER [THREE-FOLDER] : pass line 4. The men of the built page (build-page.js) in the game's full body, side and front, without and with the ball: a stand, a start, a jog, a stop. THREE-FOLDER: node_modules/three/build, if the page cannot reach the net
import asyncio, sys, re, os
from playwright.async_api import async_playwright
JS = '''async () => {
const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js'), W = 150, H = 210, N = 11;
const cv = document.createElement('canvas'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); R.setSize(W, H); const S = new THREE.Scene(); S.background = new THREE.Color('#e9e2d4'); S.add(new THREE.HemisphereLight('#ffffff', '#8a7a66', 2)); const sun = new THREE.DirectionalLight('#fff', 2.2); S.add(sun, sun.target);
const B = FullBody(THREE, { H: 1.9, color: '#5b8cf0' }), ball = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 14), new THREE.MeshStandardMaterial({ color: '#e2672c' })), floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: '#cda06c' })); floor.rotation.x = -Math.PI / 2; S.add(B.mesh, ball, floor);
const cam = new THREE.OrthographicCamera(-0.75, 0.75, 1.05, -1.05, 0.1, 60), out = {};
const P = { stand: [[[0, 0, 0], [.6, 0, 1], [1.9, 0, 0]], 3.6, .25], start: [[[0, 0, 0], [1.5, 0, 1]], 1.5, .1], jog: [[[0, 0, 0], [.6, 0, 1]], 3, .07], stop: [[[0, 0, 0], [.6, 0, 1], [2.6, 0, 0]], 2.6, .12], shuffle: [[[0, 0, 0], ...[...Array(9)].map((_, i) => [1.2 + i * .35, i % 2 ? -.55 : .55, 0])], 2, .1] };
for (const k in P) { const [plan, t0, d] = P[k], C = document.createElement('canvas'); C.width = W * N; C.height = H * men.length * 4; const g = C.getContext('2d'); let row = 0;
  for (const wb of [0, 1]) for (const M of men) { const m = M.make({}); if (!wb) { m.ballOf = null; m.ball = 0; } let q = -1, cur = [0, 0], from = [0, 0], T0 = -9; const F = [];
    for (let i = 0; i <= (t0 + d * N) * 120; i++) { const t = i / 120; while (q + 1 < plan.length && plan[q + 1][0] <= t + 1e-9) { q++; from = cur; T0 = plan[q][0]; } const u = Math.min(1, (t - T0) / .1); cur = [from[0] + (plan[q][1] - from[0]) * u, from[1] + (plan[q][2] - from[1]) * u]; const J = M.step(m, { x: cur[0], z: cur[1], low: false }, 1 / 120); const j = Math.round((t - t0) / d); if (j >= 0 && j < N && Math.abs(t - t0 - j * d) < 1 / 240) F.push({ J, b: m.ballOf && [m.ballOf.x, m.ballOf.y, m.ballOf.z], t }); }
    for (const v of ['side', 'front']) { F.forEach((f, j) => { const J = f.J; B.update(J); ball.visible = !!f.b; if (f.b) ball.position.set(...f.b); const hx = J.hipL.x - J.hipR.x, hz = J.hipL.z - J.hipR.z, l = Math.hypot(hx, hz), L = [hx / l, hz / l], A = [-L[1], L[0]], D = v === 'side' ? [-L[0], -L[1]] : A, c = J.pelvis; cam.position.set(c.x + D[0] * 20, 2.2, c.z + D[1] * 20); cam.lookAt(c.x, .95, c.z); sun.position.set(c.x + D[0] * 5 + A[0] * 3, 8, c.z + D[1] * 5 + A[1] * 3); sun.target.position.set(c.x, 1, c.z); sun.target.updateMatrixWorld(); R.render(S, cam); g.drawImage(cv, j * W, row * H); if (v === 'side') { g.fillStyle = '#333'; g.font = '12px sans-serif'; g.fillText(f.t.toFixed(2), j * W + 4, row * H + 14); } }); g.fillStyle = '#a00'; g.font = 'bold 14px sans-serif'; g.fillText((NAMES[men.indexOf(M)] || '') + (wb ? ', ball' : ''), 40, row * H + 14); row++; } }
  out[k] = C.toDataURL('image/jpeg', .85); }
return out; }'''
async def main():
    page, folder = sys.argv[1], sys.argv[2]; os.makedirs(folder, exist_ok=True); h = open(page, encoding='utf8').read()
    scripts = [s for s in re.findall(r'<script>([\s\S]*?)</script>', h)]
    open(folder + '/_p.html', 'w', encoding='utf8').write('<!DOCTYPE html><meta charset=utf-8><body><script>' + '</script><script>'.join(scripts) + '</script><script>const NAMES = ["A6", "way one", "way two"];</script>')
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); pg = await b.new_page(); pg.on('pageerror', lambda e: print('ERR', str(e)[:300]))
        if len(sys.argv) > 3:
            async def give(r): await r.fulfill(path=sys.argv[3] + '/' + r.request.url.split('/')[-1], content_type='text/javascript', headers={'access-control-allow-origin': '*'})
            await pg.route('**/three*.js', give)
        await pg.goto('file://' + os.path.abspath(folder) + '/_p.html'); out = await pg.evaluate(JS); import base64
        for k, v in out.items(): open(f'{folder}/{k}.jpg', 'wb').write(base64.b64decode(v.split(',')[1]))
        await b.close(); os.remove(folder + '/_p.html')
asyncio.run(main())
