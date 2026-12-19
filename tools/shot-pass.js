// shot-pass.js (M130, P.passFromShot): a shot turned into a pass. Headless.
//   node tools/shot-pass.js [--n 20] [--show] [--set k=v]      staged 5v5: a bot's layup, dunk or jump shot with two men in his way or nobody, a team-mate free or every one of them held
//   node tools/shot-pass.js --pad                              2v2, a pad in a person's hands: Square in the gather and at moments on the way up, the team-mate ahead, beside and behind; and in 1v1
//   node tools/shot-pass.js --games 1-2 [--size 5|2] [--set passFromShot=0] [--log DIR]   bot games: how often, what became of it, and the shots
//   node tools/shot-pass.js --sheet FILE.png                   three of the --pad cases as pictures from the real game, from the press to after the release
// The cases' differences are fixed numbers, no dice of the tool's own.
'use strict';
const fs = require('fs'), path = require('path'), { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, SET = TS.fromArgs(args).settings, N = +arg('--n', 20);
const PUT = `const put = (p, x, z, yaw) => { const t = p.body.translation(), y = p === CTX.att ? t.y : FEET + (p === CTX.dfn || p === CTX.off ? 0 : p.h.jy || 0); p.body.setTranslation({ x, y, z }, true); p.body.setNextKinematicTranslation({ x, y, z });
    for (const s of [p.h, p.f && p.f.mate]) if (s) Object.assign(s, { x, z, px: x, pz: z, vx: 0, vz: 0, yaw: yaw ?? s.yaw }); if (p === CTX.dfn) Object.assign(def, { vx: 0, vz: 0, yaw: yaw ?? def.yaw }); };
  const stick = (dx, dz) => { const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx, x = dx * rx + dz * rz, y = dx * fx + dz * fz, l = Math.hypot(x, y) || 1; return { x: x / l, y: y / l }; };`;
// what: layup, dunk, shot. men: how many defenders stand in his way. free: one team-mate has nobody near; else all four have a man an arm's length off, between them and the ball.
// press: null: the bot decides. { at: s after the gather (or the shot) began, air: from the take-off instead, deg: where the team-mate is round from the way to the rim }: a person presses Square then.
const STAGE = (size, c, i) => `(() => { ${TS.applyJs(SET)}
  const C = ${JSON.stringify(c)}, i = ${i}, w = k => Math.sin(i * k + k), NP = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, D = window.__demo;
  P.fiveOn = 1; P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); __reseed(); ${size === 1 ? 'mateSetOn(false);' : ''}
  Object.assign(P, PLAYER_PRESETS.slasher); setQuick(P.accel); applyPlayerSize(); for (const p of players) p.ctrl = 'ai'; H1.ctrl = 'pad'; ${PUT}
  const H = attacks('home'), a = 0.3 * w(1.7), S = C.what === 'shot' ? 5.2 + 0.4 * w(2.3) : 7.5 + 0.5 * w(2.3), sx = H.x - H.s * S * Math.cos(a), sz = S * Math.sin(a), ux = (H.x - sx) / S, uz = -sz / S;
  rules.inbound = null; rules.afterMake = null; rules.phase = 'live'; put(H1, sx, sz); pl.yaw = Math.atan2(ux, uz); pl.vx = pl.vz = 0; if (ctl.state !== 'held') { ctl.state = 'free'; setState('held', 'script'); } ctl.cooldown = 0; { const h = plAnchor('hold', { x: sx, y: playerBody.translation().y, z: sz }, pl.yaw); ballBody.setTranslation(h, true); }
  if (P.mateOn && C.press) { CTX.off.ctrl = 'ai'; }
  const side = i % 2 ? 1 : -1, mates = players.filter(p => p.team === 'home' && p !== H1 && playerOn(p)), men = players.filter(p => p.team === 'away' && playerOn(p)), n0 = window.__log.lines().length, shots0 = STATS.shots.length;
  const spots = [[-3.5, 4.5 * side], [-9, -3 * side], [-5.5, -5.5 * side], [-1, -6.3 * side]], R = { began: null, off: null, pass: null, got: null }; const LK = R.looks = [], so = Bot.prototype.shotOn, sb = Bot.prototype.shotPassBest; Bot.prototype.shotOn = function () { const r = so.apply(this, arguments); LK.push([+(simTime - began).toFixed(2), r.k, +r.s.toFixed(2), +r.c.toFixed(2), +r.b.toFixed(2)]); return r; }; Bot.prototype.shotPassBest = function () { const W = [], fr = fivePassRead; fivePassRead = function (q) { const r = fr.apply(this, arguments); W.push(r.why || 'open'); return r; }; const r = sb.apply(this, arguments); fivePassRead = fr; LK[LK.length - 1].push(W.join(' ')); LK[LK.length - 1].push(r ? +r.s.toFixed(2) : null); return r; };
  let bot = null, began = null, off = null, gone = null;
  const hold = () => {
    const p = playerBody.translation(), dx = H.x - p.x, dz = H.z - p.z, d = Math.hypot(dx, dz) || 1, A = Math.atan2(dx, dz); let k = 0, used = new Set();
    mates.forEach((m, j) => { if (gone) return; let x = H.x + H.s * spots[j][0], z = spots[j][1]; if (C.press) { const t = Math.atan2(ux, uz) + C.press.deg * Math.PI / 180, l = C.press.far || 4.5, q = { x: H.x - ux * 3, z: H.z - uz * 3 }; x = q.x + Math.sin(t) * l; z = q.z + Math.cos(t) * l; } put(m, x, z, Math.atan2(p.x - x, p.z - z)); });
    for (const m of men) if (k < C.men) { if (off === null) { const f = C.what === 'shot' ? d - 1.15 - 0.15 * w(3.1) : 0.75 + 0.2 * w(3.1), o = (k ? -1 : 1) * 0.32, x = H.x - dx / d * f - dz / d * o, z = H.z - dz / d * f + dx / d * o; put(m, C.what === 'shot' && began === null ? p.x + dx / d * 2.6 - dz / d * o : x, C.what === 'shot' && began === null ? p.z + dz / d * 2.6 + dx / d * o : z, Math.atan2(p.x - x, p.z - z)); } used.add(m); k++; }
    if (gone) return; let j = 0; for (const m of men) if (!used.has(m)) { const at = C.free ? j + 1 : j, q = mates[at]; j++; if (!q || C.press) { put(m, -H.x * 0.5, j * 1.5 - 3); continue; } const t = fivePos(q), l = Math.hypot(p.x - t.x, p.z - t.z) || 1; put(m, t.x + (p.x - t.x) / l * 0.8, t.z + (p.z - t.z) / l * 0.8, Math.atan2(p.x - t.x, p.z - t.z)); }
  };
  ${size === 5 ? "if (!C.free && C.men === 2) { const l = mates[3]; mates.pop(); spots.push(spots[0]); hideMate = l; }" : ''}
  for (let n = 0; n < 900; n++) {
    hold(); ${size === 5 ? "if (!C.free && C.men === 2) { const p = playerBody.translation(); put(hideMate, -H.x * 0.6, 5); }" : ''}
    const p = playerBody.translation(), d = Math.hypot(H.x - p.x, H.z - p.z), up = !!(pl.finGather || ctl.pending); let pad = { ...NP, ...(C.what === 'shot' ? {} : stick(H.x - p.x, H.z - p.z)), sprint: C.what === 'dunk' };
    if (up && began === null) { began = simTime; R.began = C.what; if (!C.press) { bot = H1.bot || new Bot({ name: 'the shooter' }); H1.bot = bot; H1.ctrl = 'bot'; bot.reset(); bot.thinkT = simTime + 9; newsStep(); bot.got = { n: NEWS.n, wait: false }; } }
    if (began !== null && off === null && !pl.grounded) off = simTime;
    if (began === null && n > 20) { if (C.what === 'shot' ? n > 60 : (frameInput = pad, finishFor() === C.what && d < (C.what === 'dunk' ? 6 : 3.6))) pad.rs = { x: 0, y: 1, m: 1 }; }
    if (began === null && stickShot.flick) pad.rs = { x: 0, y: 1, m: 1 };
    if (C.what === 'shot' && !gone && began !== null && simTime - began < 0.45) pad.rs = { x: 0, y: 1, m: 1 };
    if (bot && C.what === 'shot' && !bot.shot && !R.handed) { R.handed = 1; const Q = shooterRelease(pl); bot.shot = { t0: ctl.pending ? ctl.pending.start : simTime, hold: Q.fill * Q.at, sprint: false, x: 0, y: 0, finish: false }; }
    if (C.press && up && !R.pressed && (C.press.air ? off !== null && simTime >= off + C.press.at - 1e-9 : simTime >= began + C.press.at - 1e-9)) { R.pressed = 1; R.h = +(p.y - PLFEET).toFixed(2); R.v0 = +Math.hypot(pl.vx, pl.vz).toFixed(2); pad.pass = true; }
    const b0 = ballBody.translation(), was = ctl.state; D.play(1, pad); if (globalThis.SNAP) SNAP(R.pressed, began); const b1 = ballBody.translation();
    if (up) R.jump = Math.max(R.jump || 0, Math.hypot(b1.x - b0.x, b1.y - b0.y, b1.z - b0.z) * P.hz);
    if (began !== null && !gone && ctl.state === 'free') { gone = simTime; const r = ctl.lastRelease, v = ballBody.linvel(); R.pass = !!r && r.kind === 'chest'; R.t = +(simTime - began).toFixed(2); R.air = !pl.grounded; R.y = +b1.y.toFixed(2); R.sp = +Math.hypot(v.x, v.y, v.z).toFixed(1); }
    { const q = STATS.shots[shots0]; if (q) { R.made = !!q.made; R.how = q.how; } }
    if (gone && (ctl.state !== 'free' || simTime - gone > 2.5)) { R.got = ctl.state === 'free' ? 'nobody' : CTX.att.team === 'home' ? (CTX.att === H1 ? 'himself' : 'a team-mate') : 'a defender'; break; }
    if (began !== null && !gone && !up && ctl.state !== 'free' && simTime - began > 1.2) break;
    if (rules.phase !== 'live') break;
  }
  const L = window.__log.lines().slice(n0); R.shot = STATS.shots.length > shots0 || !!track; R.travel = L.some(l => /travel/i.test(l)); R.end = rules.phase;
  R.log = L.filter(l => /PASS|FINISH|INPUT|BOT|RULES|HANDLE|SHOT|DEFEND +(Jumped|Contest|BLOCK)/.test(l)).map(l => l.slice(0, 260)); return JSON.stringify(R); })()`;
const make = (seed, size) => createContext({ seed, logMax: 1e5, settings: { fiveOn: 1, mateOn: size > 1, defOn: true, rulesMode: 'full', gameMinutes: 10 } });
async function staged() { TS.print({ build: 'main', settings: SET }); let bad = 0;
  for (const what of ['layup', 'dunk', 'shot']) for (const [men, free] of [[2, true], [2, false], [0, true]]) { const rows = [];
    for (let i = 0; i < N; i++) rows.push(JSON.parse((await make(1 + i, 5)).run('var hideMate;' + STAGE(5, { what, men, free }, i))));
    const B = rows.filter(r => r.began), ps = B.filter(r => r.pass), to = k => ps.filter(r => r.got === k).length;
    console.log(`${what}, ${men ? 'two men in his way' : 'nobody on him'}, ${free ? 'a team-mate free' : 'nobody free'}: ${B.length} begun, PASSED ${ps.length} (${ps.filter(r => r.air).length} in the air${ps.length ? `, ${Math.min(...ps.map(r => r.t))} to ${Math.max(...ps.map(r => r.t))} s after it began, ${Math.min(...ps.map(r => r.sp))} to ${Math.max(...ps.map(r => r.sp))} m/s` : ''}), caught by a team-mate ${to('a team-mate')}, a defender ${to('a defender')}, nobody ${to('nobody')}; shot on ${B.filter(r => !r.pass && r.shot).length} (${B.filter(r => r.made).length} in, ${B.filter(r => r.how === 'blocked').length} blocked); travels ${B.filter(r => r.travel).length}`);
    if (args.includes('--show')) rows.forEach((r, i) => console.log('   ' + i + ' ' + JSON.stringify({ pass: r.pass, got: r.got, t: r.t, air: r.air, y: r.y, looks: r.looks })));
    if (args.includes('--log') && men === 2) console.log(rows[+arg('--log')].log.join('\n')); } }
async function pad() { TS.print({ build: 'main', settings: SET });
  for (const what of ['layup', 'dunk', 'shot']) for (const press of [{ at: 0.02 }, { at: 0.15 }, { at: 0.02, air: 1 }, { at: 0.15, air: 1 }, { at: 0.28, air: 1 }]) for (const deg of [30, 90, 170]) {
    const r = JSON.parse((await make(1, 2)).run(STAGE(2, { what, men: 0, free: true, press: { ...press, deg } }, 1)));
    console.log(`${what}, Square ${press.at} s after ${press.air ? 'the take-off' : 'it began'}, team-mate ${deg} deg round: ${!r.pressed ? 'NOT PRESSED in time' : (r.pass ? `passed ${r.air ? 'in the air' : 'on the floor'}, ball ${r.y} m up at ${r.sp} m/s, got by ${r.got}` : r.shot ? 'shot on' : 'neither') + `, fastest the ball moved in his hands ${r.jump.toFixed(1)} m/s` + (r.travel ? ', TRAVEL' : '')}`);
    if (args.includes('--show')) console.log('   ' + r.log.join('\n   ')); }
  const r = JSON.parse((await make(1, 1)).run(STAGE(1, { what: 'layup', men: 0, free: true, press: { at: 0.1, air: 1, deg: 90 } }, 1))); console.log(`1v1, Square on the way up: ${r.pass ? 'passed' : r.shot ? 'the shot goes on' : 'neither'}`); }
const GAME = size => `(() => { ${TS.applyJs(SET)}
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : "P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true);"} __reseed();
  const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, E = []; let e = null, began = 0, was = false;
  const pts = t => rules.box[t].pts, ask = shotPassAsk; shotPassAsk = function () { const ok = ask(); if (ok) { const p = playerBody.translation(); e = { t: +simTime.toFixed(2), was: ctl.pending.fromShot.replace(/^.* (layup|dunk|jump shot).*$/, '$1'), air: !pl.grounded, team: CTX.att.team, by: CTX.att.id, to: CTX.off.id, d: +Math.hypot(mate.x - p.x, mate.z - p.z).toFixed(1), p0: pts(CTX.att.team), got: null, end: null }; E.push(e); } return ok; };
  while (rules.phase !== 'over' && simTime < 2400) { const up = !!(pl.finGather || ctl.pending && ctl.pending.kind === 'shot'); if (up && !was) began++; was = up; window.__demo.play(1, pad);
    if (e && !ctl.pending && !pl.finGather) { if (e.got === null && ctl.state !== 'free') { e.got = CTX.att.id === e.to ? 'him' : CTX.att.id === e.by ? 'himself' : CTX.att.team === e.team ? 'another' : 'a defender'; e.gotT = simTime; } if (e.got === null && rules.phase !== 'live') e.got = 'dead'; if (rules.poss !== e.team || rules.phase === 'over' || pts(e.team) > e.p0) { e.pts = pts(e.team) - e.p0; e = null; } } }
  shotPassAsk = ask; const b = rules.box, k = {}; for (const s of STATS.shots) if (!s.ft) { const o = k[s.kind] = k[s.kind] || [0, 0, 0]; o[0]++; if (s.made && !s.noBasket) o[1]++; if (s.how === 'blocked') o[2]++; }
  const L = window.__log.lines(); return JSON.stringify({ E, k, began, poss: b.home.poss + b.away.poss, pts: b.home.pts + b.away.pts, tov: b.home.tov + b.away.tov, trav: L.filter(l => /RULES.*travel/i.test(l)).length, why: L.filter(l => /passes out of the/.test(l)).map(l => l.slice(0, 260)), log: ${arg('--log') ? 'L' : 'null'} }); })()`;
async function games() { const [a, b = a] = arg('--games').split('-').map(Number), size = +arg('--size', 5), T = { E: [], k: {}, began: 0, poss: 0, pts: 0, tov: 0, trav: 0 }; TS.print({ build: 'main', settings: SET });
  const line = (n, g) => { const c = (f, v) => g.E.filter(e => e[f] === v).length, done = g.E.filter(e => e.pts !== undefined);
    console.log(`${n}: ${g.began} shots and finishes begun, ${g.E.length} turned into a pass (${['layup', 'dunk', 'jump shot'].map(w => w + ' ' + c('was', w)).join(', ')}; ${g.E.filter(e => e.air).length} in the air); caught by the man it was for ${c('got', 'him')}, another team-mate ${c('got', 'another')}, himself ${c('got', 'himself')}, a defender ${c('got', 'a defender')}, dead ${c('got', 'dead') + c('got', null)}; points in the rest of those possessions ${done.length ? (done.reduce((q, e) => q + e.pts, 0) / done.length).toFixed(2) : '-'}\n     ` +
      Object.entries(g.k).map(([w, o]) => `${w} ${o[1]}/${o[0]} (${o[2]} blocked)`).join(', ') + `; points ${g.pts} in ${g.poss} possessions (${(g.pts / g.poss).toFixed(2)}), turnovers ${g.tov}, travels ${g.trav}`); };
  for (let s = a; s <= b; s++) { const g = JSON.parse((await createContext({ seed: s, logMax: 1e6, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } })).run(GAME(size))); line('seed ' + s, g); if (args.includes('--show')) console.log('   ' + g.why.join('\n   '));
    if (arg('--log')) { fs.mkdirSync(arg('--log'), { recursive: true }); fs.writeFileSync(path.join(arg('--log'), size + 'v' + size + '-' + s + '.txt'), g.log.join('\n')); }
    T.E.push(...g.E); for (const q of ['began', 'poss', 'pts', 'tov', 'trav']) T[q] += g[q]; for (const q in g.k) { const o = T.k[q] = T.k[q] || [0, 0, 0]; g.k[q].forEach((v, j) => { o[j] += v; }); } }
  if (b > a) line('ALL', T); }
async function sheet() { const { open, launch, ROOT } = require('./page.js'), browser = await launch(), W = 260, H = 300, M = 8, out = arg('--sheet').replace(/\.png$/, ''); let n = 0;
  for (const c of [{ what: 'layup', press: { at: 0.1, air: 1, deg: 100 } }, { what: 'layup', press: { at: 0.15, deg: 165 } }, { what: 'shot', press: { at: 0.12, deg: 100 } }]) { const { page } = await open(browser, ROOT, { freeze: true, noTitle: true });
    const png = await page.evaluate(({ src, W, H, M, label }) => { __reseed(); const cv = document.createElement('canvas'); cv.width = M * W; cv.height = H + 20; const g = cv.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#fff'; g.font = '14px sans-serif'; g.fillText(label, 6, 15);
      const cam = new THREE.PerspectiveCamera(40, W / H, 0.1, 80); renderer.setSize(W * 2, H * 2, false); let t0 = null, k = 0;
      globalThis.SNAP = pressed => { snapPrev(); const { bp, pp } = renderState(1, 1 / 60); let hp = playerHandPos(pp, player.rotation.y, bp); handMesh.position.set(hp.x, hp.y, hp.z); drawDefender(1); for (let j = 0; j < 2; j++) drawSkeletons(pp, player.rotation.y);
        if (!pressed) return; if (t0 === null) t0 = simTime; if (k >= M || simTime < t0 + k * 0.035 - 1e-6) return; cam.position.set(pp.x - 1.2, 2.1, pp.z + 4.6); cam.lookAt(pp.x, 1.7, pp.z); renderer.render(scene, cam); g.drawImage(renderer.domElement, k * W, 20, W, H); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(k * W, 20, W, 16); g.fillStyle = '#fff'; g.font = '11px sans-serif'; g.fillText(((simTime - t0) * 1000).toFixed(0) + ' ms, ' + (ctl.state === 'free' ? 'gone' : 'in his hands') + ', ball ' + ballBody.translation().y.toFixed(2) + ' m', k * W + 4, 32); k++; };
      (0, eval)(src); globalThis.SNAP = null; return cv.toDataURL('image/png').split(',')[1]; }, { src: STAGE(2, { men: 0, free: true, ...c }, 1), W, H, M, label: c.what + ', Square ' + c.press.at + ' s after ' + (c.press.air ? 'the take-off' : 'it began') + ', team-mate ' + c.press.deg + ' deg round' });
    fs.writeFileSync(out + '-' + ++n + '.png', Buffer.from(png, 'base64')); await page.close(); }
  await browser.close(); }
(args.includes('--sheet') ? sheet() : args.includes('--pad') ? pad() : arg('--games') ? games() : staged()).catch(e => { console.error(e); process.exitCode = 1; });
