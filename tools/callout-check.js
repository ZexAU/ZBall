// callout-check.js (M141): does the call-out over a shooter (the percentage, MAKE, MISS ...) end with its own shot? The real page, its own frame
// loop at 60 frames a second with a made-up clock, Watch 5v5; after every frame the call-out is read off the page as a person sees it.
//   shots     followed from the release (startShotTrack) to their end (endShot), or dropped with no result (a restart takes the ball)
//   standing  call-outs on the screen 3 s or more after their own shot ended, and the longest
//   wrong     a word on the page that is not how the game says that shot ended
//   next man  an older shot's call-out still up with no result when the next shot leaves the hand
// Then staged cases: a shot in the air when a restart puts the ball down, when the ball is placed (admin) and when a new game starts.
//   node tools/callout-check.js [--seeds 0,1,2,3] [--secs 240] [--no-aim]      --no-aim: the make map has no aim point for any jump shot (as
// under the rim), so every one takes the branch that used to leave its call-out up; another game than without it. exit 1 if anything stands, is wrong or is left
'use strict';
const { open, launch, ROOT } = require('./page');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : d; }, SECS = +arg('--secs', 240), SEEDS = arg('--seeds', '0,1,2,3').split(',').map(Number), NOAIM = process.argv.includes('--no-aim');
const HEAD = seed => `
  { let s = ${seed} >>> 0; Math.random = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  let now = 1e5; Object.defineProperty(performance, 'now', { value: () => now, configurable: true }); renderer.render = () => {};
  P.gameMinutes = 10; gameMenu.stopBackdrop(); gameMenu.close(); fiveWatch();
  const el = document.getElementById('shotcall'), up = () => el.style.display === 'block', word = () => el.querySelector('.r').textContent, text = () => ['.p', '.r', '.t', '.w'].map(q => el.querySelector(q).textContent).join(' ').replace(/ +/g, ' ').trim();
  const tick = () => { now += 1000 / 60; frame(now); };`;
const GAME = seed => `(() => {${HEAD(seed)}
  ${NOAIM ? 'const ma = modelShotAim, pa = planAim; modelShotAim = f => { planAim = () => null; const r = ma(f); planAim = pa; return r; };' : ''}
  const shots = [], byCall = new Map(); let cur = null;
  const st = startShotTrack, en = endShot;
  startShotTrack = (from, aim, kind) => {
    const old = cur, before = shotCall && byCall.get(shotCall);
    if (kind === 'shot') { const s = { n: shots.length, t: simTime, d: 0, planned: !!(aim && aim.planned !== undefined), end: null, word: null, words: {}, last: null, text: '', next: null };
      const prev = shots[shots.length - 1]; if (prev && prev.call !== shotCall && prev.upNow && !prev.seen) prev.next = simTime;
      s.call = shotCall && !byCall.has(shotCall) ? shotCall : null; if (s.call) byCall.set(s.call, s); shots.push(s); cur = s; }
    else cur = null;
    st(from, aim, kind); if (cur && track) cur.d = track.dist;
  };
  endShot = (made, why) => { const s = track && track.kind === 'shot' ? cur : null; if (s) { s.end = simTime; s.word = made ? 'MAKE' : why === 'blocked' ? 'BLOCKED' : why === 'stuffed' ? 'STUFFED' : 'MISS'; s.why = why || ''; cur = null; } return en(made, why); };
  const t0 = simTime; let orphan = 0;
  while (simTime - t0 < ${SECS}) {
    tick(); if (cur && !track) { cur.end = simTime; cur.word = 'dropped'; cur = null; }
    for (const s of shots.slice(-2)) s.upNow = false;
    if (up()) { const s = shotCall && byCall.get(shotCall); if (!s) { orphan++; continue; } s.upNow = true; s.last = simTime; s.text = text(); const w = word(); if (w) { s.seen = w; s.words[w] = 1; } }
  }
  const b = ballBody.translation();
  return JSON.stringify({ shots: shots.map(({ call, upNow, ...s }) => ({ ...s, called: !!call })), orphan, end: [b.x, b.y, b.z, simTime, score.makes, score.att] });
})()`;
// a shot of the game itself, caught in the air; then the thing that takes it away. Read 3 s of drawn frames later, unless another shot has gone up.
const STAGED = (what, act) => `(() => {${HEAD(1)}
  for (let i = 0; i < 60 * 200 && !(track && track.kind === 'shot' && shotCall && simTime - track.t0 > 0.3); i++) tick();
  const mine = shotCall, was = (tick(), up() && text()); ${act}
  let secs = 0; for (let i = 0; i < 180 && shotCall === mine; i++) { tick(); if (up()) secs += 1 / 60; }
  return JSON.stringify({ what: ${JSON.stringify(what)}, was, gone: !up() || shotCall !== mine, secs });
})()`;
(async () => {
  let bad = 0;
  const run = async js => { const b = await launch(), { page, errors } = await open(b, ROOT, { freeze: true, noTitle: true }); try { const r = JSON.parse(await page.evaluate(js)); r.errors = errors.filter(e => !/ERR_FAILED/.test(e)); return r; } finally { await b.close(); } };
  const one = async seed => {
    const r = await run(GAME(seed)), S = r.shots, done = S.filter(s => s.end != null), hang = done.filter(s => s.last != null && s.last - s.end >= 3), wrong = done.filter(s => Object.keys(s.words).some(w => w !== s.word)), mute = done.filter(s => s.called && s.word !== 'dropped' && !s.seen), next = S.filter(s => s.next != null);
    bad += hang.length + wrong.length + next.length + r.errors.length;
    console.log(`seed ${seed}: ${S.length} shots (${S.filter(s => s.called).length} with a call-out; ${S.filter(s => !s.planned && s.called && !/Dunk/.test(s.text)).length} jump shots or lay-ups with no measured aim point); ended ${['MAKE', 'MISS', 'BLOCKED', 'STUFFED', 'dropped'].map(w => w + ' ' + done.filter(s => s.word === w).length).join(', ')}`);
    console.log(`  standing 3 s after: ${hang.length}${hang.length ? ', longest ' + Math.max(...hang.map(s => s.last - s.end)).toFixed(1) + ' s' : ''}; wrong word ${wrong.length}; no word at all ${mute.length}; up without a result when the next man shot ${next.length}; longest any stood ${Math.max(0, ...done.filter(s => s.last != null).map(s => s.last - s.end)).toFixed(2)} s; frames with a call-out of no shot ${r.orphan}`);
    for (const s of new Set([...hang, ...wrong, ...mute, ...next])) console.log(`    at ${s.t.toFixed(1)} s from ${s.d.toFixed(1)} m: "${s.text}", ended ${s.word} (${s.why || '-'}), stood ${s.last == null ? '-' : (s.last - s.end).toFixed(1) + ' s after'}${s.planned ? '' : ', no measured aim point'}${s.next != null ? ', there when the next man shot' : ''}`);
    console.log('  game at the end: ' + r.end.join(' ') + (r.errors.length ? '  ERRORS ' + r.errors.join('; ') : ''));
  };
  for (let i = 0; i < SEEDS.length; i += 2) await Promise.all(SEEDS.slice(i, i + 2).map(one));
  for (const [w, a] of [['a restart puts the ball in a man\'s hands', "rulesPlaceYou({ x: 3, z: 0 }, HOOPS[0], 'Test', true);"], ['a live throw-in', "rulesLiveInbound(rules.poss, 'test', { x: 3, z: 0 });"], ['the ball is placed', 'placeBall(1, 1);'], ['a new game', 'rulesStart();']]) {
    const r = await run(STAGED(w, a)); if (!r.gone) bad++; console.log(`staged, ${w}: "${r.was}" was up; afterwards ${r.gone ? 'gone' : 'STILL UP'}, on the screen ${r.secs.toFixed(2)} s more`);
  }
  process.exit(bad ? 1 : 0);
})();
