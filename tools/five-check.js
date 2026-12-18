// five-check.js: the 5v5 first cut (M33, src/five.js) in the browser.
//
//   node tools/five-check.js same [--set k=v,...]  one program: the first 60 s of game clock of a Watch 5v5 game, same seed, give the same
//                                     shot list (time, shooter, result) in the headless sim and in the browser page (both stepped
//                                     by window.__demo.play, the frame loop's control and physics)
//   node tools/five-check.js watch    the browser's own frame loop: Tools > Watch 5v5 (its menu row's action) with a 2-minute
//                                     clock at 4x, until the final horn; ten players on the floor, no page errors, screenshots at
//                                     tip-off, a half-court set and a shot (mediator/evidence/m33-*.png)
//   node tools/five-check.js draw [--set k=v] [--secs 60]   (M90) a seeded Watch 5v5 in the page, every drawn frame: each of the ten is drawn exactly once, where his
//                                     body is, in his own team's kit and his own head shade, no head cap showing, pelvis not under 20% of height below his standing
//                                     hips (M52's line); counts, and a contact sheet of 8 moments in mediator/evidence/m90-sheet.jpg
// CHROMIUM_PATH picks the browser, as for the other tools.
'use strict';
const path = require('path');
const { open, launch, ROOT } = require('./page');

// --set key=value,...: tuning values set in both before the game (e.g. keepAfterMake=1,holdCount=held)
const SETARG = (() => { const i = process.argv.indexOf('--set'); return i > 0 ? Object.fromEntries(process.argv[i + 1].split(',').map(kv => { const [k, v] = kv.split('='); return [k, isNaN(Number(v)) ? v : Number(v)]; })) : {}; })();
const SAME = `(() => {
  Object.assign(P, ${JSON.stringify(SETARG)});
  P.fiveOn = 1; fiveWatch(); __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, g0 = rules.game;
  let n = 0;
  while (g0 - rules.game < 60 && rules.phase !== 'over' && n < 120 * 600) { D.play(12, pad); n += 12; }
  return JSON.stringify({ clock: +(g0 - rules.game).toFixed(3), sim: +simTime.toFixed(4), onFloor: players.filter(playerOn).length,
    shots: STATS.shots.map(s => [+s.t.toFixed(4), s.player, s.made ? 1 : 0]) });
})()`;

async function same() {
  const { createContext } = require('../sim/context');
  const g = await createContext({ seed: 12345 });
  const node = JSON.parse(await g.run(SAME));
  const browser = await launch();
  const { page, errors } = await open(browser, ROOT, { freeze: true });
  const web = JSON.parse(await page.evaluate(SAME));
  await browser.close();
  const bad = errors.filter(e => !/Failed to load resource/.test(e));
  console.log('Headless: ' + node.shots.length + ' shots in ' + node.clock + ' s of game clock (' + node.sim + ' s of sim time), ' + node.onFloor + ' players on the floor');
  console.log('Browser:  ' + web.shots.length + ' shots in ' + web.clock + ' s of game clock (' + web.sim + ' s of sim time), ' + web.onFloor + ' players on the floor');
  for (let i = 0; i < Math.max(node.shots.length, web.shots.length); i++) {
    const a = node.shots[i], b = web.shots[i], same = JSON.stringify(a) === JSON.stringify(b);
    console.log('  ' + String(i + 1).padStart(2) + '  headless ' + JSON.stringify(a || null).padEnd(30) + ' browser ' + JSON.stringify(b || null) + (same ? '' : '   DIFFERENT'));
  }
  const ok = JSON.stringify(node) === JSON.stringify(web) && !bad.length;
  if (bad.length) console.log('Page errors:\n' + bad.join('\n'));
  console.log(ok ? 'Same: the headless sim and the browser page play the same 5v5 game.' : 'NOT the same.');
  if (!ok) process.exitCode = 1;
}

async function watch() {
  const browser = await launch();
  const { page, errors } = await open(browser, ROOT, { freeze: false });
  const ev = path.join(ROOT, 'mediator', 'evidence');
  require('fs').mkdirSync(ev, { recursive: true });
  // the /test/ build turns the switch on at deploy time; here it is set in the page. Then the Tools row's own action.
  await page.evaluate(() => { P.fiveOn = 1; P.gameMinutes = 2; const row = fiveRow()[0]; (row.action || row.sub()[0].action)(); watch.speed = 4; });
  const state = () => page.evaluate(() => ({ clock: rules.game, phase: rules.phase, sim: simTime, on: players.filter(playerOn).length,
    drawn: players.filter(p => playerOn(p) && p.skel && p.skel.g.visible).length, held: ctl.state, shot: !!(track && track.kind === 'shot'),
    bx: ballBody.translation().x, half: Math.abs(ballBody.translation().x) > 6, five: five(), score: [rules.box.home.pts, rules.box.away.pts] }));
  const shots = { tip: null, set: null, shot: null }, t0 = Date.now(), seen = [];
  let s = await state();
  while (s.phase !== 'over' && Date.now() - t0 < 20 * 60 * 1000) {
    if (!shots.tip && s.sim > 1) { await page.screenshot({ path: path.join(ev, 'm33-tipoff.png') }); shots.tip = s; }
    else if (!shots.set && s.sim > 15 && s.half && (s.held === 'held' || s.held === 'dribble' || s.held === 'mate')) { await page.screenshot({ path: path.join(ev, 'm33-halfcourt.png') }); shots.set = s; }
    else if (!shots.shot && s.shot) { await page.screenshot({ path: path.join(ev, 'm33-shot.png') }); shots.shot = s; }
    seen.push(s.on);
    await page.waitForTimeout(150);
    s = await state();
  }
  await page.screenshot({ path: path.join(ev, 'm33-final.png') });
  await browser.close();
  const bad = errors.filter(e => !/Failed to load resource/.test(e));
  console.log('Final: phase ' + s.phase + ', game clock ' + s.clock.toFixed(1) + ' s left, score ' + s.score.join(' to ') + ', ' + s.sim.toFixed(1) + ' s of sim time in ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s real');
  console.log('Players on the floor while watching: min ' + Math.min(...seen) + ', max ' + Math.max(...seen) + ' (' + seen.length + ' samples); drawn at the end ' + s.drawn);
  for (const [k, v] of Object.entries(shots)) console.log('Screenshot ' + k + ': ' + (v ? 'at sim ' + v.sim.toFixed(1) + ' s, clock ' + v.clock.toFixed(1) + ', ball ' + v.held : 'NOT TAKEN'));
  console.log('Page errors: ' + (bad.length ? '\n' + bad.join('\n') : 'none'));
  if (s.phase !== 'over' || bad.length || Math.min(...seen) !== 10) process.exitCode = 1;
}

async function draw() {
  const i = process.argv.indexOf('--secs'), SECS = i > 0 ? +process.argv[i + 1] : 60, fs = require('fs');
  const browser = await launch(), { page, errors } = await open(browser, ROOT, { freeze: true, noTitle: true, viewport: { width: 960, height: 600 } });
  await page.evaluate(set => {
    Object.assign(P, set); P.fiveOn = 1; __reseed(); fiveWatch(); __reseed();
    const W = window.__five = { n: new Map(), pose: new Map(), T: 0, kit: new Map(), C: { frames: 0, figures: 0, notDrawn: 0, drawnTwice: 0, away: 0, awayMax: 0, kit: 0, caps: 0, low: 0, lowAt: [], lowBy: {}, air: 0, seats: {} } };
    const sp = skelPose; skelPose = f => { const r = sp(f); r.__f = f; return r; };
    const sd = skelDraw; skelDraw = (r, pose) => { W.n.set(r, (W.n.get(r) || 0) + 1); W.pose.set(r, pose); return sd(r, pose); };
    const hex = m => m.material.color.getHexString(), col = c => new THREE.Color(c).getHexString();
    for (const p of players) W.kit.set(p, [col(TEAM_BODY[p.team]), col(HEAD_SHADE[p.team][(p.seat || (/2$/.test(p.id) ? 2 : 1)) - 1])]);
    const shown = o => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
    last = 0; acc = 0;
    window.__fiveStep = secs => { const t1 = simTime + secs, C = W.C;
      while (simTime < t1) { W.n.clear(); W.pose.clear(); W.T += 1000 / 60; frame(W.T); C.frames++;
        for (const p of players.filter(playerOn)) { C.figures++; const s = C.seats[p.id] = C.seats[p.id] || {}; s[p.role] = (s[p.role] || 0) + 1;
          const r = p.skel, n = W.n.get(r) || 0, pose = W.pose.get(r);
          if (!n || !r.g.visible) { C.notDrawn++; continue; } if (n > 1) C.drawnTwice++;
          const f = pose.__f, a = fivePos(p), d = Math.hypot(f.x - a.x, f.z - a.z); if (d > 0.25) C.away++; C.awayMax = Math.max(C.awayMax, d);
          const [b, h] = W.kit.get(p); if (hex(r.bones[0]) !== b || hex(r.head) !== h || (r.sbOn && hex(r.sb.body.mesh) !== b) || skelRigOwner(r) !== p) C.kit++;
          const k = (sbOn() ? sbSkel : skelBuild)(f.H, f.W), drop = (k.hipY - (pose.J.pelvis.y - f.feetY)) / f.H; if (f.air) C.air++; C.lowMax = Math.max(C.lowMax || 0, drop); if (drop > 0.2) { C.low++; if (C.lowAt.length < 12) C.lowAt.push(simTime.toFixed(2) + ' ' + p.id + ' ' + p.role + ' ' + (drop * 100).toFixed(1) + '%' + (f.air ? ' air' : '')); C.lowBy[p.role] = (C.lowBy[p.role] || 0) + 1; }
          for (const g of [p.o.mesh && p.o.mesh.player, p.d.mesh && p.d.mesh.defGroup, p.f && p.f.mesh && p.f.mesh.mateGroup].filter(Boolean)) if (g.userData.headCap && shown(g.userData.headCap)) C.caps++; } } };
    window.skelRigOwner = r => players.find(p => p.skel === r);
  }, SETARG);
  const shots = []; for (let k = 0; k < 8; k++) { await page.evaluate(s => window.__fiveStep(s), SECS / 8); shots.push((await page.screenshot({ type: 'jpeg', quality: 80, timeout: 120000 })).toString('base64')); }
  const C = await page.evaluate(() => window.__five.C);
  const sheet = await browser.newPage({ viewport: { width: 1920, height: 2400 } });
  await sheet.setContent('<body style="margin:0;font-size:0">' + shots.map(b => '<img style="width:960px" src="data:image/jpeg;base64,' + b + '">').join('') + '</body>');
  const ev = path.join(ROOT, 'mediator', 'evidence'); fs.mkdirSync(ev, { recursive: true }); await sheet.screenshot({ path: path.join(ev, 'm90-sheet' + (SETARG.fiveFree === 0 ? '-off' : '') + '.jpg'), type: 'jpeg', quality: 70 });
  await browser.close();
  const bad = errors.filter(e => !/Failed to load resource/.test(e)); console.log(JSON.stringify(C, null, 1)); console.log('Page errors: ' + (bad.length ? bad.slice(0, 5).join('\n') : 'none'));
  if (bad.length || C.notDrawn || C.drawnTwice || C.away || C.kit || C.caps || C.low) process.exitCode = 1;
}

(async () => {
  const part = process.argv[2];
  if (part === 'draw') return draw();
  if (part === 'same') await same();
  else if (part === 'watch') await watch();
  else { console.log('node tools/five-check.js same | watch'); process.exitCode = 2; }
})().catch(e => { console.error(e); process.exit(1); });
