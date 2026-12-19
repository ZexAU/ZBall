// brick-count.js (M76): which rim sounds a seeded bot game plays, by the shot the ball came from, whether it went in (M112) and where it first touched the rim
// (outside: the ball's centre at or beyond the ring's radius; on top: inside the radius and 5 cm or more above the ring, M121; inside: the inside face. Read here from the ball at the step it touched,
// not from the game's cue). Headless: the game's frame cues (fxFrame, src/fx.js) run every
// 2 steps as at 60 frames a second, with the sounds counted instead of played.
//   node tools/brick-count.js [--seeds 1-3] [--size 2] [--set brickByShot=0] [--set brickMissOnly=0]
'use strict';
const { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const [S0, S1 = S0] = arg('--seeds', '1-3').split('-').map(Number), SIZE = +arg('--size', 2), RUN = TS.fromArgs(args);
const GAME = `(() => { ${TS.applyJs(RUN.settings)}
  P.rulesMode = 'full'; teamSizeSet(${SIZE}); if (!P.defOn) defSetOn(true, true); watchSet(true, true); __reseed();
  const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, S = [], other = {}; let cur = null, wrong = { in: 0, out: 0, inTouched: 0, outTouched: 0, none: 0, noneIn: 0 }, hits = 0, dunkCue = 0;
  const kindOf = () => ctl.pending && ctl.pending.finish ? ctl.pending.finish + ', ball still in the hand' : !cur ? 'no shot' : cur.t.kind === 'free' ? 'loose ball at the rim' : cur.fin ? cur.fin : cur.t.dist >= 6 ? 'long (6 m or more)' : cur.t.dist >= 3 ? 'mid-range (3 to 6 m)' : 'short jump shot (under 3 m)';
  const none = {};   // touches with no shot behind them, by what the ball was doing
  const row = () => { if (cur && !(ctl.pending && ctl.pending.finish)) return cur; const k = kindOf(); return none[k] = none[k] || (S.push(none[k] = { k, shots: 0, touches: 0, clanks: 0, level: 0 }), none[k]); };
  const was = fxPlay; fxPlay = function (name, lv) { if (name !== 'rim') { other[name] = (other[name] || 0) + 1; return; }
    const lr = ctl.lastRelease; if (lv === 1 && lr && lr.finish === 'dunk' && lr !== fxS.lr) { dunkCue++; return; }   // the dunk's own cue
    const r = row(); r.clanks++; r.level += lv; };
  const st0 = startShotTrack; startShotTrack = function (...a) { st0(...a); const lr = ctl.lastRelease; cur = { t: track, fin: lr && lr.finish && lr.t === simTime ? lr.finish : null, shots: 1, touches: 0, clanks: 0, level: 0 }; cur.k = kindOf(); S.push(cur); };   // a dunk can start and count in the same step, so it is caught at its start
  const end0 = endShot; endShot = function (made, why) { const c = cur && track === cur.t ? cur : null; if (c) { c.made = made; c.why = why; } return end0(made, why); };
  let rim = lastRimHit;
  while (rules.phase !== 'over' && simTime < 2400) {
    for (let i = 0; i < 2; i++) { window.__demo.play(1, pad);
      if (ctl.state !== 'free' && !track) cur = null;
      if (lastRimHit !== rim) { rim = lastRimHit; const r = row(), b = ballBody.translation(), h = hoopFor(b.x); if (!r.touches++) r.first = Math.hypot(b.x - h.x, b.z - h.z) >= h.R ? 'outside' : b.y - h.y >= 0.05 ? 'on top' : 'inside'; } }
    fxFrame(2 / P.hz, activeCam);
  }
  fxPlay = was; startShotTrack = st0; endShot = end0;
  for (const s of S) if (s.t && s.t.kind !== 'free' && !s.fin) { const p = s.t.planned, m = !!s.made, hit = s.touches > 0; if (p === undefined) { wrong.none++; if (m) wrong.noneIn++; } else if (p !== m && !['blocked', 'stuffed', 'ball caught'].includes(s.why)) { const w = m ? 'in' : 'out'; wrong[w]++; if (hit) wrong[w + 'Touched']++; } }
  return JSON.stringify({ wrong, S: S.map(s => ({ k: s.k, shots: s.shots, made: s.t ? (s.made ? 'yes' : 'no') : '-', first: s.first || '-', touches: s.touches, clanks: s.clanks, level: s.level })), other, dunkCue, err: !!fxFrame.err, end: simTime + ' ' + score.makes + '/' + score.att });
})()`;
(async () => {
  const T = {}, O = {}, W = {}, far = { n: 0, once: 0, none: 0 }; let dc = 0;
  for (let s = S0; s <= S1; s++) {
    const c = await createContext({ seed: s, settings: { mateOn: SIZE > 1, defOn: true, rulesMode: 'full', gameMinutes: 10 } }), g = JSON.parse(c.run(GAME));
    console.log('seed ' + s + ': ended ' + g.end + (g.err ? ', THE CUE CODE THREW' : '')); dc += g.dunkCue; if (g.err) process.exitCode = 1;
    for (const k in g.other) O[k] = (O[k] || 0) + g.other[k];
    for (const k in g.wrong) W[k] = (W[k] || 0) + g.wrong[k];
    for (const q of g.S) if (/^(long|mid)/.test(q.k) && q.made === 'no' && q.touches) { far.n++; if (q.clanks === 1) far.once++; if (!q.clanks) far.none++; }
    for (const q of g.S) { const key = [q.k, q.made, q.first].join(' | '), a = T[key] = T[key] || { shots: 0, touches: 0, clanks: 0, level: 0, most: 0 };
      a.shots += q.shots; a.touches += q.touches; a.clanks += q.clanks; a.level += q.level; if (q.shots) a.most = Math.max(a.most, q.clanks); }
  }
  console.log('| The ball came from | Went in | First touch | Shots | Rim touches | Clanks | Average level | Most from one shot |\n|---|---|---|---|---|---|---|---|');
  for (const k of Object.keys(T).sort()) { const r = T[k]; console.log(`| ${k} | ${r.shots} | ${r.touches} | ${r.clanks} | ${r.clanks ? (r.level / r.clanks).toFixed(2) : '-'} | ${r.most} |`); }
  const sum = f => Object.keys(T).filter(f).reduce((n, k) => n + T[k].clanks, 0);
  console.log('clanks on a shot that went in: ' + sum(k => k.includes('| yes |')) + '; on a miss: ' + sum(k => k.includes('| no |')));
  console.log('misses from 3 m or more that touched the rim: ' + far.n + ', clanked once: ' + far.once + ', silent: ' + far.none + ', more than once: ' + (far.n - far.once - far.none));
  console.log('jump shots whose roll was not what happened: rolled a miss but went in ' + W.in + ' (' + W.inTouched + ' touched the rim), rolled a make but missed ' + W.out + ' (' + W.outTouched + ' touched the rim); with no roll ' + W.none + ' (' + W.noneIn + ' went in)');
  console.log("the dunk's own cue: " + dc + '; other cues: ' + Object.entries(O).sort().map(([k, n]) => k + ' ' + n).join(', '));
})();
