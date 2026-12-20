// dunk-block.js (M128, P.dunkBlock): who stops a dunk, and where the hands met.
//
//   node tools/dunk-block.js [--set dunkBlock=0] [--n 20] [--show]     staged: one dunker running in, one defender held on his spot until he jumps, each case n times with small differences
//   node tools/dunk-block.js --nobody                                  the defender never within 3 m: every step of the ball and the dunker the same with it on and off
//   node tools/dunk-block.js --games 1-2 [--size 5|2|1] [--set ...]    bot games: dunks by whether a defender was within 2 m at the take-off, stopped or not; the shot mix
//   node tools/dunk-block.js --read [--games 1-2 --size 5|2] [--out F]  M151: what the dunker gets wrong when he thinks a dunk is safe (staged without --games); --chosen: not the ones he turned down; --from F,G: the tables again from files
//   node tools/dunk-block.js --read --same --games 1-2 [--size 5|2]    the games with that recording on and off, compared to the last digit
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
  globalThis.SPOT = { x: H.x - ux * out + rx * side, z: H.z - uz * out + rz * side };   // where the man will stand from the gather on (--read: the dunker is told of him there before that)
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
/* ---------------- M151: WHAT HE GETS WRONG WHEN HE READS A HAND AT HIS DUNK (--read) ----------------
   Runs inside the game, and only looks: dunkHere (src/bot.js) is the game's own text with one line added that hands over what it worked out; nothing it returns changes, unless force is set.
   Every read of a dunk that is then begun is kept: the ball and his own body step by step, and each near man's place, jump and hand as he expects them. Beside it every physics step of what
   then happened, until 0.6 s after. When the dunk is over the read is done again with the real value of one part, or of several, put in. The parts:
     ball   where the ball (and the dunker's body) goes: the line and the heights, whatever the clock says      time   when: his take-off and the moment the ball is over the rim
     end    how long the ball stays in his hand: he stops looking 0.12 s after it is over the rim
     place  where each man stands or runs, and who is near enough to count                                       jump   when he leaves the floor and how high he is
     hand   where his hand (or hands) is, from his own body                                                      step   how finely he checks: 60 times a second as he does, or the game's 120
   force: he dunks also where he would have turned it down, so that those have an outcome too. */
const PARTS = ['ball', 'time', 'end', 'place', 'jump', 'hand', 'step'];
function RECORD(force) {
  const M = globalThis.M151 = { D: [], odd: 0, reads: 0 }, rows = [], closing = []; let last = null, cur = null, cap = null, lastWorth = true;
  const copy = k => { const c = { ...k }; if (k.o) c.o = { ...k.o }; for (const [a, b] of [[k, c], [k.o, c.o]]) if (a && a.held) b.held = { ...a.held, k: b }; return c; };
  const swap = (s, a, b) => { if (s.split(a).length !== 2) throw new Error('dunkHere is not as this tool knows it: ' + a); return s.replace(a, () => b); };
  let s = Bot.prototype.dunkHere.toString(); s = swap(s, ' if (!near.length) return 0;', ''); s = swap(s, 'return c.p;', 'M151.hook({ bot: this, men, near, path, at, t0, n, L, j, d, H, ux, uz, goes, lag, p: c.p }); return c.p;');
  Bot.prototype.dunkHere = (0, eval)('({ ' + s + ' })').dunkHere;
  M.hook = r => { const now = o => { const t = fivePos(o.q), v = fiveVel(o.q); return { x: t.x, z: t.z, vx: v.vx || 0, vz: v.vz || 0 }; }; M.reads++;
    const R = { ...r, bot: null, name: r.bot.name, me: CTX.att, t: simTime, live: !!r.L, inAir: !!(r.L && r.L.pd), men: r.men.map(o => ({ q: o.q, x: o.x, z: o.z, vx: o.vx, vz: o.vz, now: now(o), near: r.near.includes(o), M: dunkMan(o.q), K: r.L ? copy(r.L.hand(o.q)) : { side: null }, h0: r.L ? fiveHigh(o.q) : 0,
      hv: (o.q === CTX.dfn ? def.vy : roleMotion(o.q).vy) || 0, v0: jumpSpeedOf(o.q), top: ownTop(o.q), lag: dunkLag(o.q), range: P.defBlockRange + 1, may: P.defJumps !== 'never' })) }; R.L = !!r.L;
    if (R.live) { if (cur) cur.reads.push(R); } else last = R; };
  const dw = Bot.prototype.dunkWorth; Bot.prototype.dunkWorth = function (V) { const ok = dw.call(this, V); lastWorth = ok; return force ? true : ok; };
  // one row a physics step
  const row = extra => { const L = rows[rows.length - 1]; if (L && L.t === simTime) { if (!extra) return; rows.pop(); } const b = ballBody.translation(), v = ballBody.linvel(), men = new Map();
    const A = { ...reachBody('you'), m: P.plWeight, str: P.rateStrength }; for (const p of [CTX.dfn, ...handsOthers()]) men.set(p, { b: dunkMan(p), k: null });
    rows.push({ t: simTime, q: { x: b.x, y: b.y, z: b.z }, v: { x: v.x, y: v.y, z: v.z }, A, air: !pl.finGather && !!ctl.pending, up: !pl.grounded, men, ...extra }); while (rows.length && rows[0].t < simTime - 3.5) rows.shift(); };
  const seen = () => {
    const on = dunkGoing();
    if (on && !cur) { cur = { t: simTime, me: CTX.att, reads: last && last.me === CTX.att && simTime - last.t < 0.2 ? [last] : [], worth: lastWorth, out: null, gather: !!pl.finGather }; last = null; }
    if (cur && on) { const pd = ctl.pending, g = pl.finGather; if (pd && pd.finish === 'dunk' && cur.take === undefined) { cur.take = pd.start; cur.tA = pd.plan.tA; cur.vert = pd.plan.vert; cur.d = pd.plan.d; } if (g) cur.gEnd = simTime + g.dur - g.t; }
    if (cur && !on) { cur.end = simTime; cur.out = cur.out || 'other'; closing.push(cur); cur = null; }
    for (const c of closing.splice(0)) if (simTime - c.end > 0.6) finish(c); else closing.push(c); };
  const he = dunkHandsEnd; dunkHandsEnd = function () { seen(); if (cur || closing.length || last && simTime - last.t < 0.25) row(null); return he.apply(this, arguments); };
  const dm = dunkMeet; dunkMeet = function (k, b, q, v, A, H, hands) { if (!cap) return dm(k, b, q, v, A, H, hands); const s = copy(k), m = dm(k, b, q, v, A, H, hands); cap.push({ k, s, b, m }); return m; };
  const dh = dunkHands; dunkHands = function (q, dt) { seen(); const at = { x: q.x, y: q.y, z: q.z }, G = pl.finGather; cap = []; let hit; try { hit = dh(q, dt); } finally { const c = cap; cap = null; const h = DUNKB.hist[DUNKB.hist.length - 1];
      if (h && h.t === simTime) { row({ q: at, v: { x: h.wx, y: h.wy, z: h.wz }, air: !G, real: true }); const r = rows[rows.length - 1]; for (const [p, o] of r.men) { const D = p === CTX.dfn ? def : p.d.def, x = c.find(e => e.k === D.dk); if (x) { o.b = x.b; o.k = x.s; } } } }
    if (hit && cur) { cur.out = 'stopped'; cur.by = hit.p; cur.tEnd = simTime; cur.hitY = hit.m.at.y; } return hit; };
  const fl = finishLoose; finishLoose = function () { if (cur) { cur.out = 'glass'; cur.tEnd = simTime; } return fl.apply(this, arguments); };
  const ld = launchDunkPhys; launchDunkPhys = function () { if (cur && !cur.out) { cur.out = 'through'; cur.tEnd = simTime; } return ld.apply(this, arguments); };
  const mix = (a, b, u) => { const o = { ...a }; for (const k of ['x', 'y', 'z', 'feetY', 'vx', 'vy', 'vz']) if (typeof a[k] === 'number' && typeof b[k] === 'number') o[k] = a[k] + (b[k] - a[k]) * u; return o; };
  const fast = (o, r) => r === 1 ? o : { ...o, v: { x: o.v.x * r, y: o.v.y * r, z: o.v.z * r }, b: { ...o.b, vx: o.b.vx * r, vy: o.b.vy * r, vz: o.b.vz * r } };

  // One read R of the dunk D, with the real value of the parts in `use` (a Set). opt.now: each man where he really was and how he really ran at that moment; opt.lag: each man's own reaction time, not the one he takes for all. Returns the share of his goes in which he is stopped.
  function again(D, R, use, opt = {}) {
    const real = p => use.has(p), dt = real('step') ? 1 / P.hz : 1 / 60, g = P.gravity, H = R.H, rs = D.rows, T0 = R.t, e0 = R.path[0].t, e1 = R.path[R.path.length - 1].t, E = D.tEnd - T0;
    // expected time <-> real time: the same at the read, at his take-off and with the ball over the rim; one for one before and after
    const rt0 = (D.take ?? D.gEnd) - T0, rtop = rt0 + (D.tA ?? R.j.tD), X = [...(R.t0 > 0.02 && rt0 > 0.005 ? [[0, 0]] : []), [R.t0, rt0], [R.t0 + R.j.tD, rtop]];
    const warp = (t, a, b) => { let i = 0; while (i < X.length - 1 && t > X[i + 1][a]) i++; if (t <= X[0][a] || i >= X.length - 1) { const x = X[t <= X[0][a] ? 0 : X.length - 1]; return { t: x[b] + t - x[a], r: 1 }; } const p = X[i], q = X[i + 1], r = (q[b] - p[b]) / Math.max(1e-6, q[a] - p[a]); return { t: p[b] + (t - p[a]) * r, r }; };
    const exp = t => { if (t > e1 + 1e-6) { const z = R.path[R.path.length - 1], s = t - e1, fy = z.air ? Math.max(0, z.b.feetY + z.b.vy * s - 0.5 * g * P.fallMultiplier * s * s) : z.b.feetY, dx = z.b.vx * s, dz = z.b.vz * s; return { t, b: { ...z.b, x: z.b.x + dx, z: z.b.z + dz, feetY: fy }, q: { x: z.q.x + dx, y: z.q.y + fy - z.b.feetY, z: z.q.z + dz }, v: { x: z.b.vx, y: 0, z: z.b.vz }, air: z.air }; }   // still in his hand: it comes down with him
      const u = Math.max(0, Math.min(R.path.length - 1, (t - e0) * 60)), i = Math.min(R.path.length - 1, Math.round(u)); if (Math.abs(u - i) < 1e-5) return R.path[i]; const a = R.path[Math.floor(u)], b = R.path[Math.ceil(u)], f = u - Math.floor(u); return { t, b: mix(a.b, b.b, f), q: mix(a.q, b.q, f), v: mix(a.v, b.v, f), air: a.air }; };
    const at = t => { const T = T0 + t; let lo = 0, hi = rs.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (rs[m].t <= T + 1e-7) lo = m; else hi = m - 1; } return [rs[lo], rs[Math.min(rs.length - 1, lo + 1)], Math.max(0, Math.min(1, (T - rs[lo].t) / Math.max(1e-9, (rs[lo + 1] || rs[lo]).t - rs[lo].t || 1)))]; };
    const got = t => { const go = tt => { const [a, b, u] = at(tt); return u < 1e-4 || b.t > D.tEnd + 1e-7 ? { b: a.A, q: a.q, v: a.v, air: a.air, up: a.up } : { b: mix(a.A, b.A, u), q: mix(a.q, b.q, u), v: mix(a.v, b.v, u), air: a.air, up: a.up }; };
      if (t <= E + 1e-7) return go(t); const z = go(E), w = warp(t, 1, 0), x = fast(exp(w.t), w.r), y = exp(warp(E, 1, 0).t), dx = z.q.x - y.q.x, dy = z.q.y - y.q.y, dz = z.q.z - y.q.z;    // stopped there: from then on as he planned it, from where it was
      return { ...x, q: { x: x.q.x + dx, y: x.q.y + dy, z: x.q.z + dz }, b: { ...x.b, x: x.b.x + z.b.x - y.b.x, z: x.b.z + z.b.z - y.b.z, feetY: Math.max(0, x.b.feetY + z.b.feetY - y.b.feetY) } }; };
    const B = real('ball'), W = real('time'), t0 = W ? rt0 : R.t0, lag = R.lag, n = Math.round(lag / dt), path = []; let end = W ? warp(e1, 0, 1).t : e1; if (real('end')) { const x = W ? E : warp(E, 1, 0).t; end = D.out === 'through' ? x : Math.max(x, end); }
    for (let i = 0, t = R.live ? -n * dt : 0; t <= end + (dt === 1 / 60 && !B && !W && !real('end') ? 0 : 1e-7); i++, t += dt) { let c; if (!B && !W) c = exp(t); else if (B && W) c = got(t); else if (W) { const w = warp(t, 1, 0); c = fast(exp(w.t), w.r); } else { const w = warp(t, 0, 1); c = fast(got(w.t), w.r); } path.push({ ...c, t, up: c.up ?? c.air }); }
    if (!path.length) return 0;
    const spot = B || dt !== 1 / 60 || W ? path[Math.max(0, Math.min(path.length - 1, Math.round((t0 - path[0].t) / dt)))].b : R.at, tkAt = R.live && !B ? R.at : spot, tr = opt.trace;
    const one = (o, off, by) => {
      const s0 = opt.now ? o.now : o, lg = opt.lag ? o.lag : lag, K = copy(o.K), gx = tkAt.x + R.ux * DEF_GAP - s0.x, gz = tkAt.z + R.uz * DEF_GAP - s0.z, gl = Math.hypot(gx, gz) || 1, air0 = o.h0 > 0.02, hv = air0 ? o.hv : 0, v0 = o.v0, inR = o.may && Math.hypot(s0.x - tkAt.x, s0.z - tkAt.z) <= o.range, gone = R.live && !air0 && t0 + lg < -0.07, th = v0 / g, G2 = g * P.fallMultiplier; let tj = t0 + lg + off, out = K.out || 0;
      const rj = real('jump') ? D.jumpOf(o.q, T0) : 0, stop = real('jump') ? rj : inR ? tj : Infinity, ux = gx / gl, uz = gz / gl, cover = t => { const A = P.defAccel, u = Math.min(o.top, s0.vx * ux + s0.vz * uz), s = Math.max(0, t - 0.1), t1 = (o.top - u) / A; return Math.max(0, s < t1 ? u * s + 0.5 * A * s * s : (u + o.top) / 2 * t1 + o.top * (s - t1)); };
      const m0 = Math.round(lg / dt), from = real('hand') ? R.live ? n : 0 : m0;
      const bs = []; let far = -1; const arm = reachArm(o.M), reach = arm + P.ballRadius + o.M.hr + 0.02;
      for (let i = from; i < path.length; i++) {
        const c = path[i], t = c.t, rr = at(t)[0], me = rr.men.get(o.q) || D.lastOf(o.q, rr.t); let x, z, vx = 0, vz = 0, yaw, fy, vy;
        if (real('jump')) { if (!me) break; fy = me.b.feetY; vy = me.b.vy; }
        else { const s = t - tj, up = inR && s > 0 && !gone, hu = Math.min(t, Math.max(0, hv) / g); fy = air0 ? Math.max(0, o.h0 + hv * (hv > 0 ? hu : t) - 0.5 * g * hu * hu - 0.5 * G2 * (t - hu) ** 2) : !up ? 0 : s <= th ? v0 * s - 0.5 * g * s * s : Math.max(0, v0 * th / 2 - 0.5 * G2 * (s - th) ** 2); vy = air0 ? (fy <= 0 ? 0 : hv - g * hu - G2 * (t - hu)) : fy > 0 ? (s <= th ? v0 - g * s : -G2 * (s - th)) : 0; }
        if (real('place')) { if (!me) break; x = me.b.x; z = me.b.z; vx = me.b.vx; vz = me.b.vz; yaw = me.b.yaw; } else { const go = (air0 ? 0 : Math.min(gl, cover(Math.min(t, stop)))) + by; x = s0.x + ux * go; z = s0.z + uz * go; yaw = Math.atan2(c.b.x - x, c.b.z - z); }
        const b = { ...o.M, x, z, feetY: fy, vx, vz, vy, grounded: !(fy > 0), yaw }; bs[i] = { b, me, rr }; const sh = reachShoulders(b), q = c.q; if (Math.min(Math.hypot(q.x - sh.L.x, q.y - sh.L.y, q.z - sh.L.z), Math.hypot(q.x - sh.R.x, q.y - sh.R.y, q.z - sh.R.z)) <= reach) far = i;
      }
      for (let i = from; i < path.length && (i <= far || tr); i++) {       // no further than the ball is last within his arm's length: no touch after that
        const c = path[i], t = c.t, { b, me, rr } = bs[i]; let k = K;
        if (t < out) continue;
        if (real('hand')) { if (!me || !me.k || rr.t > D.tEnd + 1e-7) continue; k = copy(me.k); }
        else { const S = path[i - m0]; if (!S) continue; dunkHandStep(K, b, { x: S.q.x, y: S.q.y, z: S.q.z, wx: S.v.x, wy: S.v.y, wz: S.v.z, bx: S.b.x, bz: S.b.z, feet: S.b.feetY, vx: S.b.vx, vy: S.b.vy, vz: S.b.vz, up: S.up }, lg, c.b, H, dt, t); }
        if (tr && tr.q === o.q) tr.f(t, b, k, c);
        const m = dm(k, b, c.q, c.v, c.b, H, c.air ? 1 : 2); if (!m) continue; if (m.stop) return true;
        if (real('hand')) { if (dunkLost(k, m, rr.t)) out = k.out - T0; } else if (dunkLost(K, m, t)) out = K.out;
      } return false; };
    let p = 0; const goes = R.goes; for (const [off, by] of goes) if (R.men.some(o => (real('place') || (opt.now ? Math.min(Math.hypot(o.now.x - H.x, o.now.z - H.z), Math.hypot(o.now.x - R.path[0].b.x, o.now.z - R.path[0].b.z)) < 3 : o.near)) && one(o, real('jump') ? 0 : off, real('place') ? 0 : by))) p += 1 / goes.length;
    return p;
  }
  function finish(D) {
    const O = { t: +D.t.toFixed(2), who: D.me.name, out: D.out, worth: D.worth, gather: D.gather, by: D.by ? D.by.name + '/' + (D.by.ctrl) : null, inGather: D.out === 'stopped' && D.take === undefined, hitY: D.hitY, reads: [] }; M.D.push(O);
    if (D.out !== 'stopped' && D.out !== 'through' || force && D.worth) return;
    const from = Math.min(D.t, ...D.reads.map(r => r.t)) - 0.3; D.rows = rows.filter(r => r.t >= from && r.t <= D.end + 0.6); if (!D.rows.length) return;
    D.lastOf = (q, t) => { for (let i = D.rows.length - 1; i >= 0; i--) if (D.rows[i].t <= t + 1e-7 && D.rows[i].men.has(q)) return { ...D.rows[i].men.get(q), k: null }; return null; };
    D.jumpOf = (q, T0) => { for (const r of D.rows) { const m = r.men.get(q); if (r.t > T0 && m && m.b.feetY > 0.02) return r.t - T0; } return Infinity; };
    const truth = D.out === 'stopped', all = globalThis.M151PARTS, set = (f) => new Set(all.filter(f));
    for (const R of D.reads) {
      const base = again(D, R, set(() => false)); if (Math.abs(base - R.p) > 1e-9) M.odd++;
      const o = { kind: !R.live ? 'start' : R.inAir ? 'air' : 'gather', at: +(R.t - D.t).toFixed(2), p: R.p, truth, all: again(D, R, set(() => true)), one: {}, but: {} }, wrong = (R.p >= 0.5) !== truth;
      for (const p of all) { o.one[p] = again(D, R, set(q => q === p)); o.but[p] = again(D, R, set(q => q !== p)); }
      o.now = again(D, R, set(() => false), { now: 1 }); o.lag = again(D, R, set(() => false), { lag: 1 }); o.nowlag = again(D, R, set(() => false), { now: 1, lag: 1 });
      if (wrong && !R.live) { o.every = []; for (let i = 0; i < 1 << all.length; i++) o.every.push(again(D, R, set((q, j) => i >> j & 1))); }
      // how far off each part was, for the man who stopped it, at the moment he did
      const rt0 = (D.take ?? D.gEnd) - R.t; o.err = { takeoff: rt0 - R.t0, over: D.tA === undefined ? null : rt0 + D.tA - R.t0 - R.j.tD, rise: D.vert === undefined ? null : D.vert - R.j.vert, from: D.d === undefined ? null : D.d - R.d, end: D.tEnd - R.t - rt0 - (D.tA ?? R.j.tD) };
      if (D.take !== undefined) { const x = D.rows.filter(r => r.t <= D.take + 1e-7).pop(), dx = x.A.x - R.at.x, dz = x.A.z - R.at.z; o.err.spot = Math.hypot(dx, dz); o.err.side = Math.abs(-dx * R.uz + dz * R.ux);
        const y = D.rows.filter(r => r.t <= R.t + 1e-7).pop() || D.rows[0], p0 = R.path[0].b, c = y.A.vx * R.ux + y.A.vz * R.uz, k = c > 0.5 ? Math.hypot(R.at.x - p0.x, R.at.z - p0.z) / c : 0; o.err.run = k ? Math.hypot(x.A.x - p0.x - y.A.vx * k, x.A.z - p0.z - y.A.vz * k) : null; }   // run: the same distance toward the rim, but along the way he was really running
      const m = truth && R.men.find(x => x.q === D.by);
      if (m) { const ts = D.tEnd - R.t, rr = D.rows.filter(r => r.t <= D.tEnd + 1e-7).pop(), me = rr.men.get(D.by), X = R.path[Math.max(0, Math.min(R.path.length - 1, Math.round((ts - R.path[0].t) * 60)))]; let h = null, gap = 99, gt = null;
        again(D, { ...R, goes: [[0, 0]], men: [{ ...m, near: true }] }, set(() => false), { trace: { q: D.by, f: (t, b, k, c) => { for (const w of [k, k.both && k.o].filter(Boolean)) { const e = Math.hypot(b.x + w.x - c.q.x, b.feetY + w.y - c.q.y, b.z + w.z - c.q.z); if (e < gap) { gap = e; gt = t; } } if (t <= ts + 1e-6) h = { b, k: { x: k.x, y: k.y, z: k.z, side: k.side, both: k.both } }; } } });
        const rj = D.jumpOf(D.by, R.t), ej = m.h0 > 0.02 ? 0 : R.t0 + R.lag;
        Object.assign(o.err, { near: m.near, ball: Math.hypot(X.q.x - rr.q.x, X.q.z - rr.q.z), ballY: rr.q.y - X.q.y, gap, when: gt === null ? null : ts - gt, inAirAlready: m.h0 > 0.02, jump: rj < 9 ? rj - ej : null, jumped: rj < ts || me.b.feetY > 0.02, feet: h && me ? me.b.feetY - h.b.feetY : null, place: h && me ? Math.hypot(me.b.x - h.b.x, me.b.z - h.b.z) : null, hand: h && me && me.k ? Math.hypot(me.k.x - h.k.x, me.k.y - h.k.y, me.k.z - h.k.z) : null, seen: Math.hypot(m.x - m.now.x, m.z - m.now.z), lag: m.lag - R.lag, dfn: !!(D.by === CTX.dfn), two: me && me.k ? !!me.k.both : null }); }
      O.reads.push(o);
    }
  }
  M.flush = () => { for (const c of closing.splice(0)) finish(c); };
}
// The game loop of --read: bots play, every step's ball and bodies go into one number (--same compares it with the recording on and off).
const READGAME = size => `(() => { ${TS.applyJs(SET)}
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : size === 2 ? "P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true);" : "P.rulesMode = 'half'; if (!P.defOn) defSetOn(true, true); watchSet(true, true);"} __reseed();
  const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, F = new Float64Array(1), U = new Uint32Array(F.buffer); let h = 7, n = 0; const add = v => { F[0] = v; h = Math.imul(h ^ U[0], 16777619); h = Math.imul(h ^ U[1] ^ h >>> 13, 16777619); };
  while (rules.phase !== 'over' && simTime < 2400) { window.__demo.play(1, pad); n++; const b = ballBody.translation(); add(b.x); add(b.y); add(b.z); for (const p of players) if (playerOn(p)) { const t = fivePos(p); add(t.x); add(t.z); add(fiveHigh(p)); } }
  if (globalThis.M151) M151.flush(); return JSON.stringify({ hash: (h >>> 0).toString(16), n, pts: rules.box.home.pts + '-' + rules.box.away.pts, D: globalThis.M151 ? M151.D : [], odd: globalThis.M151 ? M151.odd : 0 }); })()`;
const recordJs = force => `globalThis.M151PARTS = ${JSON.stringify(PARTS)}; (${RECORD.toString()})(${!!force});`;
// the bot's read for the staged cases, where a script and not a bot runs the dunker in: he reads each step as a bot on the ball does, and presses nothing. The man is put on his spot only when the gather begins, so before that he is read there ("where the men really were" means nothing then)
const STAGEREAD = `(() => { let next = 0; homeBot.hist.length = 0; globalThis.SNAP = () => { const V = homeBot.view(), g = pl.finGather, pd = ctl.pending; if (!g && !pd && V.dRim < 8 && ctl.state !== 'free' && globalThis.SPOT) { const x = def.vx, z = def.vz; def.vx = def.vz = 0; if (V.q) V.q = { ...V.q, ...SPOT }; homeBot.dunkHere(V); def.vx = x; def.vz = z; }
  else if ((g && g.kind === 'dunk' || pd && pd.finish === 'dunk' && !pd.slam) && simTime >= next - 1e-9) { next = simTime + 0.1; homeBot.dunkHere(V, true); } }; })();`;
async function reads() {
  const TOT = [], one = async (seed, size, rec, force) => { const c = await createContext({ seed, logMax: 1e6, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: size > 1, defOn: true, rulesMode: size > 1 ? 'full' : 'half', gameMinutes: 10 } }); if (rec) c.run(recordJs(force)); return JSON.parse(c.run(READGAME(size))); };
  TS.print({ build: 'main', settings: SET });
  if (args.includes('--same')) { const [a, b = a] = arg('--games', '1').split('-').map(Number), size = +arg('--size', 5); for (let s = a; s <= b; s++) { const x = await one(s, size, true, false), y = await one(s, size, false, false), ok = x.hash === y.hash && x.n === y.n; console.log(`${size}v${size} seed ${s}: ${x.n} frames, ball and every body: with the recording ${x.hash}, without ${y.hash}: ${ok ? 'the same to the last digit' : 'DIFFER'}`); if (!ok) process.exitCode = 1; } return; }
  if (arg('--from')) { for (const f of arg('--from').split(',')) for (const g of JSON.parse(fs.readFileSync(f, 'utf8'))) TOT.push(g); }
  else if (arg('--games')) { const [a, b = a] = arg('--games').split('-').map(Number), size = +arg('--size', 5); for (let s = a; s <= b; s++) for (const force of args.includes('--chosen') ? [false] : [false, true]) { const g = await one(s, size, true, force); TOT.push({ name: `${size}v${size} seed ${s}`, force, D: g.D, odd: g.odd }); console.log(`${size}v${size} seed ${s}${force ? ', made to dunk where he would not' : ''}: ${g.D.length} dunks begun, ${g.pts}`); } }
  else for (const [ci, c] of CASES.entries()) { const g = { name: c.name, staged: 1, force: false, D: [], odd: 0 }; let diff = 0;
    for (let i = 0; i < N; i++) { const go = async (q, h, rec) => { const x = await createContext({ seed: 1 + i, settings: { defOn: true, mateOn: false } }); if (rec) x.run(recordJs(false)); const src = STAGE(q, i, h).replace('for (let k = 0; k < 240', (rec ? STAGEREAD.replace(/\n/g, ' ') : '') + ' for (let k = 0; k < 240'), r = JSON.parse(x.run(src)); if (rec) { x.run('M151.flush()'); r.M = JSON.parse(x.run('JSON.stringify({ D: M151.D, odd: M151.odd })')); } return r; };
      const free = c.side ? (await go({ ...c, nobody: 1 }, 1)).hand : null, h = free && (free.L || 0) > (free.R || 0) ? -1 : 1, r = await go(c, h, true); g.D.push(...r.M.D); g.odd += r.M.odd; const r0 = await go(c, h, false); if (JSON.stringify([r.stop, r.at, r.made, r.log, r.d, r.v]) !== JSON.stringify([r0.stop, r0.at, r0.made, r0.log, r0.d, r0.v])) diff++; }
    console.log(`${c.name}: ${g.D.length} dunks; with the recording off ${diff ? diff + ' TRIES DIFFER' : 'the same log and numbers in every try'}`); TOT.push(g); }
  if (arg('--out')) fs.writeFileSync(arg('--out'), JSON.stringify(TOT));
  report(TOT);
}
// The tables. Wrong: he thought it safe (under half of his goes stopped) and it was stopped, or the other way.
function report(T) {
  const ok = (p, r) => (p >= 0.5) === r.truth, wr = r => !ok(r.p, r), sum = a => a.reduce((x, y) => x + y, 0), med = a => { a = a.filter(x => typeof x === 'number').sort((x, y) => x - y); return a.length ? a[a.length >> 1].toFixed(2) + ' (' + a[0].toFixed(2) + ' to ' + a[a.length - 1].toFixed(2) + ', ' + a.length + ')' : '-'; };
  const share = W => { const n = PARTS.length, f = k => k < 2 ? 1 : k * f(k - 1), S = PARTS.map(() => 0); for (const r of W) for (let j = 0; j < n; j++) for (let m = 0; m < 1 << n; m++) if (!(m >> j & 1)) { let k = 0; for (let x = m; x; x &= x - 1) k++; S[j] += f(k) * f(n - k - 1) / f(n) * (ok(r.every[m | 1 << j], r) - ok(r.every[m], r)); } return S; };   // each part's mean gain over every order the real values can be put in (Shapley)
  const table = (name, G, of) => { const per = G.map(g => g.D.filter(of).flatMap(d => d.reads)), D = G.flatMap(g => g.D).filter(of); console.log(`\n== ${name}: ${D.length} dunks, stopped ${D.filter(d => d.out === 'stopped').length}, through ${D.filter(d => d.out === 'through').length}, ended otherwise ${D.filter(d => d.out !== 'stopped' && d.out !== 'through').length} (glass, passed, broken off: not read); no first read ${D.filter(d => (d.out === 'stopped' || d.out === 'through') && !d.reads.some(r => r.kind === 'start')).length}; reads not repeated exactly ${sum(G.map(g => g.odd))}`);
    for (const [k, say] of [['start', 'before the gather (his choice)'], ['gather', 'looking again in the gather'], ['air', 'looking again in the air']]) { const R = per.flat().filter(r => r.kind === k), W = R.filter(wr); if (!R.length) continue; const K = R.filter(r => !wr(r)), one = q => per.map(a => a.filter(r => r.kind === k && wr(r) && ok(r.one[q], r)).length);
      console.log(`${say}: ${R.length} reads, ${W.length} wrong (safe but stopped ${W.filter(r => r.truth).length}, stopped but through ${W.filter(r => !r.truth).length}); all real: right in ${R.filter(r => ok(r.all, r)).length} of ${R.length}; only where the men really were at that moment: ${W.filter(r => ok(r.now, r)).length} of the wrong ones right, only their own reaction times: ${W.filter(r => ok(r.lag, r)).length}, both: ${W.filter(r => ok(r.nowlag, r)).length}`);
      const S = k === 'start' && W.length ? share(W) : null; console.log('   part    real value alone: wrong made right | a game (least to most) | right made wrong || all real but this one: wrong' + (S ? ' || its share of the misses' : ''));
      PARTS.forEach((q, j) => { const o = one(q); console.log('   ' + q.padEnd(7), String(sum(o)).padStart(4) + ' of ' + W.length, '|', `${Math.min(...o)} to ${Math.max(...o)}`, '|', K.filter(r => !ok(r.one[q], r)).length + ' of ' + K.length, '||', R.filter(r => !ok(r.but[q], r)).length + ' of ' + R.length, S ? '|| ' + S[j].toFixed(1) + ' of ' + W.length + ` (${(100 * S[j] / W.length).toFixed(0)}%)` : ''); });
      if (S) { const bits = m => PARTS.filter((q, j) => m >> j & 1), least = W.map(r => { for (let n = 1; n <= PARTS.length; n++) { const a = []; for (let m = 1; m < 1 << PARTS.length; m++) if (bits(m).length === n && ok(r.every[m], r)) a.push(bits(m).join('+')); if (a.length) return { n, a }; } return { n: 99, a: [] }; }), c = {}; for (const l of least) for (const a of l.a) c[a] = (c[a] || 0) + 1;
        console.log('   fewest real values that make it right: ' + [1, 2, 3, 4, 5, 6, 7].map(n => [n, least.filter(l => l.n === n).length]).filter(x => x[1]).map(x => `${x[0]} in ${x[1]}`).join(', ') + '; the commonest: ' + Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => x[0] + ' ' + x[1]).join(', ')); }
    }
    const A = D.filter(d => d.out === 'stopped'), E = A.map(d => d.reads.find(r => r.kind === 'start')).filter(Boolean).map(r => r.err), all = D.flatMap(d => d.reads.filter(r => r.kind === 'start')).map(r => r.err); if (!all.length) return; const f = (q, g = E) => med(g.map(e => q(e)));
    console.log(`   how far off, middle (least to most, how many). Every dunk: take-off ${f(e => e.takeoff, all)} s later than he thought, ${f(e => e.spot, all)} m from where he thought (${f(e => e.side, all)} of it to the side of his line to the rim; had he thought on along his own run and not straight at the rim: ${f(e => e.run, all)}), over the rim ${f(e => e.over, all)} s later, jump ${f(e => e.rise, all)} m higher`);
    if (E.length) console.log(`   the stopped ones, at the touch: ball ${f(e => e.ball)} m off along the floor, ${f(e => e.ballY)} m higher; his body ${f(e => e.place)} m off; his hand from his body ${f(e => e.hand)} m off; his feet ${f(e => e.feet)} m higher; the nearest they came in his read ${f(e => e.gap)} m (hand's tip to the ball's middle), ${f(e => e.when)} s before the real touch\n   the touch ${med(A.map(d => d.hitY))} m high, ${f(e => e.end)} s after the ball should be over the rim (more than 0.12 s: ${E.filter(e => e.end > 0.12).length}); his man had jumped ${E.filter(e => e.jumped).length} of ${E.length}; the man was not among those he counted ${E.filter(e => e.near === false).length}`); };
  const st = T.filter(g => g.staged), gm = T.filter(g => !g.staged), any = () => true; for (const g of st) table('staged, ' + g.name, [g], any);
  for (const z of ['5v5', '2v2', '1v1']) { const a = gm.filter(g => g.name.startsWith(z) && !g.force), b = gm.filter(g => g.name.startsWith(z) && g.force); if (a.length) table(`${z}, ${a.length} games, the dunks he chose`, a, any); if (b.length) table(`${z}, the same games, made to dunk: only those he would have turned down`, b, d => !d.worth); }
  if (new Set(gm.map(g => g.name.slice(0, 3))).size > 1) { table('all games, the dunks he chose', gm.filter(g => !g.force), any); if (gm.some(g => g.force)) table('all games, those he would have turned down', gm.filter(g => g.force), d => !d.worth); }
  const R = T.flatMap(g => g.D.filter(d => !g.force || !d.worth).flatMap(d => d.reads)), a = R.filter(r => ok(r.all, r)).length; console.log(`\nLine 1, every part real: right in ${a} of ${R.length} reads (${(100 * a / R.length).toFixed(1)}%)` + (a < 0.95 * R.length ? ': THE SPLIT IS NOT TO BE TRUSTED' : '')); if (a < 0.95 * R.length) process.exitCode = 1;
}
(args.includes('--read') ? reads() : args.includes('--sheet') ? sheet() : args.includes('--nobody') ? nobody() : arg('--games') ? games() : staged()).catch(e => { console.error(e); process.exitCode = 1; });
