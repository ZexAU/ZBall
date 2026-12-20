// dribble-touch-sheet.js (M153): dribbles that came off a man, as strips: the ball, the dribbler and the man, a frame every 1/30 s from two before the touch.
//   node tools/dribble-touch-sheet.js OUTDIR [--size 5] [--seed 1] [--secs 200] [--n 5] [--set dribbleTouch=1]
'use strict';
const { open, launch, ROOT } = require('./page'), TS = require('./test-settings'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, OUT = args[0], SEED = +arg('--seed', 1), SECS = +arg('--secs', 200), N = +arg('--n', 5), SIZE = +arg('--size', 5), SET = TS.fromArgs(args).settings;
(async () => {
  const b = await launch(), { page } = await open(b, ROOT, { freeze: true, noTitle: true });
  const r = JSON.parse(await page.evaluate(`(() => { const W = 230, H = 260, TILES = 12, RING = 3; let s = ${SEED} >>> 0; const game = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, own = Math.random; Math.random = game;
    ${TS.applyJs(SET)}
    gameMenu.stopBackdrop(); gameMenu.close(); ${SIZE === 5 ? 'fiveWatch();' : "P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true);"}
    renderer.setPixelRatio(1); renderer.setSize(W, H); const cam = new THREE.PerspectiveCamera(34, W / H, 0.1, 100), pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, out = []; let f = null, last = 0, a0 = 0, want = 0;
    const tile = (X, txt, who, man) => { Math.random = own; const p = fivePos(who), m = fivePos(man), cx = (p.x + m.x) / 2, cz = (p.z + m.z) / 2, e = { x: cx + Math.sin(a0) * 4.6, z: cz + Math.cos(a0) * 4.6 };
      cam.position.set(e.x, 1.6, e.z); cam.lookAt(cx, 0.85, cz); const hide = players.filter(o => o !== who && o !== man && playerOn(o) && o.skel).map(o => [o.skel.g, o.skel.g.visible]); for (const [o] of hide) o.visible = false;
      renderer.render(scene, cam); for (const [o, v] of hide) o.visible = v; const x = f.c.getContext('2d'); x.drawImage(renderer.domElement, X, 0, W, H); x.fillStyle = '#fff'; x.font = '12px sans-serif'; x.fillText(txt, X + 4, 14); Math.random = game; };
    for (let k = 0; k < ${SECS} * 60 && out.length < ${N}; k++) { const was = ctl.hit; for (let i = 0; i < 2; i++) window.__demo.play(1, pad); const RS = renderState(1, 1 / 60); Math.random = own; { let hp = playerHandPos(RS.pp, player.rotation.y, RS.bp); if (!ctl.pending) hp = reachHandMarker('you', hp); handMesh.position.set(hp.x, hp.y, hp.z); drawFinishArm(RS.pp, player.rotation.y, hp); } drawSkeletons(RS.pp, player.rotation.y); Math.random = game;
      if (!f && ctl.hit && !was && simTime - last > 4) { const who = CTX.att, man = players.find(q => q.id === ctl.hitBy), p = fivePos(who), m = fivePos(man); a0 = Math.atan2(m.x - p.x, m.z - p.z) + Math.PI / 2; f = { who, man, n: 0, t0: simTime, end: null, c: document.createElement('canvas') }; f.c.width = W * TILES; f.c.height = H; last = simTime; }
      if (!f) continue; if (!f.end && !ctl.hit) f.end = ctl.state === 'dribble' ? 'kept' : 'loose'; if (f.n % 2 === 0) { const q = ballBody.translation(), t = fivePos(f.man); tile(W * f.n / 2, '+' + (f.n / 60).toFixed(2) + ' ' + (f.end || 'off him') + ', ' + Math.hypot(q.x - t.x, q.z - t.z).toFixed(2) + ' m', f.who, f.man); }
      if (++f.n >= TILES * 2) { const kept = f.end === 'kept'; if (out.filter(o => o.end === f.end).length < Math.ceil(${N} / 2)) out.push({ t: f.t0, who: f.who.id, man: f.man.id, end: f.end, img: f.c.toDataURL('image/png') }); f = null; } }
    return JSON.stringify(out); })()`)); await b.close(); fs.mkdirSync(OUT, { recursive: true });
  r.forEach((o, i) => { fs.writeFileSync(path.join(OUT, 'touch-' + (i + 1) + '.png'), Buffer.from(o.img.split(',')[1], 'base64')); console.log(`${i + 1}: ${o.who} off ${o.man} at ${o.t.toFixed(2)} s: ${o.end}`); });
})();
