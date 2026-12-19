// replay-check.js (M69, part of npm run check): records a short bug log in the real page and plays it again with tools/buglog-replay.js, as node tools/buglog.js FILE
// --replay does with CJ's. Recorded fresh each time: a stored log would stop matching at the next change to the game. The page has had 5v5 on first (its ten seats are then in
// every later log of the session, which is what crashed the replay), then plays a full-court 2v2 of bots.
//   node tools/replay-check.js [--secs 12] [--size 2] [--rate 60] [--cam 1] [--director]     --director: the director's camera slows, freezes, steps and speeds the game while it is recorded (M110); --cam 0: the bots' game by the way a game you play runs (src/loop.js playSteps, M124), not the director's; --rate 144: pictures with no step in them
'use strict';
const { open, launch, ROOT } = require('./page'), { replay } = require('./buglog-replay');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : d; }, SECS = +arg('--secs', 12), SIZE = +arg('--size', 2), RATE = +arg('--rate', 60), CAM = +arg('--cam', 1), SLOW = process.argv.includes('--director');
(async () => {
  const browser = await launch(), { page } = await open(browser, ROOT, { freeze: true, noTitle: true });
  const d = await page.evaluate(([secs, size, rate, cam, slow]) => {
    let now = performance.now(); Object.defineProperty(performance, 'now', { value: () => now, configurable: true });
    const play = s => { for (let i = 0; i < s * rate; i++) { now += 1000 / rate; frame(now); } };   // the game's own frame loop, at so many frames a second, nothing sent to the screen
    renderer.render = () => {}; P.gameMinutes = 10; P.directorCam = cam;
    fiveWatch(); play(1);
    if (size !== 5) { P.rulesMode = 'full'; teamSizeSet(size); if (!P.defOn) defSetOn(true, true); watchSet(true, true); }
    play(1); const t = simTime;
    if (slow) for (let i = 0; i < 6; i++) { dirNext(); watch.speed = [0.25, 0.5, 2, 1][i % 4]; play(secs / 6); DIR.frozen = true; play(0.3); DIR.step++; play(0.1); DIR.frozen = false; } else play(secs);
    return JSON.parse(JSON.stringify({ ...bugData(), __from: t }));
  }, [SECS, SIZE, RATE, CAM, SLOW]);
  await browser.close();
  const cks = d.checkpoints.filter(c => c.snap), seats = c => c.snap.objs[c.snap.roots.players.r].v.length;
  console.log('recorded ' + d.frames.length + ' frames, checkpoints at ' + cks.map(c => 'frame ' + c.frame + ' (' + c.why + ', ' + seats(c) + ' seats)').join(', '));
  const from = cks.findIndex(c => seats(c) > 4), r = await replay(d, { from, engine: 'chromium' });
  console.log('Replay check, ' + SIZE + 'v' + SIZE + ', from a start with ten seats: ' + r.ticks + ' steps (' + (r.ticks / d.hz).toFixed(1) + ' s), largest difference ' + (r.maxDev * 100).toFixed(3) + ' cm, feet ' + (r.feet.maxPos * 100).toFixed(3) + ' cm, random draws not in the file ' + r.rndMismatch + ', events missing ' + r.events.missing + (r.first ? '; first over 1 cm at step ' + (r.first.tick - cks[from].tick) + ' ' + r.first.col : ''));
  const ok = from >= 0 && r.ok && !r.events.missing && r.ticks > SECS * d.hz * 0.5;
  console.log(ok ? 'Replay check passed' : 'REPLAY CHECK FAILED'); if (!ok) process.exitCode = 1;
})().catch(e => { console.error('REPLAY CHECK FAILED: ' + (e && e.message || e)); process.exit(1); });
