// buglog-replay.js: plays a bug log's window again in the headless sim and compares it with what was recorded
// (tools/buglog.js --replay; npm run check:replay). The headless game is restored from the file's starting checkpoint
// (src/bugstate.js), then every frame is replayed the way the browser's loop ran it: the pad the game read, each online
// friend's pad, the Math.random draws, the clock the game saw, then the recorded number of physics steps. After each
// frame the rows the replay wrote (src/buglog.js bugTick) are compared with the rows in the file.
'use strict';
const { bugDecode } = require('../src/bugsummary'), { mathOf } = require('./winmath');

const WATCH = ['bx', 'by', 'bz'];
/**
 * d       the parsed bug log (a host or solo file)
 * opts    { tol: metres (default 0.01), from: first checkpoint index, onFrame }
 * returns { ok, frames, ticks, maxDev, rms, first, perPlayer, worst, rndMismatch, stepMismatch, restores, events }
 */
async function replay(d, opts = {}) {
  if (d.hostRole === 'guest') throw new Error('A guest file has no simulation to replay: its host rows play back as they are (replayGuest).');
  const tol = opts.tol || 0.01;
  // The engine runs the game's own code: 'node' is the headless sim (fast; its Math functions differ from Chrome's in the
  // last bit, so a knife-edge in the game can send it a different way after a while), 'chromium' loads the real game page in
  // headless Chromium (the engine the file was recorded in, when it is the same version, replays bit for bit).
  // M132: it also gets the Math of the browser the file was recorded in (tools/winmath.js): CJ plays in Firefox on Windows, whose sin, cos, tan and hypot end in another last digit.
  const math = opts.math === false ? null : mathOf(d.header && d.header.userAgent);
  const man = d.checkpoints.some(c => c.snap && c.snap.roots.NM);   // M178: recorded in a visit with the man of Trial A5: his files are needed
  let eng; if (opts.engine === 'node') eng = await nodeEngine(); else { try { eng = await chromiumEngine(math, man ? '?man=new' : ''); } catch (e) { if (opts.engine === 'chromium') throw e; eng = await nodeEngine(); eng.fellBack = String(e.message).split('\n')[0]; } }   // 'auto' (the default): Chromium if it can start, else the headless sim
  const run = eng.run;
  const D = bugDecode(d), hz = d.hz, ids = d.schema.ids;
  await run(`globalThis.__fnow = 0; globalThis.__rq = []; globalThis.__rk = 0; globalThis.__rem = {}; globalThis.__bad = 0; globalThis.__pad = null; globalThis.__ng = 0; globalThis.__seen = {};
    ${math ? math.code : ''}
    bug.mode = 'replay';
    ${eng.clock}
    Math.random = function () { if (__rk < __rq.length) return __rq[__rk++]; __bad++; return 0.5; };
    netRemotePad = function (p) { return bugUnpack(__rem[p.id]); };
    var __nr0 = netRemote, __ne0 = netEdge;
    netRemote = function (g) { return __ng ? __ng[0] : __nr0(g); };
    netEdge = function (k, g) { if (!__ng) return __ne0(k, g); const r = __ng[0]; if (!r || !(r[k] > (__seen[k] || 0))) return false; __seen[k] = r[k]; return true; };`);
  const cks = d.checkpoints.filter(c => c.snap);
  const ck0 = cks[opts.from || 0];
  const byFrame = new Map(cks.map(c => [c.frame, c]));
  const colIx = d.schema.columns.map(c => c.name);
  const watch = [...WATCH]; for (const id of ids) watch.push(id + '.x', id + '.y', id + '.z');
  const FOOT = []; for (const id of ids) for (const f of ['fL', 'fR']) FOOT.push(id + '.' + f + 'x', id + '.' + f + 'y', id + '.' + f + 'z', id + '.' + f + 'c', id + '.' + f + 's');
  const rec = {}; for (const c of watch.concat(FOOT)) rec[c] = D.col(c);
  const onC = {}; for (const id of ids) onC[id] = D.col(id + '.on');
  const res = { ok: true, engine: eng.name, math: math && math.name, exact: { checkpoints: 0, same: 0, first: null }, fellBack: eng.fellBack, frames: 0, ticks: 0, maxDev: 0, sumSq: 0, nSq: 0, first: null, worst: null, rndMismatch: 0, stepMismatch: 0, restores: 0, feet: { values: 0, maxPos: 0, maxSlip: 0, flagMismatch: 0, flags: 0, worst: null }, perPlayer: {}, perSecond: [], tol };
  // M69: 5v5's six extra seats (src/five.js fiveMake) are made the first time 5v5 is put on, and from then on they are in every log of that session, 1v1 and 2v2 too. The
  // replay page has only the four made at load: the six came back as plain data with no body to draw, and the first frame crashed. Made here first, as the game makes them. And a figure's
  // drawn planted body (rig.sb, src/sbody.js) is made at its first draw: what the file has of it is only its numbers, so it is left for the first draw to make.
  const fiveMade = ck => { const r = ck.snap.roots.players; return !!r && ck.snap.objs[r.r].v.length > 4; };
  const restore = async ck => {
    if (fiveMade(ck)) await run('fiveMake()');
    await run('bugRestore(' + JSON.stringify(ck.snap) + '); bug.tickN = ' + ck.tick + '; bugPrimePrev();');
    await run('for (const p of players) if (p.skel.sb && !(p.skel.sb.body && p.skel.sb.body.mesh)) p.skel.sb = null; __bad = 0;'); res.restores++;   // (the random numbers making the seats drew are no part of the game)
  };
  await restore(ck0);
  // M202: the new man's pose is worked out inside the step, and what is drawn for the first time there (bars, lines) draws random numbers for its ids. In a file that begins later than his visit it was all made long before: made here first, then the save put back again
  if (man && eng.poses && (ck0.tick > 0 || ck0.snap.roots.OM)) {   // OM (M207): his one against one was begun from the menu, outside a step
    await run('renderState(1, 1 / P.hz); if (NM) nmCapture(1 / P.hz);'); await restore(ck0); res.restores--; }
  const frames = d.frames.filter(f => f[0] >= ck0.frame);
  const colOf = {}; for (const c of watch.concat(FOOT)) colOf[c] = colIx.indexOf(c);
  // Files from before M132 left out a picture drawn again with the same blend (a pause): how many there were is read off the wall clock between this record and the next, at 120 a second.
  // About right is enough: each one moves a foot in the air less than the one before. Not where the next picture is a full 0.1 s long (the cap): the page was hidden or stuck there, and drew nothing. PIC_MAX: after so many more nothing moves any further.
  const PIC_MAX = 1500, oldPics = frames.length && frames[0].length < 14;
  const again = (f, j) => {
    if (!oldPics) return f[13] || 0;
    const g = frames[j + 1] ? frames[j + 1][4] - f[4] : 0; if (!(g > 0.1) || f[12] && f[12].some((v, k) => k % 2 && v === 0)) return 0;
    let k = j + 1; while (k < frames.length && (frames[k][11] === null || frames[k][11] === undefined)) k++;
    return k < frames.length && frames[k][11] < 0.0999 ? [0, Math.round(g * 120)] : 0;
  };
  let j = -1;
  for (const f of frames) {
    j++;
    const [i, tick, n, now, t, pad, rem, rnd, cam, ng, al, ad, dr] = f, rp = again(f, j);
    if (eng.poses && byFrame.has(i) && byFrame.get(i) !== ck0) {   // M132: the whole state here, as the file has it and as the replay has it, to the last digit (the rows are rounded to 1 mm: a difference that will matter in a minute does not show in them)
      const x = stateDiff(byFrame.get(i), await run("typeof newsStep === 'function' && newsStep(); bugCapture()")), E = res.exact;
      if (byFrame.get(i).why !== 'external') { E.checkpoints++; if (!x.length) E.same++; else if (!E.first) E.first = { tick, count: x.length, what: x.slice(0, 5) }; }
    }
    if (byFrame.has(i) && byFrame.get(i) !== ck0 && (byFrame.get(i).why === 'external' || opts.restoreAll || (opts.restoreEvery && i % opts.restoreEvery === 0))) await restore(byFrame.get(i));   // something outside the frames changed the game here: start again from its checkpoint
    // one call a frame: the inputs, controlFrame, the recorded number of steps, then this frame's rows
    const out = await run(`(() => {
      __pad = ${JSON.stringify(pad)}; __rq = ${JSON.stringify(rnd)}; __rem = ${JSON.stringify(rem)}; __ng = ${JSON.stringify(ng || 0)}; __seen = ${ng ? JSON.stringify(ng[1]) : '{}'};
      __fnow = ${now}; __rk = 0; bug.tickN = ${tick}; bug.fr = { i: ${i}, t: ${t}, n: 0, rem: {} }; camYaw = ${cam}; if (__ng) net.hostIn = __ng[2];
      controlFrame(bugUnpack(__pad), __fnow);
      const probes = [];
      for (let s = 0; s < ${n}; s++) { ${eng.step}(1 / P.hz); ${opts.probeStep ? 'probes.push(' + opts.probeStep + ');' : ''} }
      bugStepsEnd(); watchFrame(__fnow);
      const rows = []; for (let k = ${tick}; k < ${tick + n}; k++) rows.push(Array.from(bug.T.subarray((k % BUG_CAP) * BUG_NC, (k % BUG_CAP) * BUG_NC + BUG_NC)));
      const bad = __bad; __bad = 0;
      ${eng.poses && al !== undefined && al !== null ? `{ const D = ${JSON.stringify([al, ad].concat(dr || []))}, R = ${JSON.stringify(rp || [])}; for (let k = 0; k < D.length; k += 2) { renderState(D[k], D[k + 1]); for (let q = 0; q < R.length; q += 2) if (R[q] === k / 2) for (let z = Math.min(R[q + 1], ${PIC_MAX}); z > 0; z--) renderState(D[k], 0); } }` : ''}   // the poses the renderer drew from this frame: the feet columns of the next rows
      __bad = 0;   // the drawing may use Math.random: not part of the game
      return { bad, tickN: bug.tickN, rk: __rk, rows, probes${opts.probe ? ', probe: ' + opts.probe : ''} };
    })()`);
    if (out.bad) res.rndMismatch += out.bad;
    if (out.tickN !== tick + n) res.stepMismatch++;
    if (out.rk !== rnd.length) res.rndMismatch++;
    res.frames++;
    if (out.probes.length) (res.stepProbes = res.stepProbes || []).push(...out.probes);
    if (opts.probe) (res.probes = res.probes || []).push(out.probe);
    const rows = out.rows;
    for (let k = 0; k < n; k++) {
      const ix = tick + k - D.tick0; if (ix < 0 || ix >= D.n) continue;
      if (opts.collect) { const o = {}; for (const c of watch) o[c] = rows[k][colOf[c]]; opts.collect.set(tick + k, o); }
      for (const c of watch) {
        const who = c.slice(0, 2); if (ids.includes(who) && onC[who][ix] !== 1) continue;
        const a = rows[k][colOf[c]], b = rec[c][ix]; if (!Number.isFinite(b)) continue;
        const dev = Math.abs(a - b);
        res.sumSq += dev * dev; res.nSq++;
        if (dev > res.maxDev) { res.maxDev = dev; res.worst = { tick: tick + k, col: c, replay: a, file: b }; }
        if (dev > tol && !res.first) res.first = { tick: tick + k, t: +D.col('sim')[ix].toFixed(3), col: c, replay: a, file: b, dev };
        const key = ids.includes(who) ? who : 'ball'; res.perPlayer[key] = Math.max(res.perPlayer[key] || 0, dev);
        const sec = Math.floor((tick + k - D.tick0) / hz); res.perSecond[sec] = Math.max(res.perSecond[sec] || 0, dev);
      }
      // the drawn feet: world position and slip within tolerance, the planted flags equal (only where the poses ran in both)
      if (eng.poses) for (const c of FOOT) {
        const who = c.slice(0, 2), b = rec[c][ix], a = rows[k][colOf[c]]; if (!Number.isFinite(b) || !Number.isFinite(a) || onC[who][ix] !== 1) continue;
        const kind = c[c.length - 1], F = res.feet;
        if (kind === 'c') { F.flags++; if (a !== b) F.flagMismatch++; }
        else { const dev = Math.abs(a - b); F.values++; if (kind === 's') F.maxSlip = Math.max(F.maxSlip, dev); else { if (dev > F.maxPos) { F.maxPos = dev; F.worst = { tick: tick + k, col: c, replay: a, file: b }; } } }
      }
      res.ticks++;
    }
    if (opts.onFrame) opts.onFrame(res);
  }
  res.rms = res.nSq ? Math.sqrt(res.sumSq / res.nSq) : 0;
  // the event streams: the same events at the same ticks
  const key = e => e[0] + '|' + e[2] + '|' + e[3], typed = e => e[2] !== 'log' && e[2] !== 'press' && e[2] !== 'mark' && e[2] !== 'hitch' && e[2] !== 'net';
  const evR = (await run('bug.events.map(e => e.slice(0, 5))')).filter(typed).map(key), evF = d.events.filter(e => typed(e) && e[0] >= ck0.tick && !cks.some(c => c.tick === e[0] && e[1] <= c.t && (c === ck0 || c.why === 'external'))).map(key);   // not the ones an outside action caused just before a checkpoint
  const setR = new Set(evR); res.events = { file: evF.length, replay: evR.length, missing: evF.filter(e => !setR.has(e)).length }; res.missingList = evF.filter(e => !setR.has(e));
  res.ok = res.maxDev <= tol && !res.rndMismatch && !res.stepMismatch && res.feet.maxPos <= tol;
  await eng.close();
  return res;
}

// What differs between a checkpoint in the file and the same moment in the replay: [path, file, replay]. Left out: what only the drawing uses and a replay does not run (the net, the
// camera, the figures and their eased hands: src/skeleton.js), two call-outs timed by the wall clock, and the statistics.
const DRAWN = new Set(['camTarget', 'keys', 'SB_SKEL', 'skel', '_mv', 'meterShow', 'shotCall', 'STATS']), UNRUN = new Set(['netPos', 'netVel', 'flex', 'backFade', 'backDrawn', 'skel', 'pose', 'hsm', 'rsm', 'recv']);
function stateDiff(ck, now) {
  const A = ck.snap, out = [], seen = new Map(), val = e => e && typeof e === 'object' ? JSON.stringify(e) : e;
  const w = (a, b, p) => {
    if (out.length > 200 || a && a.s || b && b.s) return;   // s: not state
    if (!(a && a.r !== undefined) || !(b && b.r !== undefined)) { if (val(a) !== val(b)) out.push([p, val(a), val(b)]); return; }
    if (seen.has(a.r)) return; seen.set(a.r, b.r);
    const x = A.objs[a.r].v, y = now.objs[b.r].v;
    if (A.objs[a.r].k === 'm' || A.objs[a.r].k === 'a' || A.objs[a.r].k === 's') { if (x.length !== y.length) out.push([p + '.length', x.length, y.length]); for (let i = 0; i < Math.min(x.length, y.length); i++) if (A.objs[a.r].k === 'm') w(x[i][1], y[i][1], p + '<' + val(x[i][0]) + '>'); else w(x[i], y[i], p + '[' + i + ']'); }
    else for (const k of Object.keys(x)) if (!UNRUN.has(k)) { if (k in y) w(x[k], y[k], p + '.' + k); }
  };
  if (A.world !== now.world) out.push(['the physics world', A.world.length + ' characters', now.world.length + ' characters']);
  for (const n of Object.keys(A.roots)) if (!DRAWN.has(n) && n in now.roots) w(A.roots[n], now.roots[n], n);
  return out.filter(x => x[0] !== 'watch.speed' && x[0] !== 'P.isoZoom');   // how fast and how near it was shown
}

// the headless sim (sim/context.js): the game's files in a vm context
async function nodeEngine() {
  const { createContext } = require('../sim/context');
  const g = await createContext({ seed: 1, log: false });
  return { name: 'node ' + process.version, run: async code => g.run(code), clock: '__nowMs = function () { return __fnow; };', step: 'stepPhysics', poses: false, close: async () => {} };
}
// the real game page in headless Chromium, its frame loop stopped (tools/page.js)
async function chromiumEngine(math, query) {
  const { open, launch, ROOT } = require('./page');
  const browser = await launch(), { page } = await open(browser, ROOT, { freeze: true, edit: math && math.edit, query });
  const ver = browser.version();
  return {
    name: 'Chromium ' + ver,
    run: async code => page.evaluate(code),
    step: 'stepOnce', poses: true,
    clock: "Object.defineProperty(performance, 'now', { value: function () { return __fnow; }, configurable: true });",
    close: async () => { await browser.close(); }
  };
}

// A guest's file has no simulation: it holds the host's rows as they arrived. Its rows are checked against the HOST's
// replay: at each step the guest has a row for, the replayed positions must agree (within 1 cm).
async function replayGuest(guest, host, tol = 0.01, engine) {
  const map = new Map(), r = await replay(host, { tol, collect: map, engine }), gd = bugDecode(guest);
  const ids = host.schema.ids, cols = ['bx', 'by', 'bz'].concat(...ids.map(id => [id + '.x', id + '.y', id + '.z'])), tick = gd.col('tick');
  let n = 0, max = 0, worst = null, miss = 0, rows = 0;
  for (let i = 0; i < gd.n; i++) {
    const row = map.get(tick[i]); if (!row) { miss++; continue; }
    rows++;
    for (const c of cols) { const a = gd.col(c)[i], b = row[c]; if (!Number.isFinite(a) || !Number.isFinite(b)) continue; const dev = Math.abs(a - b); n++; if (dev > max) { max = dev; worst = { tick: tick[i], col: c, guest: a, replay: b }; } }
  }
  return { host: r, guestRows: gd.n, rowsInWindow: rows, outside: miss, values: n, maxDev: max, worst, ok: r.ok && max <= tol && n > 0 };
}
module.exports = { replay, replayGuest, stateDiff };
