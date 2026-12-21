// frame-rate.js (M124): is it the same game on every screen? The game's own frame() (src/loop.js) with a made-up clock that ticks at the rate, against the headless way (one
// input before each physics step), seeded. From the overnight research's scripts (branch overnight, docs/research/overnight/P1-same-game.md). Runs in Node on the sim's stubs.
//   node tools/frame-rate.js [--secs 180] [--seeds 1,2,3] [--rates 30,60,80u,144,240,360] [--modes 0,1]   bots alone, 2v2 full court: passes to nobody, the on-ball man's jumps,
//                            and every position after every step against headless (80u: 80 a second, uneven, 1 frame time in 0.4 to 1.6). --size 5: 5v5
//   --page                   the same in the real page (Chromium; headless is then the page's too)
//   --presses [--count 100]  a person (a made-up pad) guarding, helping and off the ball: Cross 80 ms and 20 ms long at random moments, at 144 and 360: which became a jump
//   --green [--count 400]    a person alone: the right stick held 480 ms, give or take 25 as a hand is, at 60 and 360: the share of green
//   --cost [--secs 20]       milliseconds a picture at 60 in the page (nothing sent to the screen), 2v2 and 5v5, off and on
'use strict';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : d; }, has = k => process.argv.includes(k);
const SECS = +arg('--secs', has('--cost') ? 20 : 180), SEEDS = arg('--seeds', '1,2,3').split(',').map(Number), RATES = arg('--rates', '30,60,80u,144,240,360').split(','), MODES = arg('--modes', '0,1').split(',').map(Number), SIZE = +arg('--size', 2);

// what every run shares: the game's random numbers apart from the drawing's, a clock of our own, no WebGL
const SETUP = o => `const O = ${JSON.stringify(o)};
  const mk = seed => { let s = (seed * 7919 + 13) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const game = mk(O.seed), draw = mk(99), me = mk(O.seed + 5000), jit = mk(O.seed + 9000), real = performance.now.bind(performance); let inGame = false;
  Math.random = () => inGame ? game() : draw();
  let now = 1e6; try { Object.defineProperty(performance, 'now', { value: () => now, configurable: true }); } catch (e) { performance.now = () => now; }
  renderer.render = () => {}; P.directorCam = 0; P.gameMinutes = 30; P.inputPerStep = O.on; if (gameMenu.stopBackdrop) gameMenu.stopBackdrop(); gameMenu.close();
  const cf = controlFrame, so = stepOnce; controlFrame = (...a) => { inGame = true; try { return cf(...a); } finally { inGame = false; } }; stepOnce = h => { inGame = true; try { so(h); } finally { inGame = false; } afterStep(); };
  const fps = parseFloat(O.rate), uneven = /u$/.test(String(O.rate)), tick = () => 1000 / fps * (uneven ? 0.4 + 1.2 * jit() : 1);
  const bare = () => { renderState = () => ({ bp: ballMesh.position, pp: player.position }); drawSkeletons = drawFinishArm = updateNet = updateMeter = fxFrame = liveFrame = updateWallVisibility = updateHoopVisibility = () => {}; handMesh.position.set = () => {}; };
  const taps = []; { const tap = bugLogTap; bugLogTap = (tag, msg) => { for (const f of taps) f(tag, msg); return tap(tag, msg); }; }
  const bots = n => { P.rulesMode = 'full'; teamSizeSet(n); if (!P.defOn) defSetOn(true, true); watchSet(true, true); };
  const begin = () => { STATS.persist = false; inGame = true; rulesStart(); inGame = false; now += 1; last = now; acc = 0; };`;

const BOTS = o => `(() => { ${SETUP(o)}
  const N = O.secs * 120, C = { pass: 0, nobody: 0, ask: 0, got: 0, zero: 0, frames: 0 }, H = new Uint32Array(N), fb = new Float64Array(1), ub = new Uint32Array(fb.buffer); let n = 0, h = 2166136261, end = null, done = false;
  const put = v => { fb[0] = v; h = Math.imul(h ^ ub[0], 16777619) >>> 0; h = Math.imul(h ^ ub[1], 16777619) >>> 0; };
  const where = () => { const b = ballBody.translation(), out = [b.x, b.y, b.z]; for (const p of players) if (playerOn(p)) { const t = p.role === 'off' && p === CTX.off ? mate : p === CTX.help ? p.h : p.body.translation(); out.push(t.x, t.z); } return out; };
  const afterStep = () => { if (n >= N) { done = true; return; } const w = where(); for (const v of w) put(v); H[n++] = h; if (n === N) { end = w; done = true; } };
  if (!O.draw) bare();
  taps.push((tag, msg) => { if (done) return; if (tag === 'DEFEND' && msg.startsWith('Jump pressed')) C.got++; if (tag === 'PASS' && / pass from /.test(msg)) { C.pass++; if (/aim [\\d.]+ m ahead/.test(msg)) C.nobody++; } });
  bots(O.size); for (const b of new Set(players.map(p => p.bot).filter(Boolean))) { const f = b.defence.bind(b); b.defence = () => { const r = f(); if (r && r.jump && !done) C.ask++; return r; }; }
  begin();
  if (O.rate === 'headless') while (!done) { controlFrame(BOT_NEUTRAL, simTime * 1000); stepOnce(1 / P.hz); }
  else while (!done) { now += tick(); const n0 = n; frame(now); if (n === n0) C.zero++; C.frames++; }
  return JSON.stringify({ C, end, H: Array.from(H) });
})()`;

// one job at a time: guarding the ball, helping, off the ball. The other three are bots; the press comes when he stands on the floor and nothing holds a jump back
const PRESSES = o => `(() => { ${SETUP(o)}
  const gp = { connected: true, index: 0, id: 'script', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [gp];
  const JOB = ['dfn', 'help', 'off'], R = {}; for (const j of JOB) R[j] = { asked: 0, jumped: 0, delay: 0 };
  let cur = null; const air = () => H1.role === 'dfn' ? !def.grounded || def.jumpAt >= 0 : H1.role === 'help' ? H1.h.jy > 0 : H1.role === 'off' ? mate.jy > 0 : true;
  const afterStep = () => { if (cur && cur.at <= now && !cur.up && H1.role === cur.job && air()) { cur.up = true; R[cur.job].jumped++; R[cur.job].delay += now - cur.at; } };
  bare(); bots(2); watchSet(false, true); P.rulesMode = 'full'; teamSizeSet(2); H1.ctrl = 'pad'; for (const p of [A1, H2, A2]) { p.ctrl = 'bot'; p.botDefends = true; } H2.bot = H2.bot || homeBot; P.oppBot = true; begin();
  let next = now + 500, void_ = 0; const t0 = now, press = on => { gp.buttons[0] = { pressed: on, value: on ? 1 : 0 }; };
  while (JOB.some(j => R[j].asked < O.count) && now - t0 < 9e6) {
    const t1 = now + tick();
    if (!cur && next <= t1) { const j = H1.role; if (JOB.includes(j) && R[j].asked < O.count && !air() && rules.phase === 'live' && !(j === 'off' && mate.receiving)) cur = { job: j, at: next, off: next + O.ms, up: false }; else next = t1 + 100 * me(); }
    if (cur) press(t1 >= cur.at && t1 < cur.off);      // what the pad shows at this picture
    if (rules.phase === 'over') { inGame = true; rulesStart(); inGame = false; }
    now = t1; frame(now);
    if (cur && now > cur.at + 300) { if (!cur.up && cur.job !== H1.role) void_++; else R[cur.job].asked++; next = now + 300 + 900 * me(); cur = null; press(false); }
  }
  return JSON.stringify({ R, void_, mins: (now - t0) / 60000 });
})()`;

const GREEN = o => `(() => { ${SETUP(o)}
  const gp = { connected: true, index: 0, id: 'script', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [gp];
  const C = { GREEN: 0, EARLY: 0, LATE: 0 }, afterStep = () => {}; bare(); P.rulesMode = 'off'; teamSizeSet(1); mateSetOn(false, true); defSetOn(false, true); begin();
  taps.push((tag, msg) => { const m = tag === 'SHOT' && /^Meter .*?(GREEN|EARLY|LATE)/.exec(msg); if (m) C[m[1]]++; });
  const spot = () => { const G = goalFor(1); playerBody.setTranslation({ x: G.x - 4.6, y: playerBody.translation().y, z: 0 }, true); pl.vx = pl.vz = 0; pl.yaw = Math.PI / 2; snapPrev(); };
  const g01 = () => Math.sqrt(-2 * Math.log(1 - me())) * Math.cos(2 * Math.PI * me()), go = ms => { const e = now + ms; while (now < e) { now += tick(); frame(now); } };
  for (let k = 0; k < O.count; k++) {
    gp.axes[3] = 0; inGame = true; spot(); recallBall(); inGame = false; { const e = now + 4000; while (now < e && (ctl.state !== 'held' || ctl.pending)) go(50); go(300 + 50 * me()); }
    const on = now + 20 * me(), off = on + 480 + 25 * g01(); while (now < off + 400) { now += tick(); gp.axes[3] = now >= on && now < off ? -1 : 0; frame(now); }
  }
  return JSON.stringify(C);
})()`;

const COST = o => `(() => { ${SETUP(o)}
  const afterStep = () => {}; bots(O.size); begin(); const T = [];
  for (let k = 0; k < (O.secs + 3) * 60; k++) { now += 1000 / 60; const a = real(); frame(now); if (k >= 180) T.push(real() - a); }
  T.sort((a, b) => a - b); return JSON.stringify({ mean: T.reduce((a, b) => a + b, 0) / T.length, p50: T[T.length >> 1], p99: T[Math.floor(T.length * 0.99)] });
})()`;

let browser = null;
async function play(code, page) {
  if (!page) { const { createContext } = require('../sim/context'); return JSON.parse((await createContext({ seed: 1 })).run(code)); }
  const { open, launch, ROOT } = require('./page'); browser = browser || await launch();
  const { page: pg } = await open(browser, ROOT, { freeze: true, noTitle: true }); try { return JSON.parse(await pg.evaluate(code)); } finally { await pg.close(); }
}
const pct = (a, b) => b ? (100 * a / b).toFixed(1) + '%' : '-';
(async () => {
  let bad = 0;
  if (has('--presses')) {
    for (const on of MODES) for (const rate of arg('--rates', '144,360').split(',')) for (const ms of [80, 20]) {
      const r = await play(PRESSES({ seed: SEEDS[0], rate, on, ms, count: +arg('--count', 100) }), has('--page')), J = { dfn: 'guarding', help: 'helping', off: 'off the ball' };
      console.log(`inputPerStep ${on}, ${rate} pictures a second, Cross ${ms} ms: ` + Object.entries(r.R).map(([j, q]) => `${J[j]} ${q.jumped} of ${q.asked} (${(q.delay / Math.max(1, q.jumped)).toFixed(1)} ms)`).join(', ') + `; ${r.void_} not counted (he changed jobs)`);
      if (on) for (const q of Object.values(r.R)) bad += q.asked - q.jumped;
    }
  } else if (has('--green')) {
    for (const on of MODES) for (const rate of arg('--rates', '60,360').split(',')) { const c = await play(GREEN({ seed: SEEDS[0], rate, on, count: +arg('--count', 400) }), has('--page')), n = c.GREEN + c.EARLY + c.LATE; console.log(`inputPerStep ${on}, ${rate} pictures a second: green ${c.GREEN} of ${n} (${pct(c.GREEN, n)}, give or take ${(100 * Math.sqrt(c.GREEN / n * (1 - c.GREEN / n) / n)).toFixed(1)}), early ${c.EARLY}, late ${c.LATE}`); }
  } else if (has('--cost')) {
    for (const size of [2, 5]) for (const on of MODES) { const r = await play(COST({ seed: SEEDS[0], rate: 60, on, size, secs: SECS }), true); console.log(`${size}v${size}, inputPerStep ${on}: ${r.mean.toFixed(2)} ms a picture on average, middle ${r.p50.toFixed(2)}, slowest in a hundred ${r.p99.toFixed(2)}`); }
  } else {
    const base = {}; const run = (seed, rate, on) => play(BOTS({ seed, rate, on, size: SIZE, secs: SECS }), has('--page'));
    const line = (name, L) => { const s = k => L.reduce((a, r) => a + r.C[k], 0); console.log(`${name}: passes to nobody ${s('nobody')} of ${s('pass')} (${pct(s('nobody'), s('pass'))}), on-ball jumps asked ${s('ask')}, taken ${s('got')}` + (s('frames') ? `, pictures with no step ${pct(s('zero'), s('frames'))}` : '')); return s; };
    for (const seed of SEEDS) base[seed] = await run(seed, 'headless', 1);
    line('headless', Object.values(base));
    for (const on of MODES) for (const rate of RATES) {
      const L = [], first = []; for (const seed of SEEDS) { const r = await run(seed, rate, on), b = base[seed]; L.push(r); const at = r.H.findIndex((v, i) => v !== b.H[i]); first.push(at); r.same = at < 0 && r.end.every((v, i) => Object.is(v, b.end[i])); }
      const s = line(`inputPerStep ${on}, ${rate.replace('u', ' uneven')} pictures a second`, L), same = L.filter(r => r.same).length;
      console.log(`    same as headless, every position after every step and the last: ${same} of ${L.length}` + (same < L.length ? '; first different step ' + first.map((a, i) => 'seed ' + SEEDS[i] + ': ' + (a < 0 ? 'none' : a)).join(', ') : ''));
      if (on) bad += s('nobody') + (s('ask') - s('got')) + (L.length - same);
    }
  }
  if (browser) await browser.close();
  if (!has('--green') && !has('--cost')) console.log(bad ? 'FRAME RATE CHECK FAILED (' + bad + ')' : 'Frame rate check passed'); if (bad) process.exitCode = 1;
})().catch(e => { console.error('FRAME RATE CHECK FAILED: ' + (e && e.stack || e)); process.exit(1); });
