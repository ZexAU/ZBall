// catch-arms.js (M160): a man's arms in the 20 pictures after he gets the ball (a pass, a rebound, a steal, a loose ball), in bot games drawn as the game draws them (frame(), src/loop.js).
//   node tools/catch-arms.js [--size 5|2] [--seeds 1,2] [--secs 120] [--set catchArms=0] [--gait classic] [--marker stale] [--list 10]
// For every such man and each of his two hands: how often it is sent further than his arm is long to anything but the ball, how often the arm is straight (elbow over 165 degrees), and how fast the hand
// moves between two pictures (to his body or to the floor, whichever is less: the game keeps its limit in both ways), against the game's own limit for a hand (dribbleHandSpeed by height). Beside it: the same men dribbling, a second or more after they got it.
// It also prints a sum over every player's place and the ball at every step, so that off and on can be shown to be the same game.
// --frame: through the game's own frame() from end to end, its loop and its drawing, nothing of it copied here (another run of the game than without, so compare the counts).
// --person: no bots' game: a person on the ball in free play who runs about, passes to his team-mate and calls the ball back.
// --pass (M169): the passes instead: for every pass to a team-mate, the passer's first picture of the wind-up, the first picture the catcher's hands are sent out (src/skeleton.js skelOut), how far his nearer palm is
//   from the ball in the last picture before the catch, his fastest hand against the limit from the pass's beginning to the catch, and his arms over 165 degrees in that time. --strip T,T,..: also each pass's figures as numbers for tools/catch-strip.js.
// --marker stale: the ball hand's marker is left where the last picture put it, as tools/meet-sheet.js did until M160 (the game sets it anew before each picture).
'use strict';
const { open, launch, ROOT } = require('./page'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, SECS = +arg('--secs', 120), SIZES = arg('--size', '5,2').split(',').map(Number), SEEDS = arg('--seeds', '1,2').split(',').map(Number), STALE = arg('--marker', '') === 'stale', FRAME = args.includes('--frame'), PERSON = args.includes('--person'), LIST = +arg('--list', 0), PASS = args.includes('--pass'), SET = TS.fromArgs(args).settings;
const GAME = (SIZE, SEED) => `(() => { let s = ${SEED} >>> 0; const game = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, own = Math.random; Math.random = game;
  ${TS.applyJs(SET)}
  gameMenu.stopBackdrop(); gameMenu.close(); ${PERSON ? "P.rulesMode = 'off'; mateSetOn(true, true); rulesStart();" : SIZE === 5 ? 'fiveWatch();' : "P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true);"}
  const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, figs = new Map(), sd = skelDraw, sp = skelPose, ang = (a, b, c) => { const u = vsub(a, b), v = vsub(c, b); return Math.acos(Math.max(-1, Math.min(1, vdot(u, v) / (vlen(u) * vlen(v) || 1)))) * 180 / Math.PI; };
  ${FRAME ? 'renderer.render = () => {};' : ''} let F = null, aims = [], aimS = []; const ik = ik2; ik2 = (S, T, a, b, pole) => { if (!aimS.includes(S)) { aimS.push(S); aims.push(T); } return ik(S, T, a, b, pole); }; skelPose = f => { F = f; aims = []; aimS = []; const r = sp(f); r.aim = { L: aims[2], R: aims[3] }; return r; };   // (skelPose solves two legs, then the left arm and the right)
   skelDraw = (rig, pose) => { figs.set(rig, { f: F, J: pose.J, k: pose.k, aim: pose.aim }); sd(rig, pose); };
  let outAt = null; if (${PASS}) { const so = skelOut; skelOut = (...a) => { const r = so(...a); if (r && outAt === null) outAt = simTime; return r; }; }
  const PS = []; let pr = null;   // M169: the passes
  const R = { ev: [], drib: { n: 0, ball: 0, free: 0 }, sum: 0, PS }, prev = new Map(), has = () => ctl.state === 'held' || ctl.state === 'dribble' ? CTX.att : ctl.state === 'mate' ? CTX.off : null; let was = has(), last = was, clock = performance.now() + 1000, src = '', e = null, got = null;
  for (let k = 0; k < ${SECS} * 60; k++) {
    if (${FRAME}) { const w0 = ctl.state === 'free' && loose ? loose.src : null; frame(clock += 1000 / 60); if (w0) src = w0; } else for (let i = 0; i < 2; i++) { const w0 = ctl.state === 'free' && loose ? loose.src : null; ${PERSON ? 'if (!i && k % 450 === 0) window.__demo.recallBall(); window.__demo.sim(1, 0.7 * Math.sin(k / 70), 0.7 * Math.cos(k / 45), i === 0 && k % 75 === 40 ? { pass: true } : {});' : 'window.__demo.play(1, pad);'} if (w0) src = w0; const b = ballBody.translation(); let h = b.x * 3 + b.y * 5 + b.z * 7; for (const p of players) if (playerOn(p)) { const q = fivePos(p); h = h * 1.0001 + q.x * 11 + q.z * 13; } R.sum = (R.sum * 0.999983 + h) % 1e6; }
    if (!${FRAME}) { const { bp, pp } = renderState(1, 1 / 60); Math.random = own; ${STALE ? '' : "{ let hp = playerHandPos(pp, player.rotation.y, bp); if (!ctl.pending) hp = reachHandMarker('you', hp); handMesh.position.set(hp.x, hp.y, hp.z); drawFinishArm(pp, player.rotation.y, hp); }"} drawSkeletons(pp, player.rotation.y); Math.random = game; }
    const now = has(); if (now && now !== was) { if (e) R.ev.push(e); got = { p: now, t: simTime }; e = (${PERSON} || rules.phase === 'live') && !rules.inbound ? { t: simTime, id: now.id, how: last === null ? 'start' : last.team !== now.team ? (src.includes('pass') || src === 'Lob' ? 'steal' : 'other side') : last === now ? 'own' : src, from: last && last.id, n: 0, far: [], str: { ball: 0, free: 0 }, mx: { ball: 0, free: 0 }, v: 0, shot: false, vat: null, p: now } : null; } if (now) last = now; else if (ctl.state === 'free' && e && e.n < 20) e.left = true; was = now;
    const meas = p => { const g = figs.get(p.skel); if (!g) return null; const { f, J, k: K } = g, b = ballMesh.position, arm = K.upper + K.fore + K.hand * 0.5, out = {}; let d = {}; for (const n of ['L', 'R']) d[n] = vlen(vsub(J['palm' + n], b)); const bh = p === CTX.att && ctl.state === 'dribble' ? (stance.hand > 0 ? 'R' : 'L') : f.hands.mark || (d.L < d.R ? 'L' : 'R');
      const fx = Math.sin(f.yaw), fz = Math.cos(f.yaw); for (const n of ['L', 'R']) { const q = J['palm' + n], x = q.x - f.x, z = q.z - f.z, T = g.aim[n]; out[n] = { ball: n === bh, el: ang(J['sh' + n], J['elbow' + n], J['wrist' + n]), far: vlen(vsub(T, J['sh' + n])) - arm, tb: vlen(vsub(T, b)), l: { x: x * fz - z * fx, y: q.y - f.feetY, z: x * fx + z * fz }, q: _v(q.x, q.y, q.z) }; } out.lim = P.dribbleHandSpeed * f.H / 1.9; out.H = f.H; return out; };
    const cur = new Map(); for (const p of players) if (playerOn(p) && p.skel) { const m = meas(p); if (m) cur.set(p, m); }
    if (e && e.n < 20) { const m = cur.get(e.p), q = prev.get(e.p); if (m) { for (const n of ['L', 'R']) { const a = m[n], w = a.ball ? 'ball' : 'free'; if (a.far > 0.02 && a.tb > 0.35) e.far.push([e.n, w, +(a.far).toFixed(2)]); if (a.el > 165) e.str[w]++; e.mx[w] = Math.max(e.mx[w], a.el); if (q) { const v = Math.min(vlen(vsub(a.l, q[n].l)), vlen(vsub(a.q, q[n].q))) * 60 / m.lim; if (v > e.v) { e.v = v; e.vat = [e.n, w, ctl.state, ctl.pending && (ctl.pending.finish || ctl.pending.kind)]; } } } } if (ctl.pending && ctl.pending.kind === 'shot') e.shot = true; e.n++; }
    if (got && ctl.state === 'dribble' && CTX.att === got.p && simTime - got.t > 1 && !ctl.pending) { const m = cur.get(got.p); if (m) { R.drib.n++; for (const n of ['L', 'R']) if (m[n].el > 165) R.drib[m[n].ball ? 'ball' : 'free']++; } }
    if (${PASS}) {
      const pd = ctl.pending, pass = pd && !pd.finish && pd.kind !== 'shot' && pd.target === 'mate' && P.mateOn;
      if (!pr && pass) { pr = { t0: simTime - pd.t, to: CTX.off.id, p: CTX.off, kind: pd.kind, out: null, near: null, v: 0, vat: null, str: 0, n: 0, end: '', from: CTX.att.id }; outAt = null; }
      if (pr) {
        if (pr.out === null && outAt !== null) pr.out = outAt - pr.t0;
        const m = cur.get(pr.p), q = prev.get(pr.p);
        if (has() === pr.p) { pr.end = 'caught'; pr.tc = simTime - pr.t0; }
        else if (!(pass && CTX.off === pr.p) && !(ctl.state === 'free' && mate.receiving && CTX.off === pr.p)) pr.end = ctl.state === 'free' ? 'loose' : 'other';
        if (!pr.end && m) { pr.n++; const b = ballMesh.position; pr.near = Math.min(...['L', 'R'].map(n => vlen(vsub(m[n].q, b))));
          for (const n of ['L', 'R']) { if (m[n].el > 165) { pr.str++; if (m[n].l.y > 0.55 * m.H) pr.up = (pr.up || 0) + 1; (pr.sx = pr.sx || []).push([+(simTime - pr.t0).toFixed(3), n, Math.round(m[n].el), +m[n].far.toFixed(2), +m[n].l.y.toFixed(2)]); } if (q) { const v = Math.min(vlen(vsub(m[n].l, q[n].l)), vlen(vsub(m[n].q, q[n].q))) * 60 / m.lim; if (v > pr.v) { pr.v = v; pr.vat = +(simTime - pr.t0).toFixed(3); } } } }
        if (pr.end) { delete pr.p; PS.push(pr); pr = null; outAt = null; }
      }
    }
    prev.clear(); for (const [p, m] of cur) prev.set(p, m);
  }
  if (e) R.ev.push(e); for (const x of R.ev) delete x.p; return JSON.stringify(R); })()`;
const P_REACT = 0.2;   // meetReact (src/tuning.js)
(async () => {
  const b = await launch(); let bad = 0;
  for (const size of SIZES) for (const seed of SEEDS) {
    const { page, errors } = await open(b, ROOT, { freeze: true, noTitle: true }), r = JSON.parse(await page.evaluate(GAME(size, seed))); await page.close(); if (errors.length) console.log('errors', errors.slice(0, 3));
    const E = r.ev, pics = E.reduce((a, x) => a + x.n, 0), pc = (a, n) => (100 * a / (n || 1)).toFixed(0) + '%', st = w => pc(E.reduce((a, x) => a + x.str[w], 0), pics) + ' of pictures, in ' + E.filter(x => x.str[w]).length + ' of ' + E.length, far = E.filter(x => x.far.length), hows = {}; for (const x of E) hows[x.how] = (hows[x.how] || 0) + 1;
    bad += far.length + E.filter(x => x.v > 1.02).length;
    console.log(`${size}v${size} seed ${seed}: ${E.length} times a man got the ball (${Object.entries(hows).map(([k, v]) => k + ' ' + v).join(', ')}), ${E.filter(x => x.shot).length} shot within the 20 pictures`);
    console.log(`  a hand sent further than his arm to anything but the ball: ${far.length} men (${far.reduce((a, x) => a + x.far.length, 0)} pictures, the furthest ${Math.max(0, ...far.flatMap(x => x.far.map(y => y[2]))).toFixed(1)} m too far)`);
    console.log(`  straight arm (over 165): the ball's ${st('ball')}; the free one ${st('free')}. Dribbling later: ${pc(r.drib.ball, r.drib.n)}, ${pc(r.drib.free, r.drib.n)} of ${r.drib.n} pictures`);
    console.log(`  fastest hand between two pictures, in the limit: ${Math.max(0, ...E.map(x => x.v)).toFixed(2)}; over it ${E.filter(x => x.v > 1.02).length} men. The game: ${r.sum.toFixed(6)}`);
    if (PASS) { const C = r.PS.filter(x => x.end === 'caught'), w = C.filter(x => x.out !== null), q = a => a.length ? [Math.min(...a), a.sort((x, y) => x - y)[a.length >> 1], Math.max(...a)].map(v => v.toFixed(2)).join(' / ') : '-';
      console.log(`  passes to a team-mate: ${r.PS.length}, caught ${C.length} (${Object.entries(r.PS.reduce((a, x) => (a[x.end] = (a[x.end] || 0) + 1, a), {})).map(([k, v]) => k + ' ' + v).join(', ')})`);
      console.log(`  caught: hands sent out in ${w.length}; from the passer's beginning (s, least / middle / most) ${q(w.map(x => x.out))}, sooner than ${P_REACT}: ${w.filter(x => x.out < P_REACT - 1e-6).length}; the catch from the beginning ${q(C.map(x => x.tc))}`);
      console.log(`  nearer palm to the ball in the last picture before the catch (m): ${q(C.filter(x => x.near !== null).map(x => x.near))}`);
      console.log(`  fastest hand, in the limit: ${Math.max(0, ...C.map(x => x.v)).toFixed(2)}; over it ${C.filter(x => x.v > 1.02).length}. Arms over 165 degrees from the pass's beginning to the catch: ${C.reduce((a, x) => a + x.str, 0)} hand-pictures of ${C.reduce((a, x) => a + 2 * x.n, 0)}, of them with the palm over 0.55 of his height (not hanging at his side) ${C.reduce((a, x) => a + (x.up || 0), 0)}`);
      if (LIST) for (const x of C.filter(x => x.v > 1.02 || x.str).slice(0, LIST)) console.log('   ', x.t0.toFixed(2), x.from, '->', x.to, x.kind, 'out', x.out === null ? '-' : x.out.toFixed(3), 'caught', x.tc.toFixed(3), 'palm', x.near === null ? '-' : x.near.toFixed(2), 'speed', x.v.toFixed(2), 'at', x.vat, 'straight', x.str, x.sx ? JSON.stringify(x.sx.slice(0, 6)) : '');
      bad += C.filter(x => x.v > 1.02 || (x.out !== null && x.out < P_REACT - 1e-6)).length; continue; }
    if (LIST) for (const x of E.filter(x => x.far.length || x.v > 1.02 || x.str.free + x.str.ball > 6).slice(0, LIST)) console.log('   ', x.t.toFixed(2), x.id, 'from', x.from, x.how, 'far', JSON.stringify(x.far.slice(0, 4)), 'straight ball/free', x.str.ball, x.str.free, 'speed', x.v.toFixed(2), JSON.stringify(x.vat), x.shot ? 'shot' : '');
  }
  await b.close(); process.exitCode = bad ? 1 : 0;
})();
