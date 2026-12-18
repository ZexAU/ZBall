// brick-count.js (M76): which rim sounds a seeded bot game plays, by the shot the ball came from. Headless: the game's frame cues (fxFrame, src/fx.js) run every
// 2 steps as at 60 frames a second, with the sounds counted instead of played.
//   node tools/brick-count.js [--seeds 1-3] [--size 2] [--set brickByShot=0]
'use strict';
const { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const [S0, S1 = S0] = arg('--seeds', '1-3').split('-').map(Number), SIZE = +arg('--size', 2), RUN = TS.fromArgs(args);
const GAME = `(() => { ${TS.applyJs(RUN.settings)}
  P.rulesMode = 'full'; teamSizeSet(${SIZE}); if (!P.defOn) defSetOn(true, true); watchSet(true, true); __reseed();
  const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, K = {}, other = {}; let cur = null, hits = 0, dunkCue = 0;
  const kindOf = () => ctl.pending && ctl.pending.finish ? ctl.pending.finish + ', ball still in the hand' : !cur ? 'no shot' : cur.t.kind === 'free' ? 'loose ball at the rim' : cur.fin ? cur.fin : cur.t.dist >= 6 ? 'long (6 m or more)' : cur.t.dist >= 3 ? 'mid-range (3 to 6 m)' : 'short jump shot (under 3 m)';
  const row = () => { const k = kindOf(); return K[k] = K[k] || { shots: 0, touched: 0, touches: 0, clanks: 0, level: 0, most: 0 }; };
  const was = fxPlay; fxPlay = function (name, lv) { if (name !== 'rim') { other[name] = (other[name] || 0) + 1; return; }
    const lr = ctl.lastRelease; if (lv === 1 && lr && lr.finish === 'dunk' && lr !== fxS.lr) { dunkCue++; return; }   // the dunk's own cue
    const r = row(); r.clanks++; r.level += lv; if (cur) { cur.n = (cur.n || 0) + 1; r.most = Math.max(r.most, cur.n); } };
  const st0 = startShotTrack; startShotTrack = function (...a) { st0(...a); const lr = ctl.lastRelease; cur = { t: track, hit: 0, fin: lr && lr.finish && lr.t === simTime ? lr.finish : null }; row().shots++; };   // a dunk can start and count in the same step, so it is caught at its start
  let rim = lastRimHit;
  while (rules.phase !== 'over' && simTime < 2400) {
    for (let i = 0; i < 2; i++) { window.__demo.play(1, pad);
      if (ctl.state !== 'free' && !track) cur = null;
      if (lastRimHit !== rim) { rim = lastRimHit; const r = row(); r.touches++; if (cur && !cur.hit++) r.touched++; } }
    fxFrame(2 / P.hz, activeCam);
  }
  fxPlay = was; startShotTrack = st0; return JSON.stringify({ K, other, dunkCue, err: !!fxFrame.err, end: simTime + ' ' + score.makes + '/' + score.att });
})()`;
(async () => {
  const T = {}, O = {}; let dc = 0;
  for (let s = S0; s <= S1; s++) {
    const c = await createContext({ seed: s, settings: { mateOn: SIZE > 1, defOn: true, rulesMode: 'full', gameMinutes: 10 } }), g = JSON.parse(c.run(GAME));
    console.log('seed ' + s + ': ended ' + g.end + (g.err ? ', THE CUE CODE THREW' : '')); dc += g.dunkCue; if (g.err) process.exitCode = 1;
    for (const k in g.other) O[k] = (O[k] || 0) + g.other[k];
    for (const k in g.K) { const a = T[k] = T[k] || { shots: 0, touched: 0, touches: 0, clanks: 0, level: 0, most: 0 }; for (const q in a) a[q] = q === 'most' ? Math.max(a[q], g.K[k][q]) : a[q] + g.K[k][q]; }
  }
  console.log('| The ball came from | Shots | that touched the rim | Rim touches | Clanks | Average level | Most from one shot |\n|---|---|---|---|---|---|---|');
  for (const k in T) { const r = T[k]; console.log(`| ${k} | ${r.shots} | ${r.touched} | ${r.touches} | ${r.clanks} | ${r.clanks ? (r.level / r.clanks).toFixed(2) : '-'} | ${r.most} |`); }
  console.log("the dunk's own cue: " + dc + '; other cues: ' + Object.entries(O).sort().map(([k, n]) => k + ' ' + n).join(', '));
})();
