// buglog-test.js: checks the bug log (src/buglog.js, docs/bug-log.md) in the real game, in headless Chromium.
//
//   npm run check:buglog [-- --secs 130 --keep DIR --quick]
//
// Three games are played for real (the browser's own frame loop, a person's keys, bots) and each exports its file:
//   1. 1v1 against a bot, with a planted fault (the stick held with the speed settings at 0) and the keys N (mark) and
//      Shift+N (export) pressed the way a person does.
//   2. 2v2 with bots in three seats, exported from the pause menu's Export bug log row; a mark from L3 + R3 on a pad.
//   3. 2v2 online: the host and the guest are two tabs. The host's file is replayed; the guest's file is compared with that replay.
// Every host file is then replayed in the headless sim from its starting checkpoint (tools/buglog-replay.js) and must
// reproduce every player's and the ball's position within 1 cm over the whole window. Also checked: the schema has
// every item of the spec with units, the summary flags the planted fault, the recorder costs under 0.5 ms a frame,
// and the file size is reported. --quick plays 30 s instead of the full window (for a fast look).
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { open, launch, ROOT } = require('./page');
const { replay, replayGuest } = require('./buglog-replay');
const { bugDecode } = require('../src/bugsummary');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const quick = process.argv.includes('--quick'), SECS = +arg('secs', quick ? 30 : 130), keep = arg('keep', null), only = arg('only', null);
let failed = 0;
const fail = m => { console.log('FAIL: ' + m); failed++; process.exitCode = 1; };
const ok = (c, m) => { if (!c) fail(m); return c; };

(async () => {
  const browser = await launch(), ctx = await browser.newContext({ viewport: { width: 480, height: 300 }, acceptDownloads: true });
  // the pages do not draw (the software GL renderer would be the slowest thing in the test); the game loop, input and recorder run as they do for a person
  const mk = async () => { const o = await open(ctx, ROOT, { freeze: false }); await o.page.setViewportSize({ width: 480, height: 300 }); await o.page.evaluate(() => { renderer.render = () => {}; document.hasFocus = () => true; Object.defineProperty(document, 'hidden', { get: () => false }); }); return o; };   // netFocused: two tabs cannot both have the focus, and an unfocused tab sends an idle pad online
  const simT = p => p.evaluate(() => window.__net.simTime());
  const waitSim = async (p, sec) => { const t0 = await simT(p); for (let i = 0; i < 4000; i++) { await p.waitForTimeout(40); if (await simT(p) - t0 >= sec) return; } throw new Error('the game did not run ' + sec + ' s'); };
  const grab = async (page, act) => { const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), act()]); const f = await dl.path(); const raw = fs.readFileSync(f); return { name: dl.suggestedFilename(), raw, d: JSON.parse(zlib.gunzipSync(raw).toString('utf8')) }; };
  // a person at the keyboard for `secs` of game time: walks, sprints, dribbles, jumps, passes and shoots at random (seeded).
  // The keys go in through the game's own key sets (what a keydown listener fills), so two tabs can play at once.
  const kb = page => ({ down: k => page.evaluate(k => window.__demo.keys.add(k), k), up: k => page.evaluate(k => window.__demo.keys.delete(k), k), press: k => page.evaluate(k => window.__demo.pressed.add(k), k) });
  const play = async (page, secs, who) => {
    const K = kb(page);
    let s = who === 'guest' ? 77 : 31; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const t0 = await simT(page);
    while (await simT(page) - t0 < secs) {
      const dirs = ['KeyW', 'KeyA', 'KeyS', 'KeyD'].filter(() => rnd() < 0.4), sprint = rnd() < 0.4;
      for (const k of dirs) await K.down(k); if (sprint) await K.down('KeyZ');
      const hold = 250 + rnd() * 500; await page.waitForTimeout(hold);
      const r = rnd();
      if (r < 0.05) await K.press(rnd() < 0.5 ? 'KeyQ' : 'KeyE'); else if (r < 0.25) await K.press('KeyM'); else if (r < 0.4) await K.press('Space'); else if (r < 0.55) await K.press('KeyG'); else if (r < 0.65) await K.press('KeyF');
      await page.waitForTimeout(80);
      for (const k of dirs) await K.up(k); if (sprint) await K.up('KeyZ');
    }
  };
  const decodeInfo = d => { const D = bugDecode(d); const sm = D.col('sim'); return { D, secs: D.n > 1 ? sm[D.n - 1] - sm[0] : 0 }; };
  const checkSchema = d => {
    const names = d.schema.columns.map(c => c.name), has = (...ns) => ns.every(n => names.includes(n));
    ok(d.zballBugLog === 2 && d.header && d.schema && d.hz && d.header.commit !== undefined, 'the header lacks the version, schema or build');
    ok(d.schema.columns.every(c => c.unit && c.step !== undefined), 'a column has no unit or step');
    // spec: per tick, raw input for every human (all buttons and stick axes), every player's position, velocity, facing, state, pivot foot, foot contact, ball ownership; the ball; the clocks, score and possession
    for (const id of d.schema.ids) ok(has(id + '.ix', id + '.iy', id + '.sprint', id + '.protect', id + '.btn', id + '.rsx', id + '.rsy', id + '.rsm', id + '.x', id + '.y', id + '.z', id + '.vx', id + '.vy', id + '.vz', id + '.yaw', id + '.state', id + '.role', id + '.ctrl', id + '.air', id + '.fLx', id + '.fLy', id + '.fLz', id + '.fLc', id + '.fLs', id + '.fRx', id + '.fRy', id + '.fRz', id + '.fRc', id + '.fRs'), id + ' lacks a spec column');
    ok(has('bx', 'by', 'bz', 'bvx', 'bvy', 'bvz', 'bwx', 'bwy', 'bwz', 'bstate', 'hold', 'owner', 'pivot', 'pivotX', 'pivotZ', 'sim', 'shotClock', 'gameClock', 'scoreHome', 'scoreAway', 'poss', 'phase'), 'the ball, pivot, clock or score columns are missing');
    const h = d.header; ok(h.game && h.settings && Object.keys(h.settings).length > 100 && h.players.length === 4 && h.players.every(p => p.ratings && p.ratings.off && 'bot' in p) && 'seed' in h && h.randomness, 'the header lacks the mode, rules, settings, builds, ratings, bot profile or seed');
    ok(d.checkpoints.length && d.checkpoints[0].snap && d.checkpoints[0].snap.world && d.checkpoints[0].snap.objs.length > 500, 'there is no starting snapshot');
    ok(['catch', 'pickup', 'dribble_start', 'dribble_end', 'pass', 'shot', 'block', 'steal', 'foul', 'violation', 'rebound', 'mark'].every(t => d.schema.event.types.includes(t)), 'the event types are not all in the schema');
    ok(d.schema.frame.pad.length === 15 && d.schema.buttons.includes('dribble'), 'the frame schema lacks the pad fields');
  };
  const report = (label, d, bytes) => {
    const c = d.cost, { secs } = decodeInfo(d);
    console.log('  ' + label + ': ' + Math.round(bytes / 1024) + ' KB gzipped, ' + secs.toFixed(1) + ' s of play, ' + d.ticks.n + ' steps, ' + d.frames.length + ' frames, ' + d.events.length + ' events, ' + d.checkpoints.length + ' checkpoints; recorder cost ' + c.msPerFrame + ' ms/frame (worst frame ' + c.worstFrameMs + ' ms, checkpoint ' + c.msPerCheckpoint + ' ms).');
    return c;
  };
  const checkReplay = async (label, d) => {
    const t0 = Date.now(), r = await replay(d, { tol: 0.01 });
    console.log('  ' + label + ' replay: ' + r.frames + ' frames, ' + r.ticks + ' steps = ' + (r.ticks / d.hz).toFixed(1) + ' s in ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s; largest difference ' + (r.maxDev * 100).toFixed(3) + ' cm, rms ' + (r.rms * 100).toFixed(3) + ' cm; restarts ' + r.restores + '; events ' + r.events.replay + '/' + r.events.file + '.');
    ok(r.ok, label + ': the replay does not match the file' + (r.first ? ' (first over 1 cm: tick ' + r.first.tick + ', ' + r.first.col + ', file ' + r.first.file + ', replay ' + r.first.replay + ')' : ' (random draws ' + r.rndMismatch + ', step mismatches ' + r.stepMismatch + ')'));
    ok(r.events.missing === 0, label + ': ' + r.events.missing + ' events in the file are not in the replay');
    ok(r.feet.values > 1000 && r.feet.maxPos <= 0.01 && r.feet.maxSlip <= 0.01 && r.feet.flagMismatch === 0, label + ': the drawn feet in the replay do not match the file (' + r.feet.values + ' values, largest ' + (r.feet.maxPos * 100).toFixed(3) + ' cm, planted flags differing ' + r.feet.flagMismatch + ')');
    console.log('  ' + label + ' feet: ' + r.feet.values + ' values, largest position difference ' + (r.feet.maxPos * 100).toFixed(3) + ' cm, slip ' + (r.feet.maxSlip * 100).toFixed(3) + ' cm, planted flags differing ' + r.feet.flagMismatch + ' of ' + r.feet.flags);
    const gs = decodeInfo(d).secs;   // the window is 120 s of GAME time, however slow the page ran
    ok(gs >= Math.min(SECS, 120) - (SECS < 60 ? 3 : 1), label + ': the window holds only ' + gs.toFixed(1) + ' s of game');
    return r;
  };
  const files = {};

  /* ---- 1. 1v1 against a bot; planted fault; N and Shift+N ---- */
  console.log('1. 1v1 against a bot (' + SECS + ' s)');
  if (!only || only === '1') {
    const { page, errors } = await mk(); page.on('console', () => {});
    await page.evaluate(() => { const D = window.__demo; D.P.timeScale = 2; D.P.rulesMode = 'half'; D.P.gameMinutes = 10; D.mateSetOn(false, true); D.defSetOn(true, true); D.P.oppBot = true; D.rulesStart(); });
    await page.focus('#c');
    await play(page, SECS - 8, 'host');
    // the planted fault: every speed setting at 0 (the pivot step too: holding a dead ball, the stick steps round the pivot foot), the stick held
    await page.evaluate(() => { const P = window.__demo.P; window.__saved = [P.jogSpeed, P.sprintSpeed, P.protectSpeed, P.defSpeed, P.pivotStepSpeed]; P.jogSpeed = P.sprintSpeed = P.protectSpeed = P.defSpeed = P.pivotStepSpeed = 0; log('TUNE', 'test: speeds set to 0 (planted fault)'); });
    await waitSim(page, 1.6);   // Realistic movement (T36) brakes a sprint over about 1 s: the body has stopped before the stick is held
    const K1 = kb(page), tPlant0 = await simT(page);
    await K1.down('KeyD'); await waitSim(page, 2); await K1.up('KeyD');
    const tPlant1 = await simT(page);
    await page.evaluate(() => { const P = window.__demo.P; [P.jogSpeed, P.sprintSpeed, P.protectSpeed, P.defSpeed, P.pivotStepSpeed] = window.__saved; log('TUNE', 'test: speeds back'); });
    await play(page, 3, 'host');
    await page.keyboard.press('KeyN'); await waitSim(page, 0.3);                      // N marks
    const f = await grab(page, () => page.keyboard.press('Shift+KeyN'));              // Shift+N exports and saves
    files.solo = f;
    ok(/\.json\.gz$/.test(f.name), 'Shift+N did not save a .json.gz (' + f.name + ')');
    ok(f.d.marks.length === 1 && f.d.marks[0].by === 'you' && f.d.events.some(e => e[2] === 'mark'), 'N did not put a mark in the file');
    checkSchema(f.d);
    const c = report('1v1', f.d, f.raw.length);
    ok(c.msPerFrame < 0.5, '1v1: the recorder costs ' + c.msPerFrame + ' ms a frame (limit 0.5)');
    const A = f.d.summary.anomalies.filter(a => a.kind === 'no_move' && a.t >= tPlant0 && a.t <= tPlant1 && a.secs >= 0.75);
    ok(A.length >= 1, 'the summary did not flag the stick held with no movement between game seconds ' + tPlant0.toFixed(1) + ' and ' + tPlant1.toFixed(1) + ' (flagged: ' + f.d.summary.anomalies.map(a => a.kind + '@' + a.t).join(', ') + ')');
    if (A.length) console.log('  planted fault flagged: ' + A[0].text + (A[0].why ? ' [' + A[0].why + ']' : ''));
    await checkReplay('1v1', f.d);
    const errs = errors.filter(e => !/favicon|ERR_FAILED|net::/.test(e)); ok(!errs.length, '1v1 page errors: ' + errs.slice(0, 3).join(' | '));
    await page.close();
  }

  /* ---- 2. 2v2, the pause menu's row, L3 + R3 ---- */
  console.log('2. 2v2 with bots (' + SECS + ' s)');
  if (!only || only === '2') {
    const { page, errors } = await mk();
    await page.evaluate(() => { const D = window.__demo; D.P.timeScale = 2; D.P.rulesMode = 'half'; D.P.gameMinutes = 10; D.teamSizeSet(2); D.P.oppBot = true; D.rulesStart(); });
    await page.focus('#c');
    await play(page, SECS - 3, 'host');
    // L3 + R3 on a pad (a fake pad with both sticks clicked in)
    await page.evaluate(() => { const b = i => ({ pressed: i === 10 || i === 11, value: 1 }); const g = { connected: true, id: 'test pad', buttons: Array.from({ length: 18 }, (_, i) => b(i)), axes: [0, 0, 0, 0] }; window.__oldGP = navigator.getGamepads; navigator.getGamepads = () => [g]; });
    await waitSim(page, 0.3);
    await page.evaluate(() => { navigator.getGamepads = window.__oldGP; });
    const f = await grab(page, () => page.evaluate(() => { MENU_ROWS.find(r => r.label === 'Export bug log').action(); }));
    files.duo = f;
    ok(f.d.marks.some(m => m.by === 'you'), 'L3 + R3 did not put a mark in the file');
    checkSchema(f.d);
    const c = report('2v2', f.d, f.raw.length);
    ok(c.msPerFrame < 0.5, '2v2: the recorder costs ' + c.msPerFrame + ' ms a frame (limit 0.5)');
    await checkReplay('2v2', f.d);
    const errs = errors.filter(e => !/favicon|ERR_FAILED|net::/.test(e)); ok(!errs.length, '2v2 page errors: ' + errs.slice(0, 3).join(' | '));
    await page.close();
  }

  /* ---- 3. online: host and guest ---- */
  console.log('3. 2v2 online, host and guest (' + SECS + ' s)');
  if (!only || only === '3') {
    const H = await mk(), G = await mk();
    await H.page.evaluate(() => { const D = window.__demo; D.P.timeScale = 1; D.teamSizeSet(2); D.P.rulesMode = 'half'; D.P.oppBot = true; D.rulesStart(); });
    const code = await H.page.evaluate(() => window.__net.hostLocal());
    await G.page.evaluate(c => window.__net.joinLocal(c), code);
    await waitSim(H.page, 1);
    await Promise.all([H.page, G.page].map(pg => pg.evaluate(() => { LV.show = false; })));   // the game was started by script, not from the lobby, so close the lobby screen that holds the pad
    await Promise.all([H.page.focus('#c'), G.page.focus('#c')]);
    // the guest's keys go to the guest's page, the host's to the host's: both play at once
    await Promise.all([play(H.page, SECS, 'host'), play(G.page, SECS, 'guest')]);
    const [hf, gf] = [await grab(H.page, () => H.page.evaluate(() => { MENU_ROWS.find(r => r.label === 'Export bug log').action(); })), await grab(G.page, () => G.page.evaluate(() => { document.getElementById('netlog').click(); }))];
    files.host = hf; files.guest = gf;
    ok(hf.d.header.net.role === 'host' && gf.d.header.net.role === 'guest' && gf.d.hostRole === 'guest', 'the files do not say host and guest');
    checkSchema(hf.d);
    const hc = report('host', hf.d, hf.raw.length), gc = report('guest', gf.d, gf.raw.length);
    ok(hc.msPerFrame < 0.5, 'host: the recorder costs ' + hc.msPerFrame + ' ms a frame (limit 0.5)');
    ok(gf.d.ticks.n > 20 * Math.min(SECS, 60) * 0.5 && gf.d.frames.length > 100, 'the guest file has too few rows (' + gf.d.ticks.n + ') or frames (' + gf.d.frames.length + ')');
    ok(gf.d.frames.some(f => f[5][0] !== 0 || f[5][1] !== 0), 'the guest\'s own pad is not in its frames');
    ok(decodeInfo(gf.d).secs >= Math.min(SECS, 120) - (SECS < 60 ? 3 : 1), 'the guest file holds only ' + decodeInfo(gf.d).secs.toFixed(1) + ' s of game');
    ok(hf.d.frames.some(f => Object.keys(f[6]).length), 'the host\'s frames never hold the friend\'s pad');
    await checkReplay('host', hf.d);
    const r = await replayGuest(gf.d, hf.d);
    console.log('  guest vs host replay: ' + r.rowsInWindow + ' guest rows inside the window, ' + r.values + ' values; largest difference ' + (r.maxDev * 100).toFixed(3) + ' cm' + (r.worst ? ' (' + r.worst.col + ')' : '') + '.');
    ok(r.ok, 'the guest\'s rows do not match the host\'s replay');
    ok(r.rowsInWindow > 20 * Math.min(SECS, 60) * 0.5, 'too few guest rows fall inside the host\'s window (' + r.rowsInWindow + ')');
    const errs = H.errors.concat(G.errors).filter(e => !/favicon|ERR_FAILED|net::/.test(e)); ok(!errs.length, 'online page errors: ' + errs.slice(0, 3).join(' | '));
  }
  if (keep) { fs.mkdirSync(keep, { recursive: true }); for (const [k, f] of Object.entries(files)) fs.writeFileSync(path.join(keep, k + '.json.gz'), f.raw); console.log('saved the files in ' + keep); }
  console.log(failed ? 'Bug log check FAILED (' + failed + ')' : 'Bug log check passed');
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
