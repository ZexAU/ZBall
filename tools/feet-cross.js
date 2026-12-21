// feet-cross.js (M174, measure only): where two men's DRAWN feet run into each other, how often, how long, and in what state.
// It reads the legs the game draws (skelDraw: hip, knee, ankle, toe of every figure), picture by picture, and for every pair of men counts the moments when
//   foot-foot  a foot of one (ankle to toe) is within a foot's width of a foot of the other,
//   foot-leg   a foot of one is within a foot's width of the other's shin or thigh,
//   in-body    a foot of one stands where the other's drawn body is (within his drawn hip half-width of his pelvis, below it; the file's ankles: 0.085 of his height).
// A foot's width: 0.055 of the men's mean height (about 0.10 m at 1.9 m: foot breadth is about 5.5% of stature). Pictures in contact that are at most two
// pictures apart are one crossing. For each crossing: start, length, the two men, the kinds, their states, speeds and the distance between their bodies' centres.
// Nothing here changes the game; it runs the game's own code from whichever checkout it sits in (copy it into tools/ of another checkout to run that code).
//   node tools/feet-cross.js --self                      the staged test: two men walking side by side 2 m, 0.4 m and 0.2 m apart, and one walking across the other's path
//                                                        (passes: 0 crossings at 2 m, crossings at 0.2 m and across; 0.4 m is reported with its nearest distance)
//   node tools/feet-cross.js --game 2|5 --seed N [--secs 88] [--set k=v ...]   a watched bot game (2v2 half court, as CJ's log; 5v5 full court), drawn by frame()
//   node tools/feet-cross.js --log FILE [--from-ck K] [--from S --to S]        a bug log replayed in headless Chromium (tools/buglog-replay.js), the legs drawn after each frame
//   node tools/feet-cross.js --file FILE                 the bug log's own recorded ankles (what the player's screen drew; ankles only, no replay, no drift)
//   --sheet OUT.png [--worst 3] [--at T,T,..]            contact sheets of the worst crossings (or those nearest the given times): legs from above and from the side
//   --json OUT.json                                      every crossing as JSON
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, has = k => args.includes(k);
const FOOTW = 0.055, GAP = 2, JN = ['pelvis', 'hipL', 'kneeL', 'ankleL', 'toeL', 'hipR', 'kneeR', 'ankleR', 'toeR'];

// ---------- in the page: hook the drawing, collect every drawn figure ----------
const INSTALL = `(() => { if (window.__FC) return;
  const figs = new Map(), sd = skelDraw, JN = ${JSON.stringify(JN)};
  skelDraw = (rig, pose) => { const J = pose.J, o = {}; for (const n of JN) o[n] = [+J[n].x.toFixed(4), +J[n].y.toFixed(4), +J[n].z.toFixed(4)]; figs.set(rig, { J: o, H: pose.k.H }); return sd(rig, pose); };
  const stOf = p => { try {
      const att = p.role === 'att', dfn = p.role === 'dfn', PL = p === CTX.att ? pl : p.o && p.o.pl, D = p === CTX.dfn ? def : p.d && p.d.def;
      if (att && PL) return 'att:' + (p === CTX.att ? stance.mode + (ctl.pending ? '+' + (ctl.pending.finish ? 'finish' : ctl.pending.kind || 'shot') : '') + (ctl.move ? '+' + ctl.move.type : '') : (p.o.stance ? p.o.stance.mode : '')) + (PL.finGather ? '+gather' : '') + (PL.grounded ? '' : '+air') + (PL.mvPh ? '/' + PL.mvPh : '');
      if (dfn && D) return 'dfn:' + D.stance + (D.grounded ? '' : '+air') + (D.mvPh ? '/' + D.mvPh : '');
      if (p.role === 'off') { const M = p === CTX.off ? mate : p.f && p.f.mate; return 'off:' + (M ? (M.receiving ? 'receiving' : M.callT >= 0 ? 'calling' : 'off') + (M.jy > 0 ? '+air' : '') : ''); }
      return p.role + ':' + (p.h ? (p.h.open === false ? 'stance' : 'open') + (p.h.jy > 0 ? '+air' : '') : '');
    } catch (e) { return p.role + ':?'; } };
  window.__FC = { figs, collect() {
    const out = []; for (const p of players) { if (!playerOn(p) || !p.skel) continue; const g = figs.get(p.skel); if (!g) continue; const q = typeof fivePos === 'function' ? fivePos(p) : p.body.translation();
      out.push({ id: p.id, team: p.team, H: +g.H.toFixed(3), x: +q.x.toFixed(4), z: +q.z.toFixed(4), st: stOf(p), J: g.J }); }
    figs.clear(); return { t: +simTime.toFixed(4), f: out }; } };
})()`;

// ---------- geometry ----------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function segDist(p1, q1, p2, q2) {   // closest distance between two segments (Ericson, Real-Time Collision Detection 5.1.9)
  const d1 = sub(q1, p1), d2 = sub(q2, p2), r = sub(p1, p2), a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r); let s, t;
  if (a < 1e-12 && e < 1e-12) return Math.sqrt(dot(r, r));
  if (a < 1e-12) { s = 0; t = Math.min(1, Math.max(0, f / e)); }
  else { const c = dot(d1, r); if (e < 1e-12) { t = 0; s = Math.min(1, Math.max(0, -c / a)); } else { const b = dot(d1, d2), den = a * e - b * b; s = den > 1e-12 ? Math.min(1, Math.max(0, (b * f - c * e) / den)) : 0; t = (b * s + f) / e; if (t < 0) { t = 0; s = Math.min(1, Math.max(0, -c / a)); } else if (t > 1) { t = 1; s = Math.min(1, Math.max(0, (b - c) / a)); } } }
  const c1 = [p1[0] + d1[0] * s, p1[1] + d1[1] * s, p1[2] + d1[2] * s], c2 = [p2[0] + d2[0] * t, p2[1] + d2[1] * t, p2[2] + d2[2] * t], w = sub(c1, c2); return Math.sqrt(dot(w, w));
}
// one picture, one pair: the kinds of contact and the nearest distance (feet of A against B, and of B against A)
function contact(A, B) {
  const w = FOOTW * (A.H + B.H) / 2, kinds = new Set(); let near = Infinity;
  for (const [X, Y] of [[A, B], [B, A]]) {
    const pv = Y.J.pelvis, hh = Math.hypot(Y.J.hipR[0] - pv[0], Y.J.hipR[2] - pv[2]);   // his drawn hip half-width
    for (const s of ['L', 'R']) {
      const fa = X.J['ankle' + s], ft = X.J['toe' + s];
      for (const u of ['L', 'R']) {
        const d1 = segDist(fa, ft, Y.J['ankle' + u], Y.J['toe' + u]); near = Math.min(near, d1); if (d1 < w && X === A) kinds.add('foot-foot');
        const d2 = Math.min(segDist(fa, ft, Y.J['knee' + u], Y.J['ankle' + u]), segDist(fa, ft, Y.J['hip' + u], Y.J['knee' + u])); near = Math.min(near, d2); if (d2 < w) kinds.add('foot-leg');
      }
      for (const q of [fa, ft]) if (q[1] < pv[1] && Math.hypot(q[0] - pv[0], q[2] - pv[2]) < hh) kinds.add('in-body');
    }
  }
  return { kinds, near, w };
}
// the file's own ankles (no toes, no legs): foot-foot by ankle points, in-body by the body's centre
function contactAnkles(A, B) {
  const w = FOOTW * (A.H + B.H) / 2, kinds = new Set(); let near = Infinity;
  for (const a of A.ank) for (const b of B.ank) { const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); near = Math.min(near, d); if (d < w) kinds.add('foot-foot'); }
  for (const [X, Y] of [[A, B], [B, A]]) for (const a of X.ank) if (Math.hypot(a[0] - Y.x, a[2] - Y.z) < 0.085 * Y.H) kinds.add('in-body');
  return { kinds, near, w };
}
// all pictures -> crossings
function crossings(pics, fn = contact) {
  const open = new Map(), done = [], prev = new Map();
  pics.forEach((pc, i) => {
    const F = pc.f, sp = {};
    for (const a of F) { const p = prev.get(a.id); sp[a.id] = p && pc.t > p.t ? Math.hypot(a.x - p.x, a.z - p.z) / (pc.t - p.t) : 0; }
    for (const a of F) prev.set(a.id, { x: a.x, z: a.z, t: pc.t });
    if (Object.values(sp).some(v => v > 15)) return;   // a man put somewhere new (a reset, a check ball): not a picture of play
    for (let i1 = 0; i1 < F.length; i1++) for (let i2 = i1 + 1; i2 < F.length; i2++) {
      const A = F[i1], B = F[i2], cd = Math.hypot(A.x - B.x, A.z - B.z); if (cd > 2.5) continue;
      const c = fn(A, B); if (!c.kinds.size) continue;
      const key = A.id + '|' + B.id; let e = open.get(key);
      if (e && i - e.last > GAP + 1) { done.push(e); e = null; }
      if (!e) { e = { a: A.id, b: B.id, t0: pc.t, i0: i, last: i, pics: 0, kinds: {}, near: Infinity, cdMin: Infinity, cd0: cd, stA: {}, stB: {}, spA: 0, spB: 0, same: A.team === B.team }; open.set(key, e); }
      e.last = i; e.t1 = pc.t; e.pics++; for (const k of c.kinds) e.kinds[k] = (e.kinds[k] || 0) + 1; e.near = Math.min(e.near, c.near); e.cdMin = Math.min(e.cdMin, cd);
      if (A.J) for (const F of [A, B]) for (const n of ['L', 'R']) { const r = Math.hypot(F.J['ankle' + n][0] - F.J.pelvis[0], F.J['ankle' + n][2] - F.J.pelvis[2]) / F.H; e.reach = Math.max(e.reach || 0, r); }
      e.stA[A.st] = (e.stA[A.st] || 0) + 1; e.stB[B.st] = (e.stB[B.st] || 0) + 1; e.spA += sp[A.id]; e.spB += sp[B.id];
    }
    for (const [k, e] of open) if (i - e.last > GAP + 1) { done.push(e); open.delete(k); }
  });
  for (const e of open.values()) done.push(e);
  const dt = pics.length > 1 ? (pics[pics.length - 1].t - pics[0].t) / (pics.length - 1) : 1 / 60;
  for (const e of done) { e.dur = +(e.t1 - e.t0 + dt).toFixed(3); e.spA = +(e.spA / e.pics).toFixed(2); e.spB = +(e.spB / e.pics).toFixed(2); e.near = +e.near.toFixed(3); if (e.reach) e.reach = +e.reach.toFixed(3); e.cdMin = +e.cdMin.toFixed(3); e.cd0 = +e.cd0.toFixed(3);
    const top = o => Object.entries(o).sort((x, y) => y[1] - x[1]).map(x => x[0]).slice(0, 2).join(' / '); e.stA = top(e.stA); e.stB = top(e.stB); }
  return done.sort((x, y) => x.t0 - y.t0);
}
// a moment: the crossings of one pair with less than 0.5 s between them, as one run (t0 to t1, seconds in contact, how many)
function episodes(cr) {
  const out = [], last = new Map();
  for (const e of cr) { const k = e.a + '|' + e.b, m = last.get(k);
    if (m && e.t0 - m.t1 < 0.5) { m.t1 = Math.max(m.t1, e.t1 || e.t0); m.secs += e.dur; m.n++; m.parts.push(e); }
    else { const n = { a: e.a, b: e.b, t0: e.t0, t1: e.t1 || e.t0, secs: e.dur, n: 1, parts: [e] }; out.push(n); last.set(k, n); } }
  for (const m of out) { m.secs = +m.secs.toFixed(3); const P = m.parts; m.cdMin = Math.min(...P.map(e => e.cdMin)); m.cdMax = Math.max(...P.map(e => e.cd0)); m.reach = Math.max(0, ...P.map(e => e.reach || 0)); m.sp = [+(P.reduce((a, e) => a + e.spA, 0) / P.length).toFixed(2), +(P.reduce((a, e) => a + e.spB, 0) / P.length).toFixed(2)];
    const cnt = (k) => { const c = {}; for (const e of P) for (const x of e[k].split(' / ')) c[x] = (c[x] || 0) + 1; return Object.entries(c).sort((x, y) => y[1] - x[1]).slice(0, 2).map(x => x[0]).join(' / '); }; m.stA = cnt('stA'); m.stB = cnt('stB'); m.dur = +(m.t1 - m.t0).toFixed(3); delete m.parts; }
  return out.sort((x, y) => y.secs - x.secs);
}
const epLine = m => `${m.t0.toFixed(2)} to ${m.t1.toFixed(2)}  ${m.a}-${m.b}  ${m.n} crossings, ${m.secs} s in contact  centres ${m.cdMin}..${m.cdMax} m  speeds ${m.sp.join(', ')} m/s  furthest ankle ${m.reach.toFixed(3)} H  [${m.stA}] [${m.stB}]`;
function summary(pics, cr, label) {
  const secs = pics.length > 1 ? pics[pics.length - 1].t - pics[0].t : 0, min = secs / 60 || 1, tot = cr.reduce((a, e) => a + e.dur, 0), k = {};
  for (const e of cr) for (const x of Object.keys(e.kinds)) k[x] = (k[x] || 0) + 1;
  const R = []; for (const p of pics) for (const F of p.f) if (F.J) for (const n of ['L', 'R']) R.push(Math.hypot(F.J['ankle' + n][0] - F.J.pelvis[0], F.J['ankle' + n][2] - F.J.pelvis[2]) / F.H);
  R.sort((a, b) => a - b); const q = f => R.length ? +R[Math.min(R.length - 1, Math.floor(f * R.length))].toFixed(3) : null;
  return { label, secs: +secs.toFixed(1), pictures: pics.length, ankleReachH: { p50: q(0.5), p95: q(0.95), p99: q(0.99), max: q(1), over030: R.length ? +(R.filter(v => v > 0.3).length / R.length).toFixed(4) : null }, crossings: cr.length, perMin: +(cr.length / min).toFixed(2), secsPerMin: +(tot / min).toFixed(2), longest: cr.length ? Math.max(...cr.map(e => e.dur)) : 0, kinds: k, sameTeam: cr.filter(e => e.same).length };
}
const line = e => `${e.t0.toFixed(2)}  ${e.dur.toFixed(2)} s  ${e.a}-${e.b}  ${Object.entries(e.kinds).map(([k, v]) => k + ' ' + v).join(', ')}  nearest ${e.near} m${e.reach ? '  furthest ankle from its pelvis ' + e.reach + ' H' : ''}  centres ${e.cd0}→min ${e.cdMin} m  speeds ${e.spA}, ${e.spB} m/s  [${e.stA}] [${e.stB}]`;

// ---------- contact sheet: each crossing as 8 pictures, the two men's legs from above and from the side ----------
async function sheet(pics, list, out, launch) {
  const data = list.map(e => { const t0 = e.t0 - 0.25, t1 = (e.t1 || e.t0) + 0.25, sel = pics.filter(p => p.t >= t0 && p.t <= t1), N = 10, panels = [];
    for (let k = 0; k < N && sel.length; k++) { const p = sel[Math.round(k * (sel.length - 1) / (N - 1))], A = p.f.find(f => f.id === e.a), B = p.f.find(f => f.id === e.b); if (A && B) { const c = contact(A, B); panels.push({ t: p.t, A, B, kinds: [...c.kinds], near: +c.near.toFixed(3), cd: +Math.hypot(A.x - B.x, A.z - B.z).toFixed(2) }); } }
    return { e: { a: e.a, b: e.b, t0: e.t0, dur: e.dur, stA: e.stA, stB: e.stB, label: e.label || (e.n > 1 ? e.n + ' crossings, ' + e.secs + ' s in contact' : '') }, panels }; });
  const PW = 230, PH = 330, cols = 10, H = data.length * (PH + 34);
  const html = `<html><body style="margin:0;background:#101a1c"><canvas id="c" width="${cols * PW}" height="${H}"></canvas><script>
const D = ${JSON.stringify(data)}, PW = ${PW}, PH = ${PH}, g = document.getElementById('c').getContext('2d');
const COL = { A: ['#4fc3f7', '#b3e5fc'], B: ['#ff7a5c', '#ffccbc'] }, BONES = [['hip', 'knee', 4], ['knee', 'ankle', 3], ['ankle', 'toe', 5]];
D.forEach((r, row) => {
  const oy0 = row * (PH + 34); g.fillStyle = '#e8f1f2'; g.font = 'bold 14px sans-serif';
  g.fillText((r.e.label ? r.e.label + ': ' : '') + 'from ' + r.e.t0.toFixed(2) + ' s, ' + r.e.dur.toFixed(2) + ' s long.  blue ' + r.e.a + ' [' + r.e.stA + ']   red ' + r.e.b + ' [' + r.e.stB + ']   (dark = left leg, light = right)', 6, oy0 + 20);
  r.panels.forEach((p, k) => {
    const ox = k * PW, oy = oy0 + 30, mx = (p.A.x + p.B.x) / 2, mz = (p.A.z + p.B.z) / 2, S = (PW - 10) / 1.8;
    const ux = p.B.x - p.A.x, uz = p.B.z - p.A.z, ul = Math.hypot(ux, uz) || 1, ex = ux / ul, ez = uz / ul;
    g.fillStyle = '#c9a26b'; g.fillRect(ox + 4, oy, PW - 8, 210); g.fillStyle = '#d8c3a0'; g.fillRect(ox + 4, oy + 214, PW - 8, 110);
    const TX = x => ox + PW / 2 + (x - mx) * S, TZ = z => oy + 105 + (z - mz) * S;
    const SX = q => ox + PW / 2 + ((q[0] - mx) * ex + (q[2] - mz) * ez) * S * 0.85, SY = q => oy + 318 - q[1] * 110;
    for (const [who, F] of [['A', p.A], ['B', p.B]]) {
      g.strokeStyle = '#0006'; g.setLineDash([4, 3]); g.lineWidth = 1; g.beginPath(); g.arc(TX(F.x), TZ(F.z), 0.3 * S, 0, 7); g.stroke(); g.setLineDash([]);
      g.strokeStyle = '#0009'; g.beginPath(); g.arc(TX(F.J.pelvis[0]), TZ(F.J.pelvis[2]), 0.085 * F.H * S, 0, 7); g.stroke();
      ['L', 'R'].forEach((s, si) => { g.strokeStyle = COL[who][si]; for (const [a, b, w] of BONES) { const P1 = F.J[a + s], P2 = F.J[b + s]; g.lineWidth = w;
        g.beginPath(); g.moveTo(TX(P1[0]), TZ(P1[2])); g.lineTo(TX(P2[0]), TZ(P2[2])); g.stroke(); g.lineWidth = Math.max(2, w - 1); g.beginPath(); g.moveTo(SX(P1), SY(P1)); g.lineTo(SX(P2), SY(P2)); g.stroke(); } });
      g.fillStyle = COL[who][0]; g.beginPath(); g.arc(TX(F.J.pelvis[0]), TZ(F.J.pelvis[2]), 4, 0, 7); g.fill();
    }
    g.fillStyle = p.kinds.length ? '#ff2d55' : '#e8f1f2'; g.font = '11px sans-serif';
    g.fillText('t ' + p.t.toFixed(2) + '  centres ' + p.cd + ' m', ox + 8, oy + 12); g.fillText(p.kinds.length ? p.kinds.join(', ') + ' (' + p.near.toFixed(2) + ')' : 'apart, nearest ' + p.near.toFixed(2), ox + 8, oy + 206);
    g.fillStyle = '#333'; g.fillText('side view (blue left, red right)', ox + 8, oy + 228);
    g.strokeStyle = '#2b3d40'; g.lineWidth = 1; g.strokeRect(ox, oy, PW, PH);
  });
});
</script></body></html>`;
  const b = await launch(), page = await b.newPage({ viewport: { width: cols * PW, height: H } });
  await page.setContent(html); await page.locator('#c').screenshot({ path: out }); await b.close();
  console.log('Contact sheet: ' + out + ' (' + data.length + ' crossings)');
}

// ---------- sources ----------
async function selfTest(open, launch, ROOT) {
  const b = await launch(), { page } = await open(b, ROOT, { freeze: true, noTitle: true });
  const run = gap => page.evaluate(`(() => { ${INSTALL}; const pics = [], rigs = [players[0].skel, players[1].skel], H = 1.9, W = 1.98, v = 1.4;
    for (let k = 0; k < 240; k++) { const t = k / 60, F = [];
      for (let m = 0; m < 2; m++) { const across = ${gap} < 0, x = across && m ? 1.2 : v * t, z = across ? (m ? 1.2 - v * t : 0) : m * ${gap}, gait = t * 2 * Math.PI * 1.8 + m * 1.0;
        const yaw = across && m ? Math.PI : Math.PI / 2, pose = skelPose({ x, feetY: 0, z, yaw, H, W, vx: across && m ? 0 : v, vz: across && m ? -v : 0, air: false, crouch: 0, gait, hands: jumpHands(players[m], x, 0, z, yaw, H, W), anim: null, carry: null });
        skelDraw(rigs[m], pose); const g = __FC.figs.get(rigs[m]); F.push({ id: 'm' + m, team: 'home', H, x, z, st: 'walk', J: g.J }); }
      __FC.figs.clear(); pics.push({ t, f: F }); }
    return pics; })()`);
  const res = {}; for (const gap of [2, 0.4, 0.2, -1]) { const pics = await run(gap), cr = crossings(pics); let near = Infinity; for (const p of pics) near = Math.min(near, contact(p.f[0], p.f[1]).near);
    res[gap] = { pics, cr, s: Object.assign(summary(pics, cr, gap < 0 ? 'staged: one walks across the other\'s path' : 'staged ' + gap + ' m apart, side by side'), { nearest: +near.toFixed(3) }) }; }
  await b.close(); return res;
}
async function game(open, launch, ROOT, size, seed, secs, setJs) {
  const b = await launch(), { page, errors } = await open(b, ROOT, { freeze: true, noTitle: true });
  const pics = await page.evaluate(`(() => { let s = ${seed} >>> 0; Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    ${setJs}
    gameMenu.stopBackdrop(); gameMenu.close(); ${size === 5 ? 'fiveWatch();' : "P.rulesMode = 'half'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true);"}
    ${INSTALL}; renderer.render = () => {}; let clock = performance.now() + 1000; const pics = [];
    for (let k = 0; k < ${secs} * 60; k++) { frame(clock += 1000 / 60); pics.push(__FC.collect()); }
    return pics; })()`);
  if (errors.length) console.log('page errors:', errors.slice(0, 3));
  await b.close(); return pics.filter(p => p.f.length);
}
function readLog(file) { const buf = fs.readFileSync(file); return JSON.parse((file.endsWith('.gz') ? zlib.gunzipSync(buf) : buf).toString()); }
async function fromLog(file, ck, from, to) {
  const { replay } = require('./buglog-replay'), d = readLog(file), cks = d.checkpoints.filter(c => c.snap);
  const probe = `(() => { ${INSTALL}; drawSkeletons(player.position, player.rotation.y); return __FC.collect(); })()`;
  const r = await replay(d, { from: ck, probe, engine: 'chromium' });
  let pics = (r.probes || []).filter(p => p && p.f.length); if (Number.isFinite(from)) pics = pics.filter(p => p.t >= from); if (Number.isFinite(to)) pics = pics.filter(p => p.t <= to);
  return { pics, r, ckT: cks[ck || 0].t };
}
function fromFile(file) {   // the file's own ankles, every 2nd step (60 a second)
  const { bugDecode } = require('../src/bugsummary'), d = readLog(file), D = bugDecode(d), ids = d.schema.ids, sim = D.col('sim'), C = {};
  const H = {}; for (const p of d.header.players || []) H[p.col] = p.ratings && p.ratings.off && p.ratings.off.plHeight || 1.9;
  for (const id of ids) for (const c of ['on', 'x', 'z', 'fLx', 'fLy', 'fLz', 'fRx', 'fRy', 'fRz']) C[id + c] = D.col(id + '.' + c);
  const W = {}; for (const id of ids) W[id] = D.word(id + '.state');
  const team = id => id[0] === 'h' ? 'home' : 'away', pics = [];
  for (let i = 0; i < D.n; i += 2) { const f = [];
    for (const id of ids) { if (C[id + 'on'][i] !== 1 || !Number.isFinite(C[id + 'fLx'][i])) continue;
      f.push({ id, team: team(id), H: H[id], x: C[id + 'x'][i], z: C[id + 'z'][i], st: W[id][i], ank: [[C[id + 'fLx'][i], C[id + 'fLy'][i], C[id + 'fLz'][i]], [C[id + 'fRx'][i], C[id + 'fRy'][i], C[id + 'fRz'][i]]] }); }
    pics.push({ t: sim[i], f }); }
  return pics;
}

(async () => {
  const { open, launch, ROOT } = require('./page');
  const setJs = (() => { const out = []; args.forEach((a, i) => { if (a === '--set') { const [k, v] = args[i + 1].split('='); out.push(`P[${JSON.stringify(k)}] = ${isNaN(+v) ? JSON.stringify(v) : +v};`); } }); return out.join(' '); })();
  let pics, cr, label, extra = {};
  if (has('--self')) {
    const r = await selfTest(open, launch, ROOT);
    for (const g of ['2', '0.4', '0.2', '-1']) console.log(JSON.stringify(r[g].s), r[g].cr.length ? '\n  ' + r[g].cr.slice(0, 3).map(line).join('\n  ') : '');
    const ok = r['2'].cr.length === 0 && r['0.2'].cr.length > 0 && r['-1'].cr.length > 0; console.log(ok ? 'SELF TEST PASSES: 0 crossings 2 m apart; ' + r['0.2'].cr.length + ' at 0.2 m; ' + r['-1'].cr.length + ' walking across' : 'SELF TEST FAILS');
    if (arg('--sheet')) await sheet(r['0.2'].pics.concat(r['-1'].pics.map(p => Object.assign({}, p, { t: p.t + 10 }))), [Object.assign(r['0.2'].cr[0] || {}, { label: 'staged 0.2 m side by side' }), Object.assign(Object.assign({}, r['-1'].cr[0] || {}), { label: 'staged across', t0: (r['-1'].cr[0] || {}).t0 + 10, t1: (r['-1'].cr[0] || {}).t1 + 10 })].filter(e => e.a), arg('--sheet'), launch);
    process.exitCode = ok ? 0 : 1; return;
  }
  if (arg('--game')) { const size = +arg('--game'), seed = +arg('--seed', 91), secs = +arg('--secs', 88); label = `${size}v${size} seed ${seed}${setJs ? ' ' + setJs : ''}`; pics = await game(open, launch, ROOT, size, seed, secs, setJs); cr = crossings(pics); }
  else if (arg('--log')) { const o = await fromLog(arg('--log'), +arg('--from-ck', 0), +arg('--from', NaN), +arg('--to', NaN)); pics = o.pics; cr = crossings(pics); label = 'log replay from checkpoint ' + (+arg('--from-ck', 0)) + ' (t ' + o.ckT + ')';
    extra = { replayOk: o.r.ok, maxDev: +o.r.maxDev.toFixed(3), rndMismatch: o.r.rndMismatch, stepMismatch: o.r.stepMismatch, feetMaxPos: +o.r.feet.maxPos.toFixed(3), feetValues: o.r.feet.values, ticks: o.r.ticks, first: o.r.first, perSecond: o.r.perSecond.map(v => +(v || 0).toFixed(3)), engine: o.r.engine }; }
  else if (arg('--file')) { pics = fromFile(arg('--file')); cr = crossings(pics, contactAnkles); label = 'file ankles'; }
  else { console.log('Give --self, --game N, --log FILE or --file FILE.'); return; }
  const S = summary(pics, cr, label); console.log(JSON.stringify(Object.assign(S, extra.engine ? { replayOk: extra.replayOk, maxDev: extra.maxDev, firstOver: extra.first, rndMismatch: extra.rndMismatch, stepMismatch: extra.stepMismatch, feetMaxPos: extra.feetMaxPos, feetValues: extra.feetValues, ticks: extra.ticks } : {})));
  const at = arg('--at') ? arg('--at').split(',').map(Number) : null;
  if (has('--list')) for (const e of cr) console.log('  ' + line(e));
  else if (at) for (const t of at) { const near = cr.filter(e => e.t0 <= t + 1 && (e.t1 || e.t0) >= t - 1); console.log(`  around ${t}: ${near.length} crossings`); for (const e of near) console.log('    ' + line(e)); }
  const EP = episodes(cr);
  const worst = at ? at.map(t => EP.filter(m => m.t0 - 0.5 <= t && m.t1 + 0.5 >= t).sort((x, y) => y.secs - x.secs)[0] || [...cr].sort((x, y) => Math.abs(x.t0 - t) - Math.abs(y.t0 - t))[0]).filter(Boolean) : EP.slice(0, +arg('--worst', 3));
  if (!at) for (const m of worst) console.log('  worst moment: ' + epLine(m)); else for (const m of worst) console.log('  sheet row: ' + (m.secs !== undefined ? epLine(m) : line(m)));
  if (arg('--json')) fs.writeFileSync(arg('--json'), JSON.stringify({ summary: S, extra, crossings: cr, moments: EP }));
  if (arg('--sheet') && worst.length && pics[0].f[0].J) await sheet(pics, worst, arg('--sheet'), launch);
})();
