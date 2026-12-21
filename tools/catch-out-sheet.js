// catch-out-sheet.js (M169): passes to a team-mate as strips, catchHandsOut off above on, from the passer's first picture of the wind-up to just after the catch.
//   node tools/catch-out-sheet.js OUTDIR [--size 5|2] [--seed 1] [--secs 90] [--n 10]
// The same seeded game is played twice, with catchHandsOut 0 and 1 (the switch draws only: both games are the same, the tool says so by a sum of every place), and the frames of each pass are drawn
// close up from the side of the ball's way, a frame every 1/30 s, the other men hidden. Each strip's label: when from the passer's beginning, whether his hands are out (on), and once he has it.
// The n strips are picked to cover short and long passes, a man running and standing, and a shot off the catch, as the game has them. Writes OUTDIR/catch-out-<size>v-<k>.png and prints a line each.
'use strict';
const { open, launch, ROOT } = require('./page'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, OUT = args[0], SIZE = +arg('--size', 5), SEED = +arg('--seed', 1), SECS = +arg('--secs', 90), N = +arg('--n', 10);
const GAME = (on) => `(() => { const TW = 150, TH = 210; let s = ${SEED} >>> 0; const game = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, own = Math.random; Math.random = game;
  P.catchHandsOut = ${on};
  gameMenu.stopBackdrop(); gameMenu.close(); ${SIZE === 5 ? 'fiveWatch();' : "P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true);"}
  renderer.setPixelRatio(1); renderer.setSize(TW, TH); const cam = new THREE.PerspectiveCamera(34, TW / TH, 0.1, 100), pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, out = []; let f = null, sum = 0, outAt = null;
  const so = skelOut; skelOut = (...a) => { const r = so(...a); if (r && outAt === null) outAt = simTime; return r; };
  const has = () => ctl.state === 'held' || ctl.state === 'dribble' ? CTX.att : ctl.state === 'mate' ? CTX.off : null;
  for (let k = 0; k < ${SECS} * 60; k++) {
    for (let i = 0; i < 2; i++) { window.__demo.play(1, pad); const b = ballBody.translation(); sum = (sum * 0.999983 + b.x * 3 + b.y * 5 + b.z * 7) % 1e6; }
    const pd = ctl.pending, pass = pd && !pd.finish && pd.kind !== 'shot' && pd.target === 'mate' && P.mateOn && !rules.inbound;
    if (!f && pass) { const a = fivePos(CTX.att), q = fivePos(CTX.off), v = fiveVel(CTX.off); f = { p: CTX.off, from: CTX.att, t0: simTime - pd.t, kind: pd.kind, d: Math.hypot(q.x - a.x, q.z - a.z), sp: Math.hypot(v.vx || 0, v.vz || 0), b: { x: a.x, z: a.z }, n: 0, tiles: [], c: null, out: null, shot: false }; outAt = null; }
    const RS = renderState(1, 1 / 60); Math.random = own; { let hp = playerHandPos(RS.pp, player.rotation.y, RS.bp); if (!ctl.pending) hp = reachHandMarker('you', hp); handMesh.position.set(hp.x, hp.y, hp.z); } drawSkeletons(RS.pp, player.rotation.y); Math.random = game;
    if (!f) continue;
    if (f.out === null && outAt !== null) f.out = outAt - f.t0;
    if (f.c === null && has() === f.p) f.c = f.n;
    if (f.c === null && !pass && has() && has() !== f.p) { f = null; continue; }
    if (f.c !== null && ctl.pending && ctl.pending.kind === 'shot') f.shot = true;
    if (f.n % 2 === 0) { Math.random = own; const t = fivePos(f.p), a = Math.atan2(f.b.x - t.x, f.b.z - t.z) + Math.PI / 2, e = f.e = f.e || { x: Math.sin(a) * 4.2, z: Math.cos(a) * 4.2 }, up = fiveHigh(f.p);
      cam.aspect = TW / TH; cam.updateProjectionMatrix(); cam.position.set(t.x + e.x, 1.6 + up, t.z + e.z); cam.lookAt(t.x, 1.15 + up, t.z);
      const hide = players.filter(o => o !== f.p).map(o => [o.skel.g, o.skel.g.visible]); for (const [o] of hide) o.visible = false; renderer.render(scene, cam); for (const [o, v] of hide) o.visible = v;
      const T = document.createElement('canvas'); T.width = TW; T.height = TH; const x = T.getContext('2d'); x.drawImage(renderer.domElement, 0, 0, TW, TH); x.font = '12px sans-serif';
      const tt = simTime - f.t0; x.fillStyle = f.c !== null ? '#7dffb2' : outAt !== null ? '#ffd23f' : '#fff'; x.fillText('+' + tt.toFixed(2) + ' s' + (f.c !== null ? ' has it' : outAt !== null ? ' out' : ''), 4, 14); f.tiles.push(T); Math.random = game; }
    f.n++;
    if ((f.c !== null && f.n - f.c >= 8) || f.n > 150) { if (f.c !== null) { const C = document.createElement('canvas'); C.width = TW * f.tiles.length; C.height = TH; f.tiles.forEach((T, i) => C.getContext('2d').drawImage(T, TW * i, 0)); out.push({ t0: +f.t0.toFixed(3), id: f.p.id, from: f.from.id, kind: f.kind, d: f.d, sp: f.sp, shot: f.shot, tc: f.c / 60, out: f.out, img: C.toDataURL('image/png') }); } f = null; }
  }
  return JSON.stringify({ out, sum }); })()`;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await launch(), R = [];
  for (const on of [0, 1]) { const { page, errors } = await open(b, ROOT, { freeze: true, noTitle: true }); R.push(JSON.parse(await page.evaluate(GAME(on)))); await page.close(); if (errors.length) console.log('errors', errors.slice(0, 3)); }
  console.log(`${SIZE}v${SIZE} seed ${SEED}: the game off ${R[0].sum.toFixed(6)}, on ${R[1].sum.toFixed(6)}: ${R[0].sum === R[1].sum ? 'the same' : 'NOT the same'}; ${R[1].out.length} passes caught`);
  // pick: short and long, running and standing, a shot off the catch; then the rest in order
  const L = R[1].out, pick = [], add = x => { if (x && !pick.includes(x) && pick.length < N) pick.push(x); };
  const by = (f, s) => L.filter(f).sort(s);
  for (let i = 0; i < 3; i++) { add(by(x => x.shot, (a, c) => a.t0 - c.t0)[i]); add(by(x => x.d < 4, (a, c) => a.d - c.d)[i]); add(by(x => x.d > 7, (a, c) => c.d - a.d)[i]); add(by(x => x.sp < 0.5, (a, c) => a.sp - c.sp)[i]); add(by(x => x.sp > 3, (a, c) => c.sp - a.sp)[i]); }
  for (const x of L) add(x);
  const { page } = await open(b, ROOT, { freeze: true, noTitle: true });
  for (const [i, x] of pick.entries()) {
    const off = R[0].out.find(o => o.t0 === x.t0 && o.id === x.id);
    const png = await page.evaluate(async ([a, c]) => { const im = s => new Promise(r => { const g = new Image(); g.onload = () => r(g); g.src = s; }), A = await im(a), B = c ? await im(c) : null, C = document.createElement('canvas'); C.width = Math.max(A.width, B ? B.width : 0); C.height = A.height * 2 + 6; const g = C.getContext('2d'); g.fillStyle = '#222'; g.fillRect(0, 0, C.width, C.height); if (B) g.drawImage(B, 0, 0); g.drawImage(A, 0, A.height + 6); return C.toDataURL('image/png').split(',')[1]; }, [x.img, off && off.img]);
    const f = path.join(OUT, `catch-out-${SIZE}v-${i + 1}.png`); fs.writeFileSync(f, Buffer.from(png, 'base64'));
    console.log(`  ${path.basename(f)}: ${x.from} -> ${x.id} ${x.kind} at ${x.t0.toFixed(2)} s, ${x.d.toFixed(1)} m, receiver ${x.sp.toFixed(1)} m/s, hands out ${x.out === null ? '-' : '+' + x.out.toFixed(3) + ' s'}, has it +${x.tc.toFixed(2)} s${x.shot ? ', shot off the catch' : ''} (top: off; bottom: on)`);
  }
  await b.close();
})();
