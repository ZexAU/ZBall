// brick-count.js (M76, M112): which rim sounds seeded bot games play, by the shot the ball came from, whether it went in, and whether its first touch was inside or outside the
// ring. Headless: the game's frame cues (fxFrame, src/fx.js) run every 2 steps as at 60 frames a second, with the sounds counted instead of played.
//   node tools/brick-count.js [--seeds 1-3] [--size 2] [--set brickMissOnly=0]
'use strict';
const { createContext } = require('../sim/context'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const [S0, S1 = S0] = arg('--seeds', '1-3').split('-').map(Number), SIZE = +arg('--size', 2), RUN = TS.fromArgs(args);
const GAME = `(() => { ${TS.applyJs(RUN.settings)}
  ${SIZE === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${SIZE}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`} __reseed();
  const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, shots = [], other = {}, loose0 = { touches: 0, clanks: 0 }, hand = { touches: 0, clanks: 0 }; let cur = null, dunkCue = 0;
  const inHand = () => ctl.pending && ctl.pending.finish;
  const was = fxPlay; fxPlay = function (name, lv) { if (name !== 'rim') { other[name] = (other[name] || 0) + 1; return; }
    const lr = ctl.lastRelease; if (lv === 1 && lr && lr.finish === 'dunk' && lr !== fxS.lr) { dunkCue++; return; }   // the dunk's own cue
    if (inHand()) hand.clanks++; else if (cur) { cur.clanks++; cur.level += lv; } else loose0.clanks++; };
  const st0 = startShotTrack; startShotTrack = function (...a) { st0(...a); const lr = ctl.lastRelease, fin = lr && lr.finish && lr.t === simTime ? lr.finish : null, t = track;
    cur = { t, made: null, planned: t.planned, touches: 0, outs: 0, first: null, clanks: 0, level: 0, kind: t.kind === 'free' ? 'loose ball at the rim' : fin || null }; shots.push(cur); };   // a dunk can start and count in the same step, so it is caught at its start
  const end0 = endShot; endShot = function (made, why) { if (cur && cur.t === track) { cur.made = !!made; cur.why = why || ''; } end0(made, why); };
  let rim = lastRimHit;
  while (rules.phase !== 'over' && simTime < 2400) {
    for (let i = 0; i < 2; i++) { window.__demo.play(1, pad); if (cur && ctl.state !== 'free' && !track) cur = null;
      if (lastRimHit !== rim) { rim = lastRimHit; if (inHand()) hand.touches++; else if (cur) { const o = cur.t.rimQ >= cur.t.h.R; cur.touches++; if (o) cur.outs++; if (cur.touches === 1) cur.first = o ? 'outside' : 'inside'; } else loose0.touches++; } }
    fxFrame(2 / P.hz, activeCam);
  }
  fxPlay = was; startShotTrack = st0; endShot = end0;
  return JSON.stringify({ shots: shots.map(c => ({ kind: c.kind || (c.t.dist >= 6 ? 'long (6 m or more)' : c.t.dist >= 3 ? 'mid-range (3 to 6 m)' : 'jump shot under 3 m'), ft: !!(c.t.rules && c.t.rules.ft), made: c.made, why: c.why, planned: c.planned, touches: c.touches, outs: c.outs, first: c.first, clanks: c.clanks, level: c.level })), other, dunkCue, hand, loose0, err: !!fxFrame.err, end: simTime.toFixed(2) + ' ' + score.makes + '/' + score.att });
})()`;
(async () => {
  const A = [], O = {}, H = { hand: { touches: 0, clanks: 0 }, loose0: { touches: 0, clanks: 0 } }; let dc = 0;
  for (let s = S0; s <= S1; s++) {
    const c = await createContext({ seed: s, settings: { fiveOn: SIZE === 5 ? 1 : 0, mateOn: SIZE > 1, defOn: true, rulesMode: 'full', gameMinutes: 10 } }), g = JSON.parse(c.run(GAME));
    console.log('seed ' + s + ': ended ' + g.end + (g.err ? ', THE CUE CODE THREW' : '')); dc += g.dunkCue; if (g.err) process.exitCode = 1;
    for (const k in g.other) O[k] = (O[k] || 0) + g.other[k]; A.push(...g.shots); for (const k in H) for (const q in H[k]) H[k][q] += g[k][q];
  }
  const T = {}; for (const c of A) { const k = [c.kind, c.made ? 'in' : c.made === null ? '?' : 'out', c.first || 'none'].join(' | '), r = T[k] = T[k] || { n: 0, touches: 0, clanks: 0, level: 0, most: 0 }; r.n++; r.touches += c.touches; r.clanks += c.clanks; r.level += c.level; r.most = Math.max(r.most, c.clanks); }
  console.log('| The ball came from | Went in | First touch | Shots | Rim touches | Clanks | Average level | Most from one shot |\n|---|---|---|---|---|---|---|---|');
  for (const k of Object.keys(T).sort()) { const r = T[k]; if (r.touches) console.log(`| ${k} | ${r.n} | ${r.touches} | ${r.clanks} | ${r.clanks ? (r.level / r.clanks).toFixed(2) : '-'} | ${r.most} |`); }
  console.log(`a finish with the ball still in the hand: ${H.hand.touches} touches, ${H.hand.clanks} clanks; no shot behind the ball: ${H.loose0.touches} touches, ${H.loose0.clanks} clanks`);
  const J = A.filter(c => !['dunk', 'layup', 'loose ball at the rim'].includes(c.kind)), k = J.filter(c => c.planned !== undefined && c.why !== 'blocked'), bad = k.filter(c => c.planned !== c.made);
  console.log(`clanks on a shot that went in: ${A.filter(c => c.made).reduce((a, c) => a + c.clanks, 0)}; most from one shot ${Math.max(0, ...A.map(c => c.clanks))}; misses from 3 m or further with an outside touch ${J.filter(c => !c.made && c.outs && c.kind !== 'jump shot under 3 m').length}, of them clanked ${J.filter(c => !c.made && c.outs && c.clanks && c.kind !== 'jump shot under 3 m').length}`);
  console.log(`jump shots ${J.length}: with a roll ${J.filter(c => c.planned !== undefined).length}; the roll wrong (blocks left out) ${bad.length}: rolled in but missed ${bad.filter(c => c.planned).length} (${bad.filter(c => c.planned && c.outs).length} of them off the outside of the rim), rolled a miss but went in ${bad.filter(c => !c.planned).length}`);
  console.log("the dunk's own cue: " + dc + '; other cues: ' + Object.entries(O).sort().map(([k, n]) => k + ' ' + n).join(', '));
})();
