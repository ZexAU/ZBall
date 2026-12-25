// newman-check.js (M178): the man of Trial A6 in the game (src/newman/, ?man=new) beside A6's own files, headless.
//   node tools/newman-check.js same [--secs 20] [--n 20]   the same sticks through A6's own files (branch motion-oneshot, commit 9fa8dbd) and through the game: how far any joint and the ball are apart (line 2)
//   node tools/newman-check.js hand [--show]               shots off the dribble, layups, dunks, balls picked up: does each go out, does he go on after it; the feet, the joints and the wait at each change of hands (line 3)
//   node tools/newman-check.js make                        200 shots from three spots, him and today's man (line 4)
//   node tools/newman-check.js green [--button] [--why]     M202: the same hold of the stick, him and today's man: green at the same holds; how long from the tilt to the ball leaving. M205: his hold is counted from when his bar appears
//   node tools/newman-check.js bar [--n 50]                 M205: from the tilt to his first movement, the bar, the hop and the ball leaving, let go in the green
//   node tools/newman-check.js l2 [--n 20]                  M205: L2 with the ball: which way he faces, how fast, how low; a defender beside him; L2 just after the tilt and the shot out of it, with X
//   node tools/newman-check.js one [--n 10] [--seed 1]    M207: whole games of his one against one, made-up people on both sides: do they end, does anybody stand stuck; at each change of the ball how far a drawn body is from its man and how far a joint goes in one picture
//   node tools/newman-check.js knock     M202: a ball knocked out of his dribble keeps the knock
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), { createContext, bootFiles, ROOT } = require('../sim/context');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : d; }, REST = { x: 0, y: 0, m: 0 }, FROM = '9fa8dbd', BRANCH = 'motion-oneshot';
const MAN_FILES = (() => { const m = fs.readFileSync(path.join(ROOT, 'src/boot.js'), 'utf8').match(/MAN_FILES = \[([\s\S]*?)\]/); return m[1].match(/'([^']+)'/g).map(s => s.slice(1, -1)); })();
// the visit, in Node: his files before main.js, Practice, he alone
async function visit(o = {}) {
  const g = await createContext({ seed: o.seed || 1, log: o.log !== undefined ? o.log : false, files: [...bootFiles().slice(0, -1), ...MAN_FILES, 'main'], settings: o.settings });
  g.run('var __manVisit = true;  nmStart(); camYaw = isoYawTarget = 0;');   // camera from behind the world's +z: stick right is +x, forward is -z
  return g;
}
const step = (g, pad) => { g.ctx.__pad = { x: 0, y: 0, sprint: false, protect: false, jump: false, shoot: false, pass: false, lob: false, bounce: false, reset: false, dribble: false, rs: REST, ...pad }; g.run('applyControl(__pad, simTime * 1000); stepOnce(1 / P.hz);'); };
// A6's own files, as the trial page has them. The sines are the game's (src/newman/maths.js), as if the page were opened in a browser that has those; own: Node's (--node-maths)
function a5(own) {
  try { execFileSync('git', ['cat-file', '-e', FROM], { cwd: ROOT, stdio: 'ignore' }); } catch (e) { execFileSync('git', ['fetch', '--depth', '20', 'origin', BRANCH], { cwd: ROOT, stdio: 'ignore' }); }
  const M = own ? Math : require('../src/newman/maths.js'), text = f => execFileSync('git', ['show', FROM + ':tools/motion-oneshot/man-a/' + f], { cwd: ROOT, maxBuffer: 1 << 28, encoding: 'utf8' });
  const src = ['pool.js', 'pool-ball.js', 'arms.js', 'man.js', 'ball.js'].map(text).join('\n');
  return new Function('Math', 'module', (own ? src : src.replace('((T + t) ** 3 - T ** 3)', '((T + t) * (T + t) * (T + t) - T * T * T)').replace('(h3 ** 3 - p.T ** 3)', '(h3 * h3 * h3 - p.T * p.T * p.T)')) + '\nreturn { Man, Ball: BallOf(Man) };')(M, undefined);
}
const rng = s => () => (s = (s * 48271) % 2147483647) / 2147483647;
// a stick that wanders: a new way every 0.3 to 1.2 s, a fifth of them let go, a fifth half; drawn back to the middle of the floor so that no wall is met; hands every 0.6 to 2 s
function sticks(i, secs) { const r = rng(7001 + 977 * i), S = []; let t = 0; while (t < secs) { S.push({ t, q: r(), g: r() * 2 * Math.PI, thrown: r() < 0.3 }); t += 0.3 + 0.9 * r(); } const X = []; t = 0.8; while (t < secs) { X.push(t); t += 0.6 + 1.4 * r(); } return { S, X }; }
async function same() {
  const { Man, Ball } = a5(process.argv.includes('--node-maths')), g = await visit(), SECS = +arg('--secs', 20), N = +arg('--n', 20), rows = [];
  const names = Man.keys;
  for (const [kind, n] of [['ball', N], ['free', Math.min(5, N)], ['low, no ball', Math.min(5, N)]]) {
    let worst = 0, at = '', worstB = 0, off = 0, far = 0;
    for (let i = 0; i < n; i++) {
      const { S, X } = sticks(i + (kind === 'ball' ? 0 : kind === 'free' ? 100 : kind === 'low' ? 200 : 300), SECS), has = !/free|no ball/.test(kind), low = /low/.test(kind);
      g.run(`${has ? '' : "setState('free', 'test'); "}nmReset({ x: 0, z: 0, yaw: 0, ball: ${has} });${has ? '' : ' ballBody.setTranslation({ x: 13, y: 0.12, z: 9 }, true); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true); ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);'}`);
      const m = Man.make({ x: 0, z: 0, yaw: 0 }); let J = Man.step(m, { x: 0, z: 0 }, 1 / 120); const b = has ? Ball.make(m, J) : null; let k = 0, w = 0, st = { x: 0, z: 0 }, parted = 0;
      for (let s = 0; s < SECS * 120; s++) {
        const t = s / 120; while (k < S.length && S[k].t <= t) { const e = S[k++], l = e.q < 0.15 ? 0 : e.q < 0.3 ? 0.5 : 1; let a = e.g; if (e.thrown && Math.hypot(st.x, st.z) > 0.5) a = Math.atan2(-st.x, -st.z); if (Math.abs(m.x) > 7 || Math.abs(m.z) > 3) a = Math.atan2(-m.x, -m.z); st = { x: l * Math.sin(a), z: l * Math.cos(a) }; }
        if (Math.abs(m.x) > 10 && st.x * m.x > 0 || Math.abs(m.z) > 5.5 && st.z * m.z > 0) { const a = Math.atan2(-m.x, -m.z); st = { x: Math.sin(a), z: Math.cos(a) }; }   // before a wall
        const X_ = w < X.length && X[w] <= t; if (X_) { w++; if (b) Ball.swap(b); }
        // the stick as the game makes it out of the pad, bit for bit (camYaw 0)
        const pad = { x: st.x, y: -st.z }; const sx = 1 * pad.x + -0 * pad.y, sz = 0 * pad.x + -1 * pad.y; J = b ? Ball.go(b, m, { x: sx, z: sz, low }, 1 / 120) : Man.step(m, { x: sx, z: sz, low }, 1 / 120);
        step(g, { ...pad, protect: low, jump: X_ && has }); const q = g.run('NM'); let d = 0, nm = '';
        for (const n of names) { const e = Math.hypot(J[n].x - q.J[n].x, J[n].y - q.J[n].y, J[n].z - q.J[n].z); if (e > d) { d = e; nm = n; } }
        const p = g.run('playerBody.translation()'), bd = b ? (e => Math.hypot(b.x - e.x, b.y - e.y, b.z - e.z))(g.run('ballBody.translation()')) : 0; off = Math.max(off, Math.hypot(p.x - m.x, p.z - m.z)); far = Math.max(far, Math.abs(m.x), Math.abs(m.z));
        if (Math.max(d, bd) > 0.01 && !parted) parted = t; if (d > worst) { worst = d; at = nm + ' stick ' + i + ' at ' + t.toFixed(2); } if (bd > worstB) worstB = bd;
        if (d > 0.5) break;
      }
      if (parted) console.log('  ' + kind + ' stick ' + i + ' parts at ' + parted.toFixed(2) + ' s');
    }
    rows.push(worst <= 0.01 && worstB <= 0.01); console.log(kind.padEnd(13), n, 'sticks of', SECS, 's: joints at most', (worst * 1000).toFixed(3), 'mm apart (' + at + '), ball', (worstB * 1000).toFixed(3), 'mm, the game\'s body to his', (off * 1000).toFixed(3), 'mm, farthest out', far.toFixed(1), 'm');
  }
  console.log(rows.every(Boolean) ? 'He is the man of A6' : 'HE IS NOT THE MAN OF A6'); if (!rows.every(Boolean)) process.exitCode = 1;
}
/* THE CHANGES OF HANDS. Every step's drawn joints are kept (NM.F). At each change (NM.who): the foot that stood glides how far while it is still on the floor; the fastest joint in the quarter second of the change beside the
   fastest in the half second before and after it */
const JN = `(() => { const f = F => { const o = {}; for (const n of ['P0','nb','head']) o[n] = [F[n].x, F[n].y, F[n].z]; for (const n of ['hip','knee','ank','heel','ball','tip','sh','el','wr','hd']) for (const s of [1, -1]) o[n + s] = [F[n][s].x, F[n][s].y, F[n][s].z]; return o; }, o = f(NM.F), G = NM.who === 'game' && NM.G ? f(NM.G) : null;
  return JSON.stringify({ who: NM.who, mode: stance.mode, st: ctl.state, pend: ctl.pending ? ctl.pending.finish || ctl.pending.kind : pl.finGather ? 'gather' : null, ball: !!NM.b, g: pl.grounded, down: NM.m.foot.map(f => f.down), t: simTime, G, v: Math.hypot(pl.vx, pl.vz), J: o, pf: ANIM.player.pf ? ANIM.player.pf.map(f => f.st === 'plant') : null, b: (b => [b.x, b.y, b.z])(ballBody.translation()), miss: NM.b ? NM.b.apart : 0 }); })()`;
const grab = g => JSON.parse(g.run(JN)), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
function changes(R) {
  const out = [], V = R.map((r, i) => { const o = {}; for (const k in r.J) o[k] = i ? dist(r.J[k], R[i - 1].J[k]) * 120 : 0; return o; }), W = R.map((r, i) => { if (!i || !r.G || !R[i - 1].G) return null; const o = {}; for (const k in r.G) o[k] = dist(r.G[k], R[i - 1].G[k]) * 120; return o; });
  for (let i = 1; i < R.length; i++) if (R[i].who !== R[i - 1].who || R[i].who === 'man' && R[i].ball && !R[i - 1].ball) {
    const to = R[i].who !== R[i - 1].who ? R[i].who : 'ball', end = Math.min(R.length - 1, i + 30); let glide = 0, which = '';
    for (const [k, s] of [[0, 1], [1, -1]]) { const n = 'ball' + s; if (R[i - 1].J[n][1] > 0.05 || (to === 'game' ? !R[i - 1].down[k] : !(R[i - 1].g))) continue; let d = 0; const a = R[i - 1].J[n]; for (let j = i; j <= end + 30 && j < R.length; j++) { if (R[j].J[n][1] > 0.05 || (to === 'game' && R[j].pf && !R[j].pf[k])) break; d = Math.max(d, Math.hypot(R[j].J[n][0] - a[0], R[j].J[n][2] - a[2])); if (to === 'game' ? !R[j].g : !R[j].down[k]) break; } if (d > glide) { glide = d; which = n; } }
    // each joint beside its own fastest before and after (own); and beside the game's own shot or finish too, whose arms are quicker than any dribble's (game)
    const peak = (k, a, b, U = V) => { let v = 0; for (let j = Math.max(1, a); j < Math.min(R.length, b); j++) if (U[j]) v = Math.max(v, U[j][k]); return v; }; let own = { q: 0 }, game = { q: 0 };
    for (const k in V[i]) { const v = peak(k, i, end), ref = Math.max(1, peak(k, i - 60, i), peak(k, end, end + 60)), g = peak(k, i + 1, end, W), a = v / ref, b = v / Math.max(ref, g); if (a > own.q) own = { q: a, k, v, ref, g }; if (b > game.q) game = { q: b, k, v, ref, g }; }
    out.push({ i, t: R[i].t, to, glide, which, own, game, ratio: own.q, pend: R[i].pend });
    if (to === 'game' && R[i].pend === 'shot') { let gap = 0; for (let j = i; j < R.length && R[j].pend === 'shot'; j++) { const c = R[j].J, m = [1, -1].map(s => dist(R[j].b, [0, 1, 2].map(k => (c['wr' + s][k] + c['hd' + s][k]) / 2))); gap = Math.max(gap, Math.min(...m)); } out[out.length - 1].gap = gap; }
  }
  return out;
}
const mid = a => a.slice().sort((x, y) => x - y)[a.length >> 1], pct = (a, p) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(p * a.length))];
// one scene: he starts at (x, z) going some way; ask at ask s; then on for the rest
async function scene(g, o) {
  g.run(`setState('free', 'test'); ctl.cooldown = 0; ctl.lastRelease = null; ctl.incoming = null; ctl.buffer = null; Object.assign(stickShot, newStickShot()); pl.finGather = null; pl.dunkGrip = null; CTX.att.fat && fatReset && 0; P.newMan = ${o.today ? 0 : 1}; ` + (o.today ? `NM.b = null; Object.assign(pl, newPl(), { yaw: ${o.yaw}, grounded: true }); ctl.pending = null; playerBody.setTranslation({ x: ${o.x}, y: PLFEET, z: ${o.z} }, true); playerBody.setNextKinematicTranslation({ x: ${o.x}, y: PLFEET, z: ${o.z} }); ballBody.setTranslation({ x: ${o.x}, y: 1, z: ${o.z} }, true); setState('dribble', 'test'); ctl.phase = 'hand'; stance.hand = 1;` : `nmReset({ x: ${o.x}, z: ${o.z}, yaw: ${o.yaw}, ball: ${o.ball !== false} });`) + (o.loose ? `ballBody.setGravityScale(1, true); ballBody.setTranslation(${JSON.stringify(o.loose.p)}, true); ballBody.setLinvel(${JSON.stringify(o.loose.v)}, true); ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);` : ''));
  const R = [], n = Math.round(o.secs * 120); let asked = null, out = null, up = null;
  for (let i = 0; i < n; i++) {
    const t = i / 120, p = { x: 0, y: 0 }, s = o.stick(t, R[R.length - 1]); p.x = s[0]; p.y = -s[1];
    if (o.ask !== undefined && t >= o.ask) { if (o.dunk) p.sprint = true; if (up === null || t < up) p.rs = { x: 0, y: 1, m: 1 }; const m = JSON.parse(g.run('JSON.stringify((w => [w !== null || !!(ctl.pending && ctl.pending.held), w !== null ? w : ctl.pending ? shotMeterValue(ctl.pending) : 0, shooterRelease(pl).at])(nmOn() ? nmMeter() : null))')); if (up === null && m[0] && m[1] >= m[2] - 0.01) up = t; if (up === null && t > o.ask + 1.6) up = t; }
    if (o.l2 && o.l2(t)) p.protect = true; if (o.jump !== undefined && Math.abs(t - o.jump) < 0.004) p.jump = true;
    step(g, p); if (!o.today && !o.quiet) R.push(grab(g)); else if (o.pose) { g.run('nmGamePose(1 / P.hz); NM.who = "game"; NM.F = NM.G'); R.push(grab(g)); } const st = g.run('ctl.state'); if (asked === null && o.ask !== undefined && t >= o.ask) asked = t; if (out === null && asked !== null && st === 'free') out = t - asked;
  }
  return { R, out, state: g.run('ctl.state'), who: o.today ? 'today' : g.run('NM.who'), log: g.run('window.__log.lines().slice(-60).join("\\n")') };
}
const HOOP = 12.425;
function scenes(kind, n) {
  const r = rng(4242 + kind.length * 101), A = [];
  for (let i = 0; i < n; i++) {
    if (kind === 'shot') { const x = 5 + 5 * r(), z = -5 + 10 * r(), stand = i % 4 === 0, a = r() * 6.2832, yaw = r() * 6.2832; A.push({ x, z, yaw, secs: 4.2, ask: 0.9 + 0.8 * r(), stick: t => stand || t > 1.9 && t < 2.6 ? [0, 0] : [Math.sin(a + (t > 2.6 ? 2 : 0)), Math.cos(a + (t > 2.6 ? 2 : 0))] }); }
    if (kind === 'layup' || kind === 'dunk') { const a = (r() - 0.5) * 2.2, d = 5.5 + 2.5 * r(), x = HOOP - d * Math.cos(a), z = d * Math.sin(a), yaw = Math.atan2(HOOP - x, -z), at = kind === 'dunk' ? 3.2 + 0.6 * r() : 2.2 + 1.3 * r(); const o = { x, z, yaw, secs: 5, ask: 99, dunk: kind === 'dunk' }; o.stick = (t, q) => { if (!q || !q.J.P0 || t > (o.ask === 99 ? 99 : o.ask + 1)) return t > 3.5 ? [Math.sin(yaw + 2.5), Math.cos(yaw + 2.5)] : [0, 0]; const dx = HOOP - 0.3 - q.J.P0[0], dz = -q.J.P0[2], l = Math.hypot(dx, dz); if (l < at && o.ask === 99) o.ask = t; return [dx / l, dz / l]; }; A.push(o); }
    if (kind === 'shield') { const x = -5 + 10 * r(), z = -3 + 6 * r(), a = r() * 6.2832, on = 0.8 + 0.6 * r(), off = on + 0.5 + r(), a2 = r() * 6.2832; A.push({ x, z, yaw: r() * 6.2832, secs: off + 2, l2: t => t >= on && t < off, stick: t => t < off && i % 4 === 0 ? [0, 0] : t < on + 0.3 ? [Math.sin(a), Math.cos(a)] : t < off + 1 ? [Math.sin(a2), Math.cos(a2)] : [-Math.sin(a2), -Math.cos(a2)] }); }
    if (kind === 'pick') { const x = -4 + 8 * r(), z = -4 + 8 * r(), a = r() * 6.2832, d = 1.5 + 3 * r(), roll = i % 3 === 0, bounce = i % 3 === 1, still = i % 5 === 4, b = { p: { x: x + d * Math.sin(a), y: bounce ? 1.5 : 0.12, z: z + d * Math.cos(a) }, v: { x: roll ? 1.5 * Math.sin(a + 1.5) : still ? -2.5 * Math.sin(a) : 0, y: 0, z: roll ? 1.5 * Math.cos(a + 1.5) : still ? -2.5 * Math.cos(a) : 0 } }; const o = { x, z, yaw: a + (r() - 0.5) * 2, ball: false, loose: b, secs: 5 }; let got = null; o.stick = (t, q) => { if (!q) return [0, 0]; if (q.ball && got === null) got = t; if (got !== null) return t - got < 0.3 && i % 2 ? [0, 0] : [Math.sin(a + 1), Math.cos(a + 1)]; if (still && t < 3) return [0, 0]; if (!q.b) return [0, 0]; const dx = q.b[0] - q.J.P0[0], dz = q.b[2] - q.J.P0[2], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; }; A.push(o); }
  }
  return A;
}
async function hand() {
  const g = await visit({ log: true }); if (arg('--set', '')) g.run(arg('--set', '')); const show = process.argv.includes('--show'), N = +arg('--n', 0); let bad = 0;
  for (const [kind, n] of [['shot', 40], ['layup', 20], ['dunk', 10], ['pick', 20], ['shield', 20]]) {
    if (arg('--only', kind) !== kind) continue; g.run('P.jumpSpeed = ' + (kind === 'dunk' ? 5.6 : 4.6));   // the usual player's hand does not get over the rim at a jog: a springier one for the dunks
     const S = scenes(kind, N || n), all = [], wait = [], wait0 = [], fast0 = [], kinds = {}; let went = 0, on = 0, i = 0;
    for (const o of S) {
      const q = await scene(g, o), C = changes(q.R), was = [...new Set(q.R.map(r => r.pend).filter(Boolean))].join('+'); kinds[was] = (kinds[was] || 0) + 1;
      const good = kind === 'shield' ? q.R.some(r => r.mode === 'protect') && q.R.every(r => r.st === 'dribble') : kind === 'pick' ? q.R.some(r => r.ball) : q.out !== null; went += good; const last = q.R[q.R.length - 1], goes = last.who === 'man' && last.g && (!/pick|shield/.test(kind) || last.ball); on += goes;
      if (kind === 'shot') { wait.push(q.out); const y = await scene(g, { ...o, today: true, pose: true }); wait0.push(y.out); { const k = y.R.findIndex(r => r.pend), v = [0, '']; for (let j = k; j < k + 30; j++) for (const n in y.R[j].J) { const d = dist(y.R[j].J[n], y.R[j - 1].J[n]) * 120; if (d > v[0]) { v[0] = d; v[1] = n; } } fast0.push(v); } g.run('P.newMan = 1'); }
      for (const c of C) { all.push(c); if (show && (c.glide > 0.05 || c.ratio > 1.5)) console.log('   ', kind, i, 'at', (c.i / 120).toFixed(2), 'to', c.to, c.pend || '', 'glide', (c.glide * 100).toFixed(1), c.which, ...['own', 'game'].flatMap(n => ['|', n, c[n].q.toFixed(2), c[n].k, c[n].v.toFixed(1), 'm/s, before and after', c[n].ref.toFixed(1) + ', the game\'s', c[n].g.toFixed(1)])); }
      if (show && (!good || !goes)) console.log('   ', kind, i, 'DID NOT', good ? 'go on' : 'go out', JSON.stringify({ who: last.who, st: last.st, pend: last.pend, g: last.g, ball: last.ball, ask: o.ask }), show && process.argv.includes('--log') ? q.log : ''); i++;
    }
    if (!all.length) { bad += S.length - went + S.length - on; console.log(kind.padEnd(6), S.length + ':', 'went out', went + ', he goes on', on, '| the body never changes hands'); continue; }
    const gl = all.map(c => c.glide), ra = all.map(c => c.ratio), rg = all.map(c => c.game.q), gb = gl.filter(v => v > 0.05).length, rb = ra.filter(v => v > 1.5).length; bad += S.length - went + S.length - on + gb + rb;
    console.log(kind.padEnd(6), S.length + ':', 'went out', went + ', he goes on', on, '|', all.length, 'changes of hands: standing foot glides, middle', ((mid(gl) || 0) * 100).toFixed(1), 'most', (Math.max(...gl) * 100).toFixed(1), 'cm (' + gb + ' over 5) | fastest joint beside before and after, middle', mid(ra).toFixed(2), 'most', Math.max(...ra).toFixed(2), '(' + rb + ' over 1.5); the game\'s own shot counted too', mid(rg).toFixed(2), Math.max(...rg).toFixed(2), '(' + rg.filter(v => v > 1.5).length + ') |', JSON.stringify(kinds));
    { const p = all.filter(c => c.gap).map(c => c.gap); if (p.length) console.log('       the nearer palm to the ball\'s middle while he shoots, farthest: middle', (mid(p) * 100).toFixed(0), 'most', (Math.max(...p) * 100).toFixed(0), 'cm'); const by = {}; for (const c of all) (by[c.to] = by[c.to] || []).push(c); for (const k in by) console.log('       to', k + ':', by[k].length, 'own', mid(by[k].map(c => c.ratio)).toFixed(2), 'most', Math.max(...by[k].map(c => c.ratio)).toFixed(2), 'over 1.5:', by[k].filter(c => c.ratio > 1.5).length, JSON.stringify(by[k].filter(c => c.ratio > 1.5).reduce((o, c) => (o[c.own.k.replace(/-?1$/, '')] = (o[c.own.k.replace(/-?1$/, '')] || 0) + 1, o), {}))); }
    if (wait.length) console.log('       press to release, s: him, middle', mid(wait).toFixed(2), 'worst', Math.max(...wait).toFixed(2), '| today\'s man', mid(wait0).toFixed(2), Math.max(...wait0).toFixed(2), '| his fastest joint as a shot begins: middle', mid(fast0.map(v => v[0])).toFixed(1), 'most', Math.max(...fast0.map(v => v[0])).toFixed(1), 'm/s', JSON.stringify(fast0.reduce((o, v) => (o[v[1]] = (o[v[1]] || 0) + 1, o), {})));
  }
  console.log(bad ? bad + ' OVER THE LINE' : 'All within the line'); if (bad) process.exitCode = 1;
}
// 200 shots from three spots, standing, let go in the green: him and today's man
async function make() {
  const N = +arg('--n', 200), g = await visit({ seed: 7 });
  for (const [name, d, a] of [['close, 2.5 m', 2.5, 0.5], ['middle, 5 m', 5, -0.6], ['three, 7.2 m', 7.2, 0.2]]) { const row = [];
    for (const today of [false, true]) { let made = 0, all = 0; for (let i = 0; i < N; i++) { const x = HOOP - d * Math.cos(a), z = d * Math.sin(a), m0 = g.run('score.makes'), q = await scene(g, { x, z, yaw: Math.atan2(HOOP - x, -z), secs: 3.4, ask: 0.3, stick: () => [0, 0], today, quiet: true }); all += q.out !== null; made += g.run('score.makes') - m0; } row.push([made, all]); g.run('P.newMan = 1'); }
    const [A, B] = row.map(([m, n]) => m / n), sd = Math.sqrt(A * (1 - A) / N + B * (1 - B) / N); console.log(name.padEnd(13), 'him', row[0].join(' of '), (100 * A).toFixed(1) + '% | today\'s man', row[1].join(' of '), (100 * B).toFixed(1) + '% | apart', (100 * (A - B)).toFixed(1), 'points, the spread (two sigma)', (200 * sd).toFixed(1)); if (Math.abs(A - B) > 2 * sd) process.exitCode = 1; }
}
// M202: THE SAME HOLD OF THE STICK, him and today's man, asked at random moments of the dribble (going on, half of them standing): is it green at the same holds, wherever the ball is as the stick is tilted; and from the tilt to the ball leaving his hand.
// Every shot that leaves more than 1.0 s after the tilt is written out (--why: the ball, every fourth step). --button: the shoot key, which has no meter
const BAR = 'nmMeter() !== null || !!(ctl.pending && ctl.pending.held && ctl.pending.meter !== undefined)';
async function green() {
  const g = await visit({ seed: 9, log: true }), N = +arg('--n', 50), key = process.argv.includes('--button'), H = key ? [0] : arg('--holds', '0.42,0.46,0.5,0.54,0.58').split(',').map(Number), late = [], t2 = { him: [], today: [] }; let bad = 0;
  for (const hold of H) { const got = {}; for (const who of ['today', 'him']) { const r = rng(7700 + +arg('--seed', 0)), A = { hand: [], air: [] };
    for (let i = 0; i < N; i++) {
      g.run(`ctl.pending = null; pl.finGather = null; Object.assign(stickShot, newStickShot()); setState('free', 'test'); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true); P.newMan = 1; nmReset({ x: 3, z: 0, yaw: 1, ball: true }); ${who === 'today' ? 'nmSet(false);' : ''} window.__log.add('TEST', 'SCENE');`);
      const a = r() * 6.2832, T = 0.9 + r(), stand = r() < 0.5; let at = '', out = null, fin = false, bar = who === 'today' ? T : null; const tr = [];
      for (let s = 0; s < 420; s++) { const t = s / 120, on = t >= T, go = stand ? t < 0.4 : t < T + 0.2, first = on && !at;
        if (first) at = g.run(who === 'today' ? 'ctl.phase === "hand" ? "hand" : "air"' : 'NM.b && nmHas() ? "hand" : NM.b && NM.b.state === "hand" ? "going down" : "air"');
        step(g, { x: go ? Math.sin(a) : 0, y: go ? Math.cos(a) : 0, ...(on && (bar === null || t < bar + hold - 1e-9) ? { rs: { x: 0, y: 1, m: 1 } } : {}), ...(key && first ? { shoot: true } : {}) });
        if (on && bar === null && g.run(BAR)) bar = t; if (!on) continue; if (who === 'him' && !(s % 4)) tr.push(g.run('NM.b ? NM.b.state + " " + NM.b.y.toFixed(2) + " m " + NM.b.vy.toFixed(1) + " floor " + NM.b.n : ctl.state + (ctl.pending ? " " + (ctl.pending.finish || ctl.pending.kind) : "")')); fin = fin || g.run('!!(pl.finGather || ctl.pending && ctl.pending.finish)');
        if (out === null && g.run('ctl.state') === 'free') out = t - T; if (out !== null && t > (bar || T) + hold + 0.1) break; }
      if (fin) continue; const L = JSON.parse(g.run('JSON.stringify((L => L.slice(L.map(l => / SCENE$/.test(l)).lastIndexOf(true)).filter(l => /Meter (released|held)/.test(l)))(window.__log.lines()))')), m = L.length === 1 && L[0].match(/at (\d+)%.*%: (GREEN|EARLY|LATE)/);
      A[at === 'hand' ? 'hand' : 'air'].push({ m: m ? +m[1] : NaN, g: m ? m[2] : 'NONE' }); t2[who].push(out === null ? 99 : out); if (who === 'him' && (out === null || out > 1)) late.push([hold, i, at, out, tr]);
    }
    got[who] = Object.fromEntries(Object.entries(A).map(([k, v]) => [k, { n: v.length, g: v.filter(x => x.g === 'GREEN').length, none: v.filter(x => x.g === 'NONE').length, lo: Math.min(...v.map(x => x.m)), hi: Math.max(...v.map(x => x.m)) }])); }
    if (key) continue; const sh = o => (o.hand.g + o.air.g) / (o.hand.n + o.air.n), off = Math.abs(sh(got.him) - sh(got.today)); if (off > 0.04) bad++;
    console.log('held ' + hold.toFixed(2) + ' s | ' + ['today', 'him'].map(w => (w === 'him' ? 'him' : 'today\'s man') + ': ' + ['hand', 'air'].map(k => { const o = got[w][k]; return `ball ${k === 'hand' ? 'in the hand' : 'out of it'} green ${o.g} of ${o.n}, meter ${o.lo} to ${o.hi}%` + (o.none ? ', ' + o.none + ' WITHOUT ONE GRADE' : ''); }).join('; ')).join(' | ') + (off > 0.04 ? '  <-- NOT THE SAME' : '')); }
  for (const w of ['today', 'him']) console.log((w === 'him' ? 'him' : 'today\'s man').padEnd(12), t2[w].length, 'shots, tilt to the ball leaving, s: middle', mid(t2[w]).toFixed(2), '90 in 100 under', pct(t2[w], 0.9).toFixed(2), 'worst', Math.max(...t2[w]).toFixed(2));
  for (const l of late) { console.log('  later than 1.0 s: hold', l[0], 'shot', l[1], 'ball', l[2], l[3] === null ? 'NEVER' : l[3].toFixed(2)); if (process.argv.includes('--why')) console.log('     ' + l[4].join(' | ')); }
  console.log(bad ? 'NOT GREEN AT THE SAME HOLDS' : 'Green at the same holds'); if (bad) process.exitCode = 1;
}
// M202: a ball knocked out of his dribble inside the step (as a defender's hand does it, stepDefender) keeps the knock: its speed at the end of that step, a tenth of a second on, and is he still without it then
async function knock() {
  const g = await visit({ seed: 3 }); let bad = 0; g.run('var __sd = stepDefender, __k = null; stepDefender = dt => { __sd(dt); if (__k) { const k = __k; __k = null; ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true); knockLoose({ x: k * P.ballMass, y: 0, z: 0 }, "test", { by: null }); } };');
  for (const today of [true, false]) { const a = []; for (let i = 0; i < 20; i++) { g.run(`setState('free', 'test'); P.newMan = 1; nmReset({ x: 0, z: 0, yaw: 0, ball: true }); ${today ? 'nmSet(false);' : ''}`); for (let s = 0; s < 90 + 7 * i; s++) step(g, {}); g.run('__k = 4.85'); step(g, {}); const v = () => g.run('Math.hypot(ballBody.linvel().x, ballBody.linvel().z)'), v0 = v(); for (let s = 0; s < 12; s++) step(g, {}); a.push([v0, v(), g.run('ctl.state')]); }
    const lo = Math.min(...a.map(q => q[0])), l2 = Math.min(...a.map(q => q[1])), free = a.filter(q => q[2] === 'free').length; if (lo < 4.5 || free < 20) bad++; console.log((today ? 'today\'s man' : 'him').padEnd(12), 'knocked at 4.85 m/s 20 times: least at the end of the step', lo.toFixed(2), 'm/s, 0.1 s on', l2.toFixed(2), 'm/s, loose', free, 'of 20'); }
  console.log(bad ? 'THE KNOCK IS LOST' : 'The knock is kept'); if (bad) process.exitCode = 1;
}
// M207. A made-up person as blue on the pad: with the ball he does as the page's bot does (omBot), without it he runs after a loose ball, guards on L2 or running, and jumps at two shots in three. Red is the game's own
async function one() {
  const N = +arg('--n', 10), S0 = +arg('--seed', 1), all = [], T = []; let bad = 0;
  for (let i = 0; i < N; i++) {
    const g = await visit({ seed: S0 + i, log: true }); g.run(`omStart(); var __R = { ch: [], still: 0, stuck: 0, top: 0, q: null, base: [] }, __K = { t: 0, l2: true, jump: false, pd: null };
      var __person = () => { const p = CTX.att === H1 ? playerBody.translation() : defBody.translation(), b = ballBody.translation(); if (CTX.att === H1) { const o = omBot(); if (o) return o; return { ...BOT_NEUTRAL, ...(rules.phase === 'live' ? botStick(b.x - p.x, b.z - p.z, 1) : {}) }; }
        if (ctl.state === 'free' && !(track && track.kind === 'shot' && !track.rim)) return { ...BOT_NEUTRAL, ...botStick(b.x - p.x, b.z - p.z, 1) }; if (simTime > __K.t) { __K.t = simTime + 1 + 2 * Math.random(); __K.l2 = Math.random() < 0.6; } const a = playerBody.translation(), H = HOOPS[0], d = Math.hypot(H.x - a.x, H.z - a.z) || 1, r = Math.min(1.3, d * 0.6), x = a.x + (H.x - a.x) / d * r - p.x, z = a.z + (H.z - a.z) / d * r - p.z, l = Math.hypot(x, z);
        const pd = ctl.pending; let jump = false; if (pd && pd !== __K.pd) { __K.pd = pd; __K.jump = Math.random() < 0.66 ? simTime + 0.1 + 0.2 * Math.random() : 0; } if (__K.jump && simTime > __K.jump) { __K.jump = 0; jump = true; } return { ...BOT_NEUTRAL, protect: __K.l2, jump, ...(l > 0.2 ? botStick(x, z, Math.min(1, l)) : {}) }; };
      var __J = F => { const o = []; for (const n of ['P0', 'nb', 'head']) o.push(F[n].x, F[n].y, F[n].z); for (const n of ['knee', 'ank', 'tip', 'el', 'wr', 'hd']) for (const s of [1, -1]) o.push(F[n][s].x, F[n][s].y, F[n][s].z); return o; };
      var __pl = omPlaced, __put = -9; omPlaced = () => { __put = simTime; __pl(); };
      var __go = n => { const R = __R; for (let i = 0; i < n && rules.phase !== 'over'; i++) { const a = CTX.att; controlFrame(__person(), simTime * 1000); stepOnce(1 / P.hz); if (CTX.att !== a && simTime - __put > 0.02) R.ch.push({ t: simTime, off: 0, most: 0, at: '' });
        const p = playerBody.translation(), t = defBody.translation(), q = { [CTX.att.id]: [__J(NM.F), p], [CTX.dfn.id]: [__J(OM.G.F), t] }, c = R.ch[R.ch.length - 1], on = c && simTime - c.t < 0.6; if (simTime - __put < 0.02) R.q = null;
        if (R.q && i % 2 === 0) { for (const id in q) { const [J, b] = q[id], K = R.q[id][0], off = Math.hypot(J[0] - b.x, J[2] - b.z); let m = 0, at = ''; for (let k = 0; k < J.length; k += 3) { const d = Math.hypot(J[k] - K[k], J[k + 1] - K[k + 1], J[k + 2] - K[k + 2]); if (d > m) { m = d; at = (id === CTX.att.id ? 'ball ' : 'guard ') + k / 3; } } if (on) { c.off = Math.max(c.off, off); if (m > c.most) { c.most = m; c.at = at + ' ' + (simTime - c.t).toFixed(2) + ' s after'; } } else R.base.push(m); } }
        if (i % 2 === 0) R.q = q; const v = Math.hypot(pl.vx, pl.vz); if (rules.phase === 'live' && ctl.state !== 'free' && v < 0.15) { R.still += 1 / P.hz; R.stuck = Math.max(R.stuck, R.still); } else R.still = 0; } };`);
    let err = ''; try { for (let k = 0; k < 90 && g.run('rules.phase') !== 'over'; k++) g.run('__go(1200)'); } catch (e) { err = String(e.stack).split('\n').slice(0, 3).join(' '); }
    const o = JSON.parse(g.run('JSON.stringify({ ph: rules.phase, t: simTime, h: rules.box.home, a: rules.box.away, R: { ch: __R.ch, stuck: __R.stuck, base: __R.base.sort((x, y) => x - y).filter((v, i, a) => i === Math.floor(a.length * 0.999) || i === a.length - 1) } })')), lines = g.run("window.__log.lines().filter(l => / ERROR /.test(l)).length"), c = b => b.poss + ' times the ball, ' + b.fgm + ' of ' + b.fga + ', lost ' + b.tov + ' (steals ' + b.tovSteal + ', out ' + b.tovOut + ', clock ' + b.tovClock + ', other ' + b.tovViol + ')';
    if (o.ph !== 'over' || err || lines || o.R.stuck > 5) bad++; all.push(...o.R.ch); T.push(o.t); console.log('game ' + (S0 + i) + ': ' + (o.ph === 'over' ? 'over' : 'NOT OVER') + ' after ' + o.t.toFixed(0) + ' s, ' + o.h.pts + ' : ' + o.a.pts + ' | blue ' + c(o.h) + ' | red ' + c(o.a) + ' | longest still with the ball ' + o.R.stuck.toFixed(1) + ' s | errors ' + (err || lines) + ' | a joint in one picture outside the changes: 999 in 1000 under ' + (o.R.base[0] * 100).toFixed(0) + ' cm, most ' + (o.R.base[o.R.base.length - 1] * 100).toFixed(0));
  }
  const off = all.map(c => c.off), j = all.map(c => c.most); if (all.length) console.log(all.length + ' changes of the ball in play: a drawn body from its man, middle ' + (mid(off) * 100).toFixed(0) + ' most ' + (Math.max(...off) * 100).toFixed(0) + ' cm; a joint in one picture (1/60 s), middle ' + (mid(j) * 100).toFixed(0) + ' most ' + (Math.max(...j) * 100).toFixed(0) + ' cm: ' + all.slice().sort((x, y) => y.most - x.most).slice(0, 4).map(c => (c.most * 100).toFixed(0) + ' ' + c.at).join(', '));
  console.log(bad ? bad + ' GAMES WENT WRONG' : 'All games end'); if (bad) process.exitCode = 1;
}
// M205. The same scene run twice, with the shot and without: the first moment a joint is 2 cm elsewhere is his answer. Then the bar, the hop, the ball leaving; let go 0.48 s into the bar
const three = a => 'middle ' + mid(a).toFixed(3) + ' most ' + Math.max(...a).toFixed(3);
const place = (g, x) => g.run(`ctl.pending = null; pl.finGather = null; pl.shotLand = null; pl.recoverT = 0; Object.assign(stickShot, newStickShot()); setState('free', 'test'); ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true); P.newMan = 1; nmReset({ x: ${x}, z: 0, yaw: 1, ball: true }); window.__log.add('TEST', 'SCENE');`);
const grades = g => JSON.parse(g.run('JSON.stringify((L => L.slice(L.map(l => / SCENE$/.test(l)).lastIndexOf(true)).filter(l => /Meter (released|held)/.test(l)))(window.__log.lines()))')).map(l => l.match(/: (GREEN|EARLY|LATE)/)[1]);
const tally = a => JSON.stringify(a.reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {}));
async function bar() {
  const g = await visit({ seed: 9, log: true }), r = rng(7700), A = [], G = [];
  for (let i = 0; i < +arg('--n', 50); i++) {
    const a = r() * 6.2832, T = 0.9 + r(), stand = r() < 0.5, one = ask => { place(g, 3); const o = { J: [] }; let b = null;
      for (let s = 0; s < 420; s++) { const t = s / 120, on = t >= T, go = stand ? t < 0.4 : t < T + 0.2; step(g, { x: go ? Math.sin(a) : 0, y: go ? Math.cos(a) : 0, ...(ask && on && (b === null || t < b + 0.48 - 1e-9) ? { rs: { x: 0, y: 1, m: 1 } } : {}) }); if (!on) continue; o.J.push(grab(g).J); if (!ask) { if (t > T + 0.6) break; continue; }
        if (g.run('!!(pl.finGather || ctl.pending && ctl.pending.finish)')) return null; if (b === null && g.run(BAR)) { b = t; o.bar = t - T; } if (o.hop === undefined && !g.run('pl.grounded')) o.hop = t - T; if (g.run('ctl.state') === 'free') { o.out = t - T; break; } } return o; };
    const w = one(false), q = one(true); if (!q) continue; q.first = w.J.findIndex((j, k) => q.J[k] && Object.keys(j).some(n => dist(j[n], q.J[k][n]) > 0.02)) / 120; A.push(q); G.push(grades(g).join('+') || 'none'); }
  for (const [k, n] of [['first', 'his first movement'], ['bar', 'the bar'], ['hop', 'he leaves the floor'], ['out', 'the ball leaves']]) console.log(n.padEnd(20), three(A.map(q => q[k]))); const late = A.map(q => q.bar - 0.2).filter(v => v > 0.012).sort((x, y) => x - y);
  console.log(A.length, 'shots, the bar later than 0.2 s in', late.length, 'by', late.map(v => v.toFixed(2)).join(' '), '|', tally(G)); if (A.some(q => !q.out) || G.some(k => k !== 'GREEN')) process.exitCode = 1;
}
async function l2() {
  const g = await visit({ seed: 3, log: true }), N = +arg('--n', 20), off = (a, b) => Math.abs((a - b + 9 * Math.PI) % (2 * Math.PI) - Math.PI) * 57.3, see = () => JSON.parse(g.run('JSON.stringify((F => ({ v: Math.hypot(pl.vx, pl.vz), y: pl.yaw, way: Math.atan2(pl.vx, pl.vz), toes: Math.hypot(F.tip[1].x - F.tip[-1].x, F.tip[1].z - F.tip[-1].z), hip: F.P0.y, b: ballBody.translation().y, st: ctl.state, hand: stance.hand, p: playerBody.translation() }))(NM.F))'));
  g.run('var __d = null; protectFrom = () => __d;'); let bad = 0;
  for (const [name, dt] of [['a new way every 0.4 s', 0.4], ['every 0.8 s', 0.8], ['one way for 3 s', 9]]) { const F = [], T = [], H = [], V = [], B = [], S = [[], [], [], []]; let lost = 0;
    for (let i = 0; i < N; i++) { const r = rng(3137 * (i + 1)); let a = r() * 6.2832; const b = []; place(g, 0); for (let s = 0; s < 180; s++) step(g, { x: Math.sin(a), y: Math.cos(a) });
      for (let s = 0; s < 360; s++) { if (s && s % Math.round(dt * 120) === 0) a = r() * 6.2832; const p = g.run('playerBody.translation()'); if (Math.abs(p.x) > 10 || Math.abs(p.z) > 5) a = Math.atan2(-p.x, p.z); step(g, { x: Math.sin(a), y: Math.cos(a), protect: true }); const o = see(); b.push(o.b); lost += o.st !== 'dribble'; [0, 17, 35, 59].forEach((k, j) => { if (s === k) S[j].push(o.v); }); if (s < 60) continue; V.push(o.v); T.push(o.toes); H.push(o.hip); if (o.v > 0.8) F.push(off(o.y, o.way)); if (b[s - 1] > b[s - 2] && b[s - 1] >= o.b) B.push(b[s - 1]); } }
    bad += lost; console.log(name.padEnd(22), 'faces off his way, degrees: middle', mid(F).toFixed(0), '90 in 100', pct(F, 0.9).toFixed(0), '| m/s at the press, 0.15, 0.3, 0.5 s on:', S.map(v => mid(v).toFixed(1)).join(' ') + ', then most', Math.max(...V).toFixed(2), '| toes at most', (Math.max(...T) * 100).toFixed(0), 'cm | hips', mid(H).toFixed(2), 'the top of the ball\'s way', mid(B).toFixed(2), 'm | without the ball', lost); }
  { const t = [], A = []; for (let i = 0; i < 30; i++) { const r = rng(3137 * (i + 1)), a = r() * 6.2832, b = r() * 6.2832; g.run('__d = null'); place(g, 0); for (let s = 0; s < 140; s++) step(g, { x: Math.sin(a), y: Math.cos(a) }); let k = null; for (let s = 0; s < 300; s++) { g.run(`__d = (p => ({ x: p.x + Math.sin(${b}), z: p.z + Math.cos(${b}) }))(playerBody.translation())`); step(g, { x: Math.sin(a), y: Math.cos(a), protect: true }); const d = off(see().y, b); if (k === null && d > 90) k = s / 120; if (s > 60) A.push(d); } t.push(k === null ? 9 : k); } g.run('__d = null');
    console.log('a man 1 m beside him'.padEnd(22), 'turned more than 90 degrees from him after', three(t), 's; then', pct(A, 0.1).toFixed(0), mid(A).toFixed(0), pct(A, 0.9).toFixed(0), 'degrees (10, 50, 90 in 100)'); }
  for (const d of [0.02, 0.05, 0.1, 0.15, 0.2, 0.3, null]) { const r = rng(991), G = []; let went = 0, x = 0;
    for (let i = 0; i < 60; i++) { const a = r() * 6.2832, T = 1 + r(); let b = null, out = false, fin = false, h = null; place(g, 2); for (let s = 0; s < 480 && !out; s++) { const t = s / 120, on = t >= T, go = t < T + 0.1; step(g, { x: go ? Math.sin(a) : 0, y: go ? Math.cos(a) : 0, protect: d === null ? t > T - 0.9 : t >= T + d, jump: d === null && Math.abs(t - T + 0.7) < 0.004, ...(on && (b === null || t < b + 0.48 - 1e-9) ? { rs: { x: 0, y: 1, m: 1 } } : {}) });
        if (d === null && t < T) { const o = see(); if (h === null && t > T - 0.75) h = o.hand; if (t > T - 0.02 && o.hand !== h) x++, h = o.hand; } if (!on) continue; if (b === null && g.run(BAR)) b = t; fin = fin || g.run('!!(pl.finGather || ctl.pending && ctl.pending.finish)'); out = g.run('ctl.state') === 'free'; } went += out; G.push(fin ? 'finish' : grades(g).join('+') || 'none'); }
    bad += 60 - went; console.log((d === null ? 'L2 held, X, then a shot' : 'L2 ' + d + ' s after the tilt').padEnd(26), went, 'of 60 shots went', tally(G), d === null ? '; the ball in the other hand after X ' + x + ' of 60' : ''); }
  if (bad) process.exitCode = 1;
}
module.exports = { scenes, scene, visit, step, rng, REST };
if (require.main === module) { const f = { same, hand, make, green, knock, bar, l2, one }[process.argv[2]]; if (!f) { console.log('same | hand | make | green | knock | bar | l2 | one'); process.exit(1); } f().catch(e => { console.error(e); process.exit(1); }); }
