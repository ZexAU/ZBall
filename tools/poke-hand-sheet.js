// poke-hand-sheet.js (M155): pokes of a bot game as strips, a frame every 1/30 s: the hand on its way, on the ball, and 0.13 s on. Everybody but the man who pokes and the dribbler is hidden. --miss: hands that went and did not get there.
//   node tools/poke-hand-sheet.js OUTDIR [--size 2] [--seed 1] [--secs 200] [--n 5] [--miss] [--set pokeHand=0]
//   node tools/poke-hand-sheet.js OUTDIR --staged       a dribble on the spot, the man 1.0 m off in front of the ball, and the same with him on the far side
'use strict';
const { open, launch, ROOT } = require('./page'), TS = require('./test-settings'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, OUT = args[0], SEED = +arg('--seed', 1), SECS = +arg('--secs', 200), N = +arg('--n', 5), SIZE = +arg('--size', 2), MISS = args.includes('--miss'), SET = TS.fromArgs(args).settings;
const COMMON = `const W = 230, H = 260, TILES = 12; let s = ${SEED} >>> 0; const game = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, own = Math.random; Math.random = game;
    ${TS.applyJs(SET)} gameMenu.stopBackdrop(); gameMenu.close();
    const cam = new THREE.PerspectiveCamera(34, W / H, 0.1, 100), pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, out = []; let a0 = 0;
    const size = () => { renderer.setPixelRatio(1); renderer.setSize(W, H); };
    const draw = () => { const RS = renderState(1, 1 / 60); Math.random = own; { let hp = playerHandPos(RS.pp, player.rotation.y, RS.bp); if (!ctl.pending) hp = reachHandMarker('you', hp); handMesh.position.set(hp.x, hp.y, hp.z); } drawSkeletons(RS.pp, player.rotation.y); if (typeof drawHelp === 'function') drawHelp(1); if (five()) fiveDraw(1); Math.random = game; };
    const tile = (txt, who, man) => { Math.random = own; const c = document.createElement('canvas'); c.width = W; c.height = H; const p = fivePos(who), q0 = ballBody.translation(), cx = (p.x + q0.x) / 2, cz = (p.z + q0.z) / 2; cam.position.set(cx + Math.sin(a0) * 3.6, 1.6, cz + Math.cos(a0) * 3.6); cam.lookAt(cx, 0.85, cz);
      const hide = players.filter(o => o !== who && o !== man && playerOn(o) && o.skel).map(o => [o.skel.g, o.skel.g.visible]); for (const [o] of hide) o.visible = false; renderer.render(scene, cam); for (const [o, v] of hide) o.visible = v;
      const x = c.getContext('2d'); x.drawImage(renderer.domElement, 0, 0, W, H); x.fillStyle = '#fff'; x.font = '12px sans-serif'; x.fillText(txt, 4, 14); Math.random = game; return c; };
    const strip = t => { const c = document.createElement('canvas'); c.width = W * t.length; c.height = H; t.forEach((o, i) => c.getContext('2d').drawImage(o, i * W, 0)); return c.toDataURL('image/png'); };
    let hit = null; { const kl = knockLoose; knockLoose = (v, w, o) => { if (w === 'defender poke') hit = { p: o.by, me: CTX.att, t: simTime, y: ballBody.translation().y }; return kl(v, w, o); }; }`;
const GAME = `(() => { ${COMMON}
    ${SIZE === 5 ? 'fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${SIZE}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`} size();
    const F = {}; let last = 0, take = null; const end = (id, kind, y) => { const f = F[id]; delete F[id]; if (f && f.t.length >= 6 && simTime - last > 3 && out.length < ${N}) { last = simTime; out.push({ t: simTime, who: id, man: f.man.id, end: kind, img: strip(f.t.slice(-TILES)) }); } };
    for (let k = 0; k < ${SECS} * 60 && out.length < ${N}; k++) { for (let i = 0; i < 2; i++) window.__demo.play(1, pad); draw(); if (hit) { take = hit; hit = null; }
      for (const p of players) { const D = p === CTX.dfn ? def : p.d.def, h = D.pk, on = ${SET.pokeHand === 0 ? '(D.pokeT > 0)' : '(h && simTime - h.t < 0.02 && h.go)'}, f = F[p.id], took = take && take.p === p;
        if (!on && !f) continue; const g = f || (F[p.id] = { t: [], man: CTX.att, quiet: 0 }); if (!f) { const q = fivePos(p), b = ballBody.translation(); a0 = Math.atan2(b.x - q.x, b.z - q.z) + Math.PI / 2; }
        if (k % 2 === 0) { const b = ballBody.translation(), q = fivePos(p); if (!g.a) g.a = Math.atan2(b.x - q.x, b.z - q.z) + Math.PI / 2; a0 = g.a; g.t.push(tile((took ? 'poked +' + (simTime - take.t).toFixed(2) : on ? 'hand goes' : 'misses') + ' ' + p.id + ', ball ' + b.y.toFixed(2), p, g.man)); }
        if (took) { if (simTime - take.t > 0.13) { ${MISS ? 'delete F[p.id];' : `end(p.id, 'poked, ball ' + take.y.toFixed(2) + ' m up');`} take = null; } }
        else if (!on && ++g.quiet > 8) { ${MISS ? `end(p.id, 'missed');` : 'delete F[p.id];'} } else if (on) g.quiet = 0; } if (take && simTime - take.t > 0.3) take = null; }
    return JSON.stringify(out); })()`;
const STAGED = far => `(() => { ${COMMON} P.rulesMode = 'half'; P.gameMinutes = 30; P.shotClock = 0; P.closeGuard = 0; P.finishOn = false; teamSizeSet(1); H1.ctrl = 'pad'; A1.ctrl = 'bot'; A1.botDefends = false; defSetOn(true, true); size();
    const play = (n, u = {}) => { for (let i = 0; i < n; i++) window.__demo.play(1, { ...pad, ...u }); }, R = P.defPokeReach; P.defPokeReach = 0; window.__demo.rulesStart(); rules.inbound = null; play(5); const q = playerBody.translation(), t0 = defBody.translation(), sd = stepDefender; let at = { x: 12, z: 6 }, yaw = 0;
    stepDefender = dt => { def.yaw = yaw; sd(dt); def.vx = def.vz = 0; def.yaw = yaw; defBody.setNextKinematicTranslation({ x: at.x, y: t0.y, z: at.z }); };
    playerBody.setTranslation({ x: 5, y: q.y, z: 0 }, true); pl.vx = pl.vz = 0; defBody.setTranslation({ x: 12, y: t0.y, z: 6 }, true); ctl.state = 'free'; setState('held', 'staged'); rules.phase = 'live'; play(5); play(60, { y: 1 }); play(57);
    const place = () => { const b = ballBody.translation(), p = playerBody.translation(), a = Math.atan2(b.x - p.x, b.z - p.z) + ${far ? 'Math.PI' : 0}; at = { x: p.x + Math.sin(a), z: p.z + Math.cos(a) }; yaw = a + Math.PI; a0 = a + Math.PI / 2; defBody.setTranslation({ x: at.x, y: t0.y, z: at.z }, true); };
    for (let k = 0; k < 3; k++) { place(); play(70); } place(); play(2); P.defPokeReach = R; const T = []; let T0 = simTime; for (let k = 0; k < 24; k++) { play(${far ? 8 : 4}); draw(); if (T.length < TILES) T.push(tile((hit ? 'poked' : 'dribbles') + ' ' + (simTime - T0).toFixed(2) + ' s, ball ' + ballBody.translation().y.toFixed(2), CTX.dfn, CTX.att)); }
    return JSON.stringify([{ t: simTime, who: 'away1', man: 'home1', end: '${far ? 'far side' : 'in front of the ball'}: ' + (hit ? 'poked' : 'not poked'), img: strip(T) }]); })()`;
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); let n = 0;
  for (const js of args.includes('--staged') ? [STAGED(false), STAGED(true)] : [GAME]) { const b = await launch(), { page } = await open(b, ROOT, { freeze: true, noTitle: true }), r = JSON.parse(await page.evaluate(js)); await b.close();
    for (const o of r) { const f = path.join(OUT, (args.includes('--staged') ? 'staged-' : MISS ? 'miss-' : 'poke-') + ++n + '.png'); fs.writeFileSync(f, Buffer.from(o.img.split(',')[1], 'base64')); console.log(`${path.basename(f)}: ${o.who} at ${o.man}'s dribble, ${o.t.toFixed(2)} s: ${o.end}`); } }
})();
