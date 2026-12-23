// strips.js: strips drawn by the game itself, lookStill 0 (top) over 1 (below), the same moment.
//   node strips.js ROOT OUTDIR check SIDE GAP SCRIPT(still|in)     a staged check ball, a person's man in front
//   node strips.js ROOT OUTDIR catch SEED NTH OPEN(0|1)            the NTH catch made standing (under 1 m/s, over 60 deg off the rim; OPEN 1: nobody within 4 m) in a 2v2 bot game
'use strict';
const path = require('path'), fs = require('fs'), [ROOT, OUT, KIND, A, B, C] = process.argv.slice(2);
const { open, launch } = require(path.resolve(ROOT, 'tools/page'));
const W = 210, H = 300, TILES = 9, STEP = 8;   // 8 physics steps = 0.067 s a tile
const code = (on, at) => `(() => { let s = ${KIND === 'catch' ? A : 131} >>> 0; const own = Math.random, game = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; Math.random = game;
  gameMenu.stopBackdrop(); gameMenu.close(); P.rulesMode = 'half'; P.oppIQ = 100; P.explore = 0; P.lookStill = ${KIND === 'catch' ? 0 : on}; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true);
  for (const p of players) if (p.bot) p.bot.iqSpec = 100;
  const Z = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, c = document.createElement('canvas'); c.width = ${W * TILES}; c.height = ${H}; const x = c.getContext('2d');
  renderer.setPixelRatio(1); renderer.setSize(${W}, ${H}); const cam = new THREE.PerspectiveCamera(36, ${W / H}, 0.1, 100); let eye = null, t0 = 0, p0 = null, who = null, pad = Z, n = 0;
  const draw = (paint) => { const RS = renderState(1, 1 / 60); Math.random = own; let hp = playerHandPos(RS.pp, player.rotation.y, RS.bp); if (!ctl.pending) hp = reachHandMarker('you', hp); handMesh.position.set(hp.x, hp.y, hp.z); drawSkeletons(RS.pp, player.rotation.y);
    if (paint >= 0) { const p = playerBody.translation(), G = who.bot.got; cam.position.set(eye.x, 1.7, eye.z); cam.lookAt(p0.x, 1.0, p0.z); const hide = players.filter(o => Math.hypot(fivePos(o).x - eye.x, fivePos(o).z - eye.z) < 3.2).map(o => [o.skel.g, o.skel.g.visible]); for (const [o] of hide) o.visible = false; renderer.render(scene, cam); for (const [o, v] of hide) o.visible = v;
      x.drawImage(renderer.domElement, ${W} * paint, 0, ${W}, ${H}); x.fillStyle = G && G.wait ? '#fff' : '#7dffb2'; x.font = '13px sans-serif'; const P1 = playerBody.translation(); x.fillText('+' + (simTime - t0).toFixed(2) + ' s ' + (G && G.wait ? 'looks' : (ctl.pending ? ctl.pending.kind : ctl.state)), ${W} * paint + 5, 16); x.fillText('moved ' + Math.hypot(P1.x - p0.x, P1.z - p0.z).toFixed(2) + ' m', ${W} * paint + 5, 32); } Math.random = game; };
  const start = m => { who = m; const p = playerBody.translation(), H0 = HOOPS[0], a = Math.atan2(H0.x - p.x, H0.z - p.z) + Math.PI / 2; p0 = { x: p.x, z: p.z }; t0 = simTime; eye = { x: p.x + Math.sin(a) * 4.6, z: p.z + Math.cos(a) * 4.6 }; };
  let go = false, steps = 0, hit = -1, nth = 0;
  ${KIND === 'check' ? `const T = '${A === 'blue' ? 'home' : 'away'}', me = players.find(p => p.id === (T === 'home' ? 'away1' : 'home1')); me.ctrl = 'pad';
  const pl0 = rulesPlaceYou; rulesPlaceYou = function (a, H, kind) { pl0.apply(this, arguments); if (go || !/^Check ball/.test(kind) || CTX.att.team !== T) return; const p = playerBody.translation(), y = defBody.translation().y, l = Math.hypot(H.x - p.x, H.z - p.z), q = { x: p.x + (H.x - p.x) / l * ${B}, y, z: p.z + (H.z - p.z) / l * ${B} }; defBody.setTranslation(q, true); defBody.setNextKinematicTranslation(q); start(CTX.att); go = true; };
  rulesDead(T, 'staged', 'check'); while (!go && steps++ < 1200) { window.__demo.play(1, Z); if (steps % 2 === 0) draw(-1); }
  const stick = () => { const p = playerBody.translation(), d = fivePos(me); return '${C}' === 'in' ? { ...Z, ...botStick(p.x - d.x, p.z - d.z) } : Z; };`
  : `const PASS = ['Chest pass', 'Bounce pass', 'Lob'], stick = () => Z; let src = null; const ang = a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) * 180 / Math.PI;
  while (!go && steps < 120 * 500) { const st0 = ctl.state; if (st0 === 'free') src = loose.src; window.__demo.play(1, Z); steps++; if (${at} !== null && steps > ${at} - 60 && steps % 2 === 0) draw(-1);
    if (${at} === null) { if (st0 === 'free' && ctl.state === 'held' && PASS.includes(src) && Math.hypot(pl.vx, pl.vz) < 1 && CTX.att.bot) { const p = playerBody.translation(), o = ang(Math.atan2(HOOPS[0].x - p.x, HOOPS[0].z - p.z) - pl.yaw); if (o > 60 && !guardedFrom() === !!${C}) { window.__demo.play(1, Z); if (CTX.att.bot.got && CTX.att.bot.got.wait && CTX.att.bot.got.ready - simTime > 0.1 && ++nth >= ${B}) return JSON.stringify({ at: steps }); steps++; } } }
    else if (steps === ${at}) { P.lookStill = ${on}; start(CTX.att); go = true; } }
  if (!go) return JSON.stringify({ at: null });`}
  for (let i = 0; i < ${TILES}; i++) { draw(i); for (let k = 0; k < ${STEP}; k++) { window.__demo.play(1, stick()); if (k % 2) draw(-1); } }
  return JSON.stringify({ img: c.toDataURL('image/png') }); })()`;
(async () => {
  const b = await launch(), run = async (on, at) => { const { page } = await open(b, path.resolve(ROOT), { freeze: true, noTitle: true }); const r = JSON.parse(await page.evaluate(code(on, at))); await page.close(); return r; };
  let at = null; if (KIND === 'catch') { at = (await run(0, null)).at; if (at === null) { console.log('no such catch'); await b.close(); return; } }
  const r = [await run(0, at), await run(1, at)]; fs.mkdirSync(OUT, { recursive: true });
  r.forEach((o, i) => fs.writeFileSync(path.join(OUT, `${KIND}-${A}-${B}-${C}-${i ? 'on' : 'off'}.png`), Buffer.from(o.img.split(',')[1], 'base64'))); await b.close(); console.log(KIND, A, B, C, at);
})().catch(e => { console.error(e); process.exit(1); });
