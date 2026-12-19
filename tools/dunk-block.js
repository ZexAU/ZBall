// dunk-block.js (M128, P.dunkBlock): who stops a dunk, and where the hands met.
//
//   node tools/dunk-block.js [--set dunkBlock=0] [--n 20] [--show]     staged: one dunker running in, one defender held on his spot until he jumps, each case n times with small differences
//   node tools/dunk-block.js --nobody                                  the defender never within 3 m: every step of the ball and the dunker the same with it on and off
//   node tools/dunk-block.js --games 1-2 [--size 5|2|1] [--set ...]    bot games: dunks by whether a defender was within 2 m at the take-off, stopped or not; the shot mix
//   node tools/dunk-block.js --sheet FILE.png [--wall]                 one block and one miss from the staged cases, as pictures from the real game; --wall (M139): both from the man in the line, up in time
// "Through": a hand met the ball and the ball went on in the dunker's hand. The case's differences are fixed numbers (no dice), so a run is the same every time.
'use strict';
const fs = require('fs'), { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, SET = TS.fromArgs(args).settings, N = +arg('--n', 20);
const BIG = { defHeight: 2.10, defWingspan: 2.20, defWeight: 112, defStrength: 80, defVertical: 0.72, defBlock: 80 }, SMALL = { defHeight: 1.78, defWingspan: 1.82, defWeight: 78, defStrength: 50, defVertical: 0.75, defBlock: 35 };
// out: m from the rim's centre along his line in; side: m to the side of it (+: the side of the hand that has the ball in that same dunk with nobody near, measured first, -: the other); jump: s after the take-off; beside: next to the line, level with the dunker's last step
const CASES = [
  { name: '2.10 m, in the line, up in time', b: BIG, out: 0.35, side: 0, jump: 0.08 },
  { name: 'the same man, 0.3 s late', b: BIG, out: 0.35, side: 0, jump: 0.38 },
  { name: '1.78 m, in the line, up in time', b: SMALL, out: 0.35, side: 0, jump: 0.08 },
  { name: '2.10 m, beside him, the side of the ball hand', b: BIG, out: 0.9, side: 0.85, jump: 0.08 },
  { name: '2.10 m, beside him, the far side from the ball hand', b: BIG, out: 0.9, side: -0.85, jump: 0.08 }];
const STAGE = (c, i, hand = 1) => `(() => {
  ${TS.applyJs(SET)}
  const C = ${JSON.stringify(c)}, i = ${i}, w = k => Math.sin(i * k + k), dt = 1 / P.hz;        // small differences, the same every run
  Object.assign(P, PLAYER_PRESETS.slasher); setQuick(P.accel); applyPlayerSize(); Object.assign(P, C.b, { defPreset: 'custom', defJumps: 'never', defLunge: 0, defPokeReach: 0 }); mateSetOn(false); defSetOn(true, true);
  const H = HOOPS[0], put = (b, x, y, z) => { b.setTranslation({ x, y, z }, true); b.setNextKinematicTranslation({ x, y, z }); };
  const step = (x, y, sprint, e) => { frameInput = { x, y, sprint, protect: false }; if (e) Object.assign(handleInput, e); stepPhysics(dt); if (globalThis.SNAP) SNAP(); };
  const stick = (dx, dz) => { const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx, x = dx * rx + dz * rz, y = dx * fx + dz * fz, l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const a = 0.35 * w(1.7), S = 8 + w(2.3), px = H.x - H.s * S * Math.cos(a), pz = H.z + S * Math.sin(a), ux = (H.x - px) / S, uz = (H.z - pz) / S, n0 = window.__log.lines().length;
  put(defBody, H.x - ux * 25, FEET, -6); put(playerBody, px, PLFEET, pz); pl.vx = pl.vz = pl.vy = 0; setState('free', 'stage'); placeBall(1, 1); ballBody.setTranslation({ x: px, y: 1, z: pz }, true);
  for (let k = 0; k < 240 && ctl.state === 'free'; k++) step(0, 0, false);
  const R = { gathered: false, off: false, rows: [] }; let off = null, jumped = false, air = 0;
  const far = ${!!c.nobody}, out = C.out + 0.2 * w(3.1), side = ${hand} * C.side + 0.12 * w(4.3), rx = -uz, rz = ux;   // rx, rz: his right
  const man = () => { if (jumped) return; const X = far ? H.x - ux * 12 : H.x - ux * out + rx * side, Z = far ? H.z - uz * 12 + 3 : H.z - uz * out + rz * side, p = playerBody.translation(); put(defBody, X, FEET, Z); def.vx = def.vz = 0; def.yaw = Math.atan2(p.x - X, p.z - Z);
    if (off !== null && simTime >= off + C.jump + 0.03 * w(5.9) - 1e-9 && !far) { jumped = true; def.vy = defTakeoff(); def.riseG = 0; def.grounded = false; def.jumped = true; } };
  for (let k = 0; k < 900; k++) {
    const p = playerBody.translation(), d = Math.hypot(H.x - p.x, H.z - p.z), s = stick(H.x - p.x, H.z - p.z), A = approach();
    if (pl.finGather || ctl.pending) { man(); R.gathered = true; if (globalThis.SNAPON === undefined) globalThis.SNAPON = true; }
    if (ctl.pending && off === null) { off = simTime; R.kind = ctl.pending.finish; R.d = +d.toFixed(2); R.v = +Math.hypot(pl.vx, pl.vz).toFixed(1); }
    frameInput = { x: s[0], y: s[1], sprint: true, protect: false };
    const press = !R.gathered && d < 6 && finishFor() === 'dunk'; if (press) stickShot.held = true; step(s[0], s[1], true, press ? { stickShot: true } : null); if (press) stickShot.held = false;
    if (ctl.pending) { const b = reachBody('you'), c = ballBody.translation(), e = reachEnvelope(b, finishPalm(ctl.pending, c, b)); (R.hand = R.hand || {})[e.side] = (R.hand[e.side] || 0) + 1; }
    const b = ballBody.translation(), q = playerBody.translation(); R.rows.push([b.x, b.y, b.z, q.x, q.y, q.z]);
    if (R.gathered && ctl.state === 'free' && (air++ > 90)) break;
  }
  const L = window.__log.lines().slice(n0), t = L.filter(l => /meets? the ball of the dunk/.test(l)), m = t.map(l => /dunk ([\\d.]+) m high( in the gather)?: (\\d+) N s.*?(\\d+):/.exec(l)), shot = STATS.shots[STATS.shots.length - 1];
  return JSON.stringify({ ...R, rows: ${c.nobody ? '(R.rows)' : '0'}, stop: t.filter(l => /STOPPED/.test(l)).length, touch: t.length, at: m.map(x => [+x[1], !!x[2], +x[3], +x[4]]), made: !!(shot && shot.made), how: shot && shot.how, log: L.filter(l => /FINISH|DEFEND|MAKE|MISS|LOOSE/.test(l)).map(l => l.slice(0, 230)) }); })()`;
async function staged() {
  TS.print({ build: 'main', settings: SET }); const pick = {};
  for (const c of CASES) { const rows = [];
    for (let i = 0; i < N; i++) { const go = async (q, h) => JSON.parse((await createContext({ seed: 1 + i, settings: { defOn: true, mateOn: false } })).run(STAGE(q, i, h)));
      const free = c.side ? (await go({ ...c, nobody: 1 }, 1)).hand : null; rows.push(await go(c, free && (free.L || 0) > (free.R || 0) ? -1 : 1)); }
    const D = rows.filter(r => r.kind === 'dunk'), st = rows.filter(r => r.stop), thr = rows.filter(r => !r.stop && r.touch), no = rows.filter(r => !r.touch), hs = st.map(r => r.at[r.at.length - 1]);
    const rng = a => a.length ? Math.min(...a).toFixed(2) + ' to ' + Math.max(...a).toFixed(2) : '-';
    console.log(`${c.name}: ${N} tries, ${D.length} left the floor for a dunk; STOPPED ${st.length} (${st.filter(r => r.at[r.at.length - 1][1]).length} in the gather), met ${rng(hs.map(a => a[0]))} m high, on the first touch at or over the ring ${rows.filter(r => r.stop && r.at.length === 1 && r.at[0][0] >= 2.95).length}; touched and went through ${thr.length}; no touch ${no.length}; made ${rows.filter(r => r.made).length}`);
    if (args.includes('--show')) rows.forEach((r, i) => console.log('   ' + i + ': ' + r.kind + ' from ' + r.d + ' m at ' + r.v + ' m/s, ' + (r.stop ? 'STOPPED' : r.made ? 'made' : 'missed (' + r.how + ')') + ' ' + JSON.stringify(r.at)));
    if (args.includes('--log')) console.log(rows[+arg('--log')].log.join('\n'));
  }
}
async function nobody() { let bad = 0, steps = 0, dunks = 0;
  for (let i = 0; i < N; i++) { const R = []; for (const on of [1, 0]) R.push(JSON.parse((await createContext({ seed: 1 + i, settings: { defOn: true, mateOn: false } })).run(`P.dunkBlock = ${on};` + STAGE({ ...CASES[0], nobody: 1 }, i)))); steps += R[0].rows.length; dunks += R[0].kind === 'dunk'; if (JSON.stringify(R[0].rows) !== JSON.stringify(R[1].rows)) bad++; }
  console.log(`nobody within 3 m: ${N} runs (${dunks} dunks), ${steps} steps, ball and dunker on against off: ${bad ? bad + ' RUNS DIFFER' : 'the same to the last bit'}`); if (bad) process.exitCode = 1; }
const GAME = size => `(() => { ${TS.applyJs(SET)}
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : size === 2 ? "P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true);" : "P.rulesMode = 'half'; if (!P.defOn) defSetOn(true, true); watchSet(true, true);"} __reseed();
  const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, G = [], D = []; let g = null, d = null, pd0 = null;
  const near = () => { const p = playerBody.translation(); return Math.min(99, ...players.filter(q => playerOn(q) && q.team !== CTX.att.team).map(q => { const t = fivePos(q); return Math.hypot(t.x - p.x, t.z - p.z); })); };
  let fear = null; const ss = Bot.prototype.startShot; Bot.prototype.startShot = function (V, dunk) { if (dunk) fear = this.dunkHere(V); return ss.apply(this, arguments); };
  const L = window.__log.lines, touches = () => DUNKB.touch;
  while (rules.phase !== 'over' && simTime < 2400) { const n0 = STATS.shots.length; window.__demo.play(1, pad);
    if (pl.finGather && pl.finGather !== g && pl.finGather.kind === 'dunk') G.push(+simTime.toFixed(2)); g = pl.finGather || g;
    const pd = ctl.pending; if (pd && pd.finish === 'dunk' && pd !== pd0) { d = { t: +simTime.toFixed(2), near: +near().toFixed(2), fear, n: STATS.shots.length }; D.push(d); } pd0 = pd; if (d && pd && pd.finish === 'dunk') d.touch = touches(); }
  for (const e of D) { const s = STATS.shots[e.n]; if (s && s.kind === 'dunk') Object.assign(e, { made: s.made && !s.noBasket, how: s.how, by: s.blockBy }); }
  const b = rules.box, k = {}; for (const s of STATS.shots) if (!s.ft) { const o = k[s.kind] = k[s.kind] || [0, 0]; o[0]++; if (s.made && !s.noBasket) o[1]++; }
  return JSON.stringify({ G: G.length, D, k, strip: L().filter(l => /LOOSE.*hand in the gather/.test(l)).length, poss: b.home.poss + b.away.poss, pts: b.home.pts + b.away.pts, tov: b.home.tov + b.away.tov, no: L().filter(l => /not the dunk/.test(l)).length }); })()`;
async function games() { const [a, b = a] = arg('--games').split('-').map(Number), size = +arg('--size', 5), T = []; TS.print({ build: 'main', settings: SET });
  const line = (n, g) => { const s = f => { const x = g.D.filter(f); return `${x.length} dunks, stopped ${x.filter(e => e.how === 'blocked').length}, made ${x.filter(e => e.made).length}`; }; const all = Object.values(g.k).reduce((q, o) => q + o[0], 0);
    console.log(`${n}: gathers for a dunk ${g.G}, stripped in the gather ${g.strip}; a defender within 2 m at the take-off: ${s(e => e.near <= 2)}; none: ${s(e => e.near > 2)}; turned down for the hand he saw ${g.no}; believed safe (under 0.5) ${g.D.filter(e => !(e.fear >= 0.5)).length}, of them stopped ${g.D.filter(e => !(e.fear >= 0.5) && e.how === 'blocked').length}; believed stopped ${g.D.filter(e => e.fear >= 0.5).length}, stopped ${g.D.filter(e => e.fear >= 0.5 && e.how === 'blocked').length}\n     ` + Object.entries(g.k).map(([k, o]) => `${k} ${o[1]}/${o[0]} (${(100 * o[0] / all).toFixed(0)}%)`).join(', ') + `; points ${g.pts} in ${g.poss} possessions (${(g.pts / g.poss).toFixed(2)}), turnovers ${g.tov}`); };
  for (let s = a; s <= b; s++) { const c = await createContext({ seed: s, logMax: 1e6, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: size > 1, defOn: true, rulesMode: size > 1 ? 'full' : 'half', gameMinutes: 10 } }), g = JSON.parse(c.run(GAME(size))); T.push(g); line('seed ' + s, g); }
  if (T.length > 1) { const S = { G: 0, D: [], k: {}, strip: 0, poss: 0, pts: 0, tov: 0, no: 0 }; for (const g of T) { for (const q of ['G', 'strip', 'poss', 'pts', 'tov', 'no']) S[q] += g[q]; S.D.push(...g.D); for (const q in g.k) { const o = S.k[q] = S.k[q] || [0, 0]; o[0] += g.k[q][0]; o[1] += g.k[q][1]; } } line('ALL', S); } }
// the staged case c, try i, drawn in the real game: nine moments from the take-off to just after the hands meet (or the ball is through)
async function sheet() { const { open, launch, ROOT } = require('./page.js'), browser = await launch(), W = 260, H = 300, M = 9, out = arg('--sheet').replace(/\.png$/, ''), sh = [], pickd = {};
  for (const [c, want] of args.includes('--wall') ? [[CASES[0], 'stop'], [CASES[0], 'miss']] : [[CASES[3], 'stop'], [CASES[2], 'miss']]) for (let i = 0; i < N && !pickd[want]; i++) { const r = JSON.parse((await createContext({ seed: 1 + i, settings: { defOn: true, mateOn: false } })).run(STAGE(c, i))); if (want === 'stop' ? r.stop && r.at.length === 1 && r.at[0][0] >= 2.95 && (c !== CASES[0] || r.log.some(l => /two hands.*STOPPED/.test(l))) : !r.stop && r.made) pickd[want] = { c, i, r }; }
  for (const want of ['stop', 'miss']) { const { c, i, r } = pickd[want], { page } = await open(browser, ROOT, { freeze: true, noTitle: true }); console.log(want + ': ' + c.name + ', try ' + i + ' ' + JSON.stringify(r.at));
    const shots = await page.evaluate(({ src, W, H, M, label }) => { __reseed(); const cv = document.createElement('canvas'); cv.width = M * W; cv.height = H + 20; const g = cv.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#fff'; g.font = '14px sans-serif'; g.fillText(label, 6, 15);
      const cam = new THREE.PerspectiveCamera(36, W / H, 0.1, 80), R = HOOPS[0]; cam.position.set(R.x - R.s * 1.6, 2.5, 7.4); cam.lookAt(R.x - R.s * 1.1, 2.0, 0); renderer.setSize(W * 2, H * 2, false); let t0 = null, k = 0, freeAt = null;
      globalThis.SNAP = () => { if (!pl.finGather && !ctl.pending && t0 === null) return; snapPrev(); const { bp, pp } = renderState(1, 1 / 60); let hp = playerHandPos(pp, player.rotation.y, bp); if (!ctl.pending) hp = reachHandMarker('you', hp); handMesh.position.set(hp.x, hp.y, hp.z); drawDefender(1); drawFinishArm(pp, player.rotation.y, hp); for (let j = 0; j < 2; j++) drawSkeletons(pp, player.rotation.y);
        if (ctl.pending && t0 === null) t0 = simTime; if (t0 === null || k >= M || simTime < t0 + k * 0.085) return; renderer.render(scene, cam); g.drawImage(renderer.domElement, k * W, 20, W, H); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(k * W, 20, W, 16); g.fillStyle = '#fff'; g.font = '11px sans-serif'; g.fillText(((simTime - t0) * 1000).toFixed(0) + ' ms, ' + (ctl.pending ? 'ball in his hand' : 'ball loose') + ', ' + ballBody.translation().y.toFixed(2) + ' m', k * W + 4, 32); k++; };
      (0, eval)(src); globalThis.SNAP = null; return cv.toDataURL('image/png').split(',')[1]; }, { src: STAGE(c, i), W, H, M, label: (want === 'stop' ? 'STOPPED: ' : 'GOES THROUGH: ') + c.name });
    fs.writeFileSync(out + '-' + want + '.png', Buffer.from(shots, 'base64')); await page.close(); }
  await browser.close(); }
(args.includes('--sheet') ? sheet() : args.includes('--nobody') ? nobody() : arg('--games') ? games() : staged()).catch(e => { console.error(e); process.exitCode = 1; });
