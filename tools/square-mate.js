// square-mate.js (M175, P.passAlwaysMate): a person's pass always goes to his team-mate. Headless, every case a fresh game.
//   node tools/square-mate.js [--show] [--set k=v]     2v2 full court, a pad in a person's hands: Square, bounce and lob, the stick at, across and away from the team-mate or let go, near and far, on a dribble move, buffered on a catch, out of a shot; and 1v1
//   node tools/square-mate.js --bots [--seeds 1-2]     bot games in 1v1, 2v2 and 5v5 with the switch 0 and 1: the same game to the last digit (and a judge that must fail: another seed)
//   node tools/square-mate.js --sheet FILE.png         the stick held straight away from him: a strip from the press to the catch, from the real game
'use strict';
const fs = require('fs'), { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, SET = TS.fromArgs(args).settings;
// btn: pass, bounce, lob. deg: the stick, round from the way to the team-mate (null: let go). far: m to him. how: null, 'dribble' (dribbling, he runs the way of the stick), 'move' (the stick thrown across him 0.05 s before the press, a hand change begun), 'catch' (pressed 0.1 s before the ball is in his hands), 'layup' (0.1 s into the gather)
const STAGE = (size, c) => `(() => { ${TS.applyJs(SET)}
  const C = ${JSON.stringify(c)}, NP = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, D = window.__demo;
  P.fiveOn = 1; P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); __reseed(); ${size === 1 ? 'mateSetOn(false);' : ''}
  for (const p of players) p.ctrl = 'ai'; H1.ctrl = 'pad'; if (P.mateOn) H2.ctrl = C.friend ? 'remote' : 'bot';
  const put = (p, x, z, yaw) => { const t = p.body.translation(), y = p === CTX.att ? t.y : FEET; p.body.setTranslation({ x, y, z }, true); p.body.setNextKinematicTranslation({ x, y, z });
    for (const s of [p.h, p.f && p.f.mate]) if (s) Object.assign(s, { x, z, px: x, pz: z, vx: 0, vz: 0, yaw: yaw ?? s.yaw }); if (p === CTX.dfn) Object.assign(def, { vx: 0, vz: 0 }); };
  const stick = (dx, dz) => { const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx, x = dx * rx + dz * rz, y = dx * fx + dz * fz, l = Math.hypot(x, y) || 1; return { x: x / l, y: y / l }; };
  const H = attacks('home'), s = H.s, sx = C.how === 'layup' ? H.x - s * 6 : C.far > 12 ? -s * 11 : 0, sz = 0, A = C.how === 'layup' ? Math.PI : 0, mx = sx + s * C.far * Math.cos(A), mz = sz + 0.001;
  rules.inbound = null; rules.afterMake = null; rules.phase = 'live'; rules.cleared = true;
  const home = () => { put(H1, sx, sz, undefined); if (${size} === 2) put(H2, mx, mz); let j = 0; for (const p of players) if (p.team === 'away' && playerOn(p)) put(p, -s * 12, 5 + j++); };
  home(); pl.yaw = Math.atan2(-s, 0); pl.vx = pl.vz = 0; if (ctl.state !== 'held') { ctl.state = 'free'; setState('held', 'script'); } ctl.cooldown = 0; { const h = plAnchor('hold', playerBody.translation(), pl.yaw); ballBody.setTranslation(h, true); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true); }
  for (let n = 0; n < 6; n++) { D.play(1, { ...NP }); }
  const away = () => { let j = 0; for (const p of players) if (p.team === 'away' && playerOn(p)) put(p, -s * 12, 5 + j++); }, him = () => { if (${size} === 2) { const p = playerBody.translation(); put(H2, C.how === 'layup' ? p.x - s * C.far : p.x + s * C.far, p.z); } };
  const n0 = window.__log.lines().length, b0 = () => ({ ...ballBody.translation() });
  const to = deg => { if (deg === null) return { x: 0, y: 0 }; const a = deg * Math.PI / 180 + (s > 0 ? 0 : Math.PI); return stick(Math.cos(a), Math.sin(a)); };
  let pressT = null, t0 = null, R = { thrown: false, got: 'nobody' }, inHand = 0; const T0 = simTime; let snapN = 0;
  if (C.how === 'catch') { setState('free', 'poke'); const p = playerBody.translation(); ballBody.setGravityScale(1, true); ballBody.setTranslation({ x: p.x - s * 3, y: 1.4, z: p.z }, true); ballBody.setLinvel({ x: s * 8, y: 1.6, z: 0 }, true); ctl.cooldown = 0; ctl.incoming = { t: simTime }; }
  for (let n = 0; n < 720; n++) {
    let pad = { ...NP, ...to(C.deg) }; const t = simTime - T0;
    if (pressT === null) { him(); away(); }
    if (C.how === 'dribble') { if (pressT === null && t > 0.6) pad[C.btn] = true; }
    else if (C.how === 'move') { if (pressT === null) { const m = t > 0.5; pad = { ...NP, ...to(m ? C.deg : C.deg - 170) }; if (t > 0.55) pad[C.btn] = true; } }
    else if (C.how === 'catch') { const b = ballBody.translation(), p = playerBody.translation(); if (pressT === null && Math.hypot(b.x - p.x, b.z - p.z) < 1.5) pad[C.btn] = true; }
    else if (C.how === 'layup') { const p = playerBody.translation(), up = !!(pl.finGather || ctl.pending); pad = { ...NP, ...stick(H.x - p.x, H.z - p.z) }; if (!up && t0 === null && (frameInput = pad, finishFor() === 'layup')) pad.rs = { x: 0, y: 1, m: 1 }; if (stickShot.flick) pad.rs = { x: 0, y: 1, m: 1 }; if (up && t0 === null) t0 = simTime; if (t0 !== null && pressT === null && simTime - t0 > 0.1) pad[C.btn] = true; }
    else if (n === 0) pad[C.btn] = true;
    if (pad[C.btn] && pressT === null) { pressT = simTime; R.state = ctl.state; R.move = ctl.move ? ctl.move.type : null; R.yaw0 = pl.yaw; const m = mate, p = playerBody.translation(); R.d = +Math.hypot(m.x - p.x, m.z - p.z).toFixed(2); }
    D.play(1, pad); if (globalThis.SNAP) SNAP(pressT);
    if (pressT !== null && ctl.state !== 'free' && !R.thrown) inHand++;
    const gone = pressT !== null && CTX.att !== H1;   // caught in the very step it left him: never seen free
    if (pressT !== null && !R.thrown && (ctl.state === 'free' || gone) && (C.how !== 'catch' || (ctl.lastRelease && ctl.lastRelease.t >= pressT))) { R.thrown = true; const v = ballBody.linvel(), p = playerBody.translation(); R.t = +(simTime - pressT).toFixed(2); R.off = Math.round(Math.abs(Math.atan2(Math.sin(Math.atan2(v.x, v.z) - Math.atan2(mate.x - p.x, mate.z - p.z)), Math.cos(Math.atan2(v.x, v.z) - Math.atan2(mate.x - p.x, mate.z - p.z)))) * 180 / Math.PI); R.yaw1 = pl.yaw; R.tg = simTime; R.bn = 0; R.vy = v.y; R.sp = +Math.hypot(v.x, v.y, v.z).toFixed(1); }
    if (R.thrown && ctl.state === 'free' && simTime > R.tg) { const v = ballBody.linvel(); if (R.vy < -0.3 && v.y > 0) R.bn++; R.vy = v.y; }
    else if (R.thrown && ctl.state !== 'free') { R.got = CTX.att === H2 ? 'the team-mate' : CTX.att === H1 ? 'himself' : 'a defender'; R.fl = +(simTime - R.tg).toFixed(2); break; }
    if (${size} === 1 && pressT !== null && simTime - pressT > 1) break;
  }
  R.after = ctl.state; R.turn = R.yaw1 === undefined ? null : Math.round(Math.abs(Math.atan2(Math.sin(R.yaw1 - R.yaw0), Math.cos(R.yaw1 - R.yaw0))) * 180 / Math.PI);
  R.log = window.__log.lines().slice(n0).filter(l => /PASS|INPUT|MOVE|RULES|HANDLE/.test(l)).map(l => l.slice(0, 300)); return JSON.stringify(R); })()`;
const make = (seed, size) => createContext({ seed, logMax: 1e5, settings: { fiveOn: 1, mateOn: size > 1, defOn: true, rulesMode: 'full', gameMinutes: 10 } });
const CASES = [];
for (const far of [6, 1]) for (const deg of [0, 90, 180, null]) CASES.push({ btn: 'pass', deg, far });
for (const btn of ['bounce', 'lob']) for (const far of [6, 1, 3, 12]) CASES.push({ btn, deg: 180, far });
CASES.push({ btn: 'pass', deg: 180, far: 20 }, { btn: 'pass', deg: 180, far: 14 }, { btn: 'pass', deg: 180, far: 6, how: 'dribble' }, { btn: 'pass', deg: 90, far: 6, how: 'move' }, { btn: 'pass', deg: 180, far: 6, how: 'catch' }, { btn: 'pass', deg: 180, far: 1, how: 'dribble' }, { btn: 'pass', deg: 180, far: 2, how: 'catch' }, { btn: 'pass', deg: 180, far: 1, how: 'catch' }, { btn: 'pass', deg: null, far: 6, how: 'layup' }, { btn: 'pass', deg: null, far: 1, how: 'layup' });
for (const [btn, far] of [['pass', 6], ['pass', 1], ['pass', 20], ['bounce', 6], ['lob', 4], ['lob', 1], ['lob', 12]]) CASES.push({ btn, deg: 180, far, friend: true, limit: far >= 12 });
// limit: he stands further than the game's one pass speed (or the lob's one arc) carries and does not come: it goes at him and falls short; said, not judged
const HOW = { dribble: ', dribbling', move: ', in the middle of a hand change', catch: ', pressed before the catch', layup: ', in the gather of a layup' };
async function staged() { TS.print({ build: 'main', settings: SET }); let bad = 0;
  for (const c of CASES) { const r = JSON.parse((await make(1, 2)).run(STAGE(2, c))), pl = r.log.filter(l => /PASS .*(m\/s at)/.test(l)).pop() || '', ok = r.thrown && r.got === 'the team-mate' && /to target/.test(pl); if (!ok && !c.limit) bad++;
    console.log(`${ok ? 'ok  ' : c.limit ? 'SHORT' : 'BAD '} ${c.btn}, stick ${c.deg === null ? 'let go' : c.deg + ' deg off him'}, he is ${r.d} m away${HOW[c.how] || ''}${c.friend ? ', an online friend who stands still' : ''}: ${r.thrown ? `thrown ${r.t} s after the press (${r.state}${r.move ? ', move ' + r.move : ''}), body turned ${r.turn} deg, ball leaves ${r.off} deg off him at ${r.sp} m/s, "${/to target/.test(pl) ? 'to target' : (pl.match(/aim [^,]*ahead|free$/) || ['?'])[0]}", ${r.got} has it after ${r.fl} s, ${r.bn} bounces` : 'NOT THROWN'}`);
    if (args.includes('--show')) console.log('   ' + r.log.join('\n   ')); }
  for (const btn of ['pass', 'bounce', 'lob']) for (const how of [null, 'dribble', 'catch']) { const r = JSON.parse((await make(1, 1)).run(STAGE(1, { btn, deg: 180, far: 6, how }))), said = r.log.filter(l => /No team-mate to pass to/.test(l)).length, ok = !r.thrown && said === 1; if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'BAD '} 1v1 ${btn}${HOW[how] || ''}: ${r.thrown ? 'THROWN' : 'nothing thrown'}, ball ${r.after} after 1 s, the log says it ${said} time(s)`); if (args.includes('--show')) console.log('   ' + r.log.join('\n   ')); }
  console.log(bad ? bad + ' BAD' : 'all to the team-mate; nothing thrown in 1v1'); process.exitCode = bad ? 1 : 0; }
const GAME = (size, on) => `(() => { P.passAlwaysMate = ${on}; ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`} __reseed(); const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }; let h = 0, n = 0;
  while (rules.phase !== 'over' && simTime < 200) { window.__demo.play(12, pad); const b = ballBody.translation(); for (const v of [b.x, b.y, b.z, ...players.filter(playerOn).flatMap(p => { const t = p.body.translation(); return [t.x, t.z]; })]) h = (h * 31 + Math.round(v * 1e9)) % 9007199254740; n++; }
  return JSON.stringify({ h, n, pts: rules.box.home.pts + '-' + rules.box.away.pts, passes: window.__log.lines().filter(l => /PASS .*m\\/s at/.test(l)).length }); })()`;
async function bots() { const [a, b = a] = arg('--seeds', '1-2').split('-').map(Number); let bad = 0; const g = async (seed, size, on) => JSON.parse((await createContext({ seed, logMax: 1e6, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: size > 1, defOn: true, rulesMode: 'full', gameMinutes: 10 } })).run(GAME(size, on)));
  for (const size of [1, 2, 5]) for (let s = a; s <= b; s++) { const x = await g(s, size, 0), y = await g(s, size, 1), z = await g(s + 50, size, 1), same = x.h === y.h && x.n === y.n; if (!same || z.h === x.h) bad++; console.log(`${size}v${size} seed ${s}, 200 s: off ${x.pts}, ${x.passes} passes, sum ${x.h}; on ${y.pts}, ${y.passes} passes, sum ${y.h}: ${same ? 'the same' : 'DIFFERENT'}; another seed ${z.h} (${z.h === x.h ? 'JUDGE BROKEN' : 'differs, as it must'})`); }
  process.exitCode = bad ? 1 : 0; }
async function sheet() { const { open, launch, ROOT } = require('./page.js'), browser = await launch(), W = 440, H = 220, M = 8, { page } = await open(browser, ROOT, { freeze: true, noTitle: true });
  const png = await page.evaluate(({ src, W, H, M }) => { __reseed(); const cv = document.createElement('canvas'); cv.width = M / 2 * W; cv.height = H * 2; const g = cv.getContext('2d'), cam = new THREE.PerspectiveCamera(24, W / H, 0.1, 80); renderer.setSize(W * 2, H * 2, false); let t0 = null, k = 0;
    globalThis.SNAP = pressT => { snapPrev(); const { bp, pp } = renderState(1, 1 / 60); const hp = playerHandPos(pp, player.rotation.y, bp); handMesh.position.set(hp.x, hp.y, hp.z); drawDefender(1); for (let j = 0; j < 2; j++) drawSkeletons(pp, player.rotation.y);
      if (pressT === null) return; if (t0 === null) t0 = simTime; if (k >= M || !(simTime >= t0 + [0, 0.04, 0.08, 0.13, 0.2, 0.3, 0.4, 9][k] - 1e-6 || (k > 4 && ctl.state !== 'free'))) return; const mx = (pp.x + mate.x) / 2; cam.position.set(mx, 2.6, 10); cam.lookAt(mx, 1.1, 0); renderer.render(scene, cam); const X = k % 4 * W, Y = k > 3 ? H : 0; g.drawImage(renderer.domElement, X, Y, W, H);
      g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(X, Y, W, 20); g.fillStyle = '#fff'; g.font = '13px sans-serif'; g.fillText((simTime - t0).toFixed(2) + ' s, ' + (ctl.state === 'free' ? 'the ball flies' : k ? CTX.att === H1 ? 'he turns, ball in his hands' : 'the team-mate has it' : 'Square, stick straight away from him'), X + 6, Y + 14); k++; };
    (0, eval)(src); globalThis.SNAP = null; return cv.toDataURL('image/png').split(',')[1]; }, { src: STAGE(2, { btn: 'pass', deg: 180, far: 6, how: arg('--how', null) }), W, H, M });
  fs.writeFileSync(arg('--sheet'), Buffer.from(png, 'base64')); await browser.close(); }
(args.includes('--sheet') ? sheet() : args.includes('--bots') ? bots() : staged()).catch(e => { console.error(e); process.exitCode = 1; });
