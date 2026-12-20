// loose-hands-sheet.js (M158): loose dribbles that a hand got to, as strips: a frame every 1/30 s up to the hand on the ball and 0.2 s on. Everybody but the man who gets it and the one who lost it is hidden.
//   node tools/loose-hands-sheet.js OUTDIR [--size 5] [--seed 1] [--secs 200] [--n 5]
'use strict';
const { open, launch, ROOT } = require('./page'), TS = require('./test-settings'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, OUT = args[0], SEED = +arg('--seed', 1), SECS = +arg('--secs', 200), N = +arg('--n', 5), SIZE = +arg('--size', 5), SET = TS.fromArgs(args).settings;
(async () => {
  const b = await launch(), { page } = await open(b, ROOT, { freeze: true, noTitle: true });
  const r = JSON.parse(await page.evaluate(`(() => { const W = 230, H = 260, TILES = 12, RING = 3; let s = ${SEED} >>> 0; const game = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, own = Math.random; Math.random = game;
    ${TS.applyJs(SET)}
    gameMenu.stopBackdrop(); gameMenu.close(); ${SIZE === 5 ? 'fiveWatch();' : "P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true);"}
    renderer.setPixelRatio(1); renderer.setSize(W, H); const cam = new THREE.PerspectiveCamera(34, W / H, 0.1, 100), pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, out = []; let f = null, last = 0, a0 = 0, want = 0;
    const tile = (X, txt, who, man) => { Math.random = own; const p = fivePos(who), m = fivePos(man), q0 = ballBody.translation(), cx = (p.x + q0.x) / 2, cz = (p.z + q0.z) / 2, e = { x: cx + Math.sin(a0) * 3.6, z: cz + Math.cos(a0) * 3.6 };
      cam.position.set(e.x, 1.6, e.z); cam.lookAt(cx, 0.85, cz); const hide = players.filter(o => o !== who && o !== man && playerOn(o) && o.skel).map(o => [o.skel.g, o.skel.g.visible]); for (const [o] of hide) o.visible = false;
      renderer.render(scene, cam); for (const [o, v] of hide) o.visible = v; const x = f.c.getContext('2d'); x.drawImage(renderer.domElement, X, 0, W, H); x.fillStyle = '#fff'; x.font = '12px sans-serif'; x.fillText(txt, X + 4, 14); Math.random = game; };
    let took = null; { const lt = looseTake; looseTake = (p, sd) => { took = { p, me: LOOSE.me, t: simTime, after: simTime - LOOSE.t0, sd }; return lt(p, sd); }; }
    // the last second before a hand has it, a tile every 1/30 s, and 0.2 s after: every loose ball is filmed on the man who may get it (the nearest), and kept only if it was him
    for (let k = 0; k < ${SECS} * 60 && out.length < ${N}; k++) { for (let i = 0; i < 2; i++) window.__demo.play(1, pad); const RS = renderState(1, 1 / 60); Math.random = own; { let hp = playerHandPos(RS.pp, player.rotation.y, RS.bp); if (!ctl.pending) hp = reachHandMarker('you', hp); handMesh.position.set(hp.x, hp.y, hp.z); } drawSkeletons(RS.pp, player.rotation.y); if (typeof drawHelp === 'function') drawHelp(1); if (five()) fiveDraw(1); Math.random = game;
      if (looseOn() || took) { const b = ballBody.translation(), far = p => { const t = fivePos(p); return Math.hypot(t.x - b.x, t.z - b.z); }; f = f || { t: [] };
        const who = took ? took.p : looseMen().reduce((a, q) => far(q) < far(a) ? q : a), m = took ? took.me : LOOSE.me, man = m !== who ? m : looseMen().filter(q => q !== who).reduce((a, q) => far(q) < far(a) ? q : a);
        if (k % 2 === 0) { const p = fivePos(who); if (f.who !== who) { f.who = who; a0 = Math.atan2(b.x - p.x, b.z - p.z) + Math.PI / 2; } const c = document.createElement('canvas'); c.width = W; c.height = H; const g = f; f = { c }; tile(0, (took && simTime - took.t > 0.001 ? 'has it' : '+' + (simTime - LOOSE.t0).toFixed(2)) + ' ' + who.id + ', ball ' + b.y.toFixed(2) + ' m up', who, man); f = g; f.t.push({ c, who }); }
        if (took && simTime - took.t > 0.2) { const t = f.t.filter((o, i, a) => a.slice(i).every(q => q.who === took.p)).slice(-TILES); if (t.length >= 8 && simTime - last > 3) { last = simTime; const c = document.createElement('canvas'); c.width = W * TILES; c.height = H; t.forEach((o, i) => c.getContext('2d').drawImage(o.c, i * W, 0)); out.push({ t: took.t, who: took.p.id, man: took.me.id, end: took.after.toFixed(2) + ' s, ' + (took.p === took.me ? 'himself' : took.p.team === took.me.team ? 'a team-mate' : 'the other team'), img: c.toDataURL('image/png') }); } f = null; took = null; } }
      else f = null; }
    return JSON.stringify(out); })()`)); await b.close(); fs.mkdirSync(OUT, { recursive: true });
  r.forEach((o, i) => { fs.writeFileSync(path.join(OUT, 'hand-' + (i + 1) + '.png'), Buffer.from(o.img.split(',')[1], 'base64')); console.log(`${i + 1}: ${o.who} has the ball ${o.man} lost, at ${o.t.toFixed(2)} s: ${o.end}`); });
})();
