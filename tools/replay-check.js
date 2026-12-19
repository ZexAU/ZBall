// replay-check.js (M69, part of npm run check): records a short bug log in the real page and plays it again with tools/buglog-replay.js, as node tools/buglog.js FILE
// --replay does with CJ's. Recorded fresh each time: a stored log would stop matching at the next change to the game. The page has had 5v5 on first (its ten seats are then in
// every later log of the session, which is what crashed the replay), then plays a full-court 2v2 of bots.
//   node tools/replay-check.js [--secs 12] [--size 2] [--rate 60] [--cam 1] [--director]     --director: the director's camera slows, freezes, steps and speeds the game while it is recorded (M110); --cam 0: the bots' game by the way a game you play runs (src/loop.js playSteps, M124), not the director's; --rate 144: pictures with no step in them
//   M132: [--slow] in the middle, quarter speed, a freeze while a man is in the air, ten single steps; [--cj] the page does its maths as CJ's browser does (Firefox on Windows, tools/winmath.js),
//   the replay must too; [--person] a scripted person plays Blue 1 (a menu pause instead of the freeze); [--browser firefox] records in the real Firefox (npx playwright install firefox; with --cj only Windows' sin, cos and tan are put in: the nearest thing here to CJ's own browser); [--seed 1]; [--save FILE]
'use strict';
const { open, launch, ROOT } = require('./page'), { replay } = require('./buglog-replay'), fs = require('fs');
const CJ = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:162.0) Gecko/20100101 Firefox/162.0';
const arg = (k, d) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : d; }, SECS = +arg('--secs', 12), SIZE = +arg('--size', 2), RATE = +arg('--rate', 60), CAM = +arg('--cam', 1), DIRECT = process.argv.includes('--director'), MID = process.argv.includes('--slow'), AS_CJ = process.argv.includes('--cj'), PERSON = process.argv.includes('--person'), FF = arg('--browser', '') === 'firefox', SEED = +arg('--seed', 1), SAVE = arg('--save', '');
(async () => {
  const W = require('./winmath'), math = !AS_CJ ? null : FF ? { code: 'Object.assign(Math, (' + W.winTrig + ')());' } : W.mathOf(CJ);   // the real Firefox has the rest of its maths itself
  const browser = await launch(FF ? 'firefox' : ''), { page } = await open(browser, ROOT, { freeze: true, noTitle: true, edit: math && math.edit, noDraw: FF });
  if (math) await page.evaluate(math.code + `Object.defineProperty(navigator, 'userAgent', { value: ${JSON.stringify(CJ)}, configurable: true });`);
  const d = await page.evaluate(([secs, size, rate, cam, slow, mid, person, seed]) => {
    let now = performance.now(); Object.defineProperty(performance, 'now', { value: () => now, configurable: true });
    const play = s => { for (let i = 0; i < s * rate; i++) { now += 1000 / rate; frame(now); } };   // the game's own frame loop, at so many frames a second, nothing sent to the screen
    renderer.render = () => {}; P.gameMinutes = 10; P.directorCam = cam;
    for (let i = 0; i < seed * 97; i++) Math.random();
    fiveWatch(); play(1);
    if (size !== 5) { P.rulesMode = 'full'; if (size === 1) P.rulesMode = 'half'; teamSizeSet(size); if (!P.defOn) defSetOn(true, true); if (person) { watchSet(false, true); P.oppBot = true; A1.botDefends = true; } else watchSet(true, true); }
    if (person) {   // a scripted person: the stick wanders, with a press now and then (his own numbers, not the game's draws)
      let s = seed * 7919 + 1; const rnd = () => (s = s * 48271 % 2147483647) / 2147483647; let until = 0, st = null;
      input.sample = () => {
        if (simTime > until) { until = simTime + 0.25 + rnd() * 0.9; const a = rnd() * 2 * Math.PI, m = rnd() < 0.15 ? 0 : 0.5 + rnd() / 2; st = { x: Math.sin(a) * m, y: Math.cos(a) * m, sprint: rnd() < 0.4, protect: rnd() < 0.15, jump: rnd() < 0.2, shoot: rnd() < 0.3, pass: false, lob: false, bounce: false, dribble: rnd() < 0.1, reset: false, rs: { x: 0, y: 0, m: 0 } }; return { ...st }; }
        return st ? { ...st, jump: false, dribble: false } : { x: 0, y: 0, rs: { x: 0, y: 0, m: 0 } };
      };
    }
    play(1); const t = simTime;
    if (slow) for (let i = 0; i < 6; i++) { dirNext(); watch.speed = [0.25, 0.5, 2, 1][i % 4]; play(secs / 6); DIR.frozen = true; play(0.3); DIR.step++; play(0.1); DIR.frozen = false; }
    else if (mid) {   // the middle is what CJ did before his log of 19 Dec 14:52
      const inAir = () => liveOn('home').concat(liveOn('away')).some(p => (p === CTX.att ? !pl.grounded && pl.vy > 0 && ctl.state !== 'free' : 0)), one = () => play(1 / rate), pause = v => { if (person) { if (gameMenu.open !== v) gameMenu.toggle(); } else DIR.frozen = v; }, speed = v => { if (person) { P.timeScale = v; log('TUNE', 'timeScale ' + v); } else watch.speed = v; };
      play(secs / 2); speed(0.25); play(6); speed(1);
      for (let k = 0; k < 4; k++) { for (let i = 0; i < rate * 15 && !inAir(); i++) one(); one(); one(); pause(true); play(0.7); if (!person) for (let i = 0; i < 10; i++) { DIR.step++; one(); one(); } pause(false); play(0.3); }
      play(Math.max(1, secs / 2 - (simTime - t - secs / 2)));
    } else play(secs);
    return JSON.parse(JSON.stringify({ ...bugData(), __from: t }));
  }, [SECS, SIZE, RATE, CAM, DIRECT, MID, PERSON, SEED]);
  await browser.close();
  if (SAVE) fs.writeFileSync(SAVE, JSON.stringify(d));
  const cks = d.checkpoints.filter(c => c.snap), seats = c => c.snap.objs[c.snap.roots.players.r].v.length;
  console.log('recorded ' + d.frames.length + ' frames, checkpoints at ' + cks.map(c => 'frame ' + c.frame + ' (' + c.why + ', ' + seats(c) + ' seats)').join(', '));
  const from = cks.findIndex(c => seats(c) > 4), r = await replay(d, { from, engine: 'chromium' });
  console.log('Replay check, ' + SIZE + 'v' + SIZE + ', from a start with ten seats: ' + r.ticks + ' steps (' + (r.ticks / d.hz).toFixed(1) + ' s), largest difference ' + (r.maxDev * 100).toFixed(3) + ' cm, feet ' + (r.feet.maxPos * 100).toFixed(3) + ' cm, random draws not in the file ' + r.rndMismatch + ', events missing ' + r.events.missing + (r.first ? '; first over 1 cm at step ' + (r.first.tick - cks[from].tick) + ' ' + r.first.col : ''));
  const E = r.exact || { checkpoints: 1, same: 0 };   // M132: at each checkpoint of the file the whole state must be the same to the last digit
  console.log('the whole state at ' + E.checkpoints + ' checkpoints: the same to the last digit at ' + E.same + (E.first ? '; first that is not: step ' + E.first.tick + ', ' + E.first.what.map(x => x[0].slice(-60) + ' ' + x[1] + ' > ' + x[2]).join(', ') : '') + (r.math ? ' (maths as in ' + r.math + ')' : ''));
  const ok = from >= 0 && r.ok && E.same === E.checkpoints && !r.events.missing && r.ticks > SECS * d.hz * 0.5;
  console.log(ok ? 'Replay check passed' : 'REPLAY CHECK FAILED'); if (!ok) process.exitCode = 1;
})().catch(e => { console.error('REPLAY CHECK FAILED: ' + (e && e.message || e)); process.exit(1); });
