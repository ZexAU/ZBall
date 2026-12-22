// staged.js <game dir> <size 1|2> <seed> <placeSee> <gap m> <checks> <out.json>
// A person (a pad with nothing pressed for 2 s after a check; then he walks off in a random direction till the next one) guards the man who gets the check ball, `gap` m in front of him. Check after check: play runs 4 s, the ball is
// blown dead (rulesDead, as after a whistle) and the same team gets the next check. What is recorded is games.js's own record.
'use strict';
const path = require('path'), fs = require('fs'); const [dir, size, seed, sw, gap, N, out] = process.argv.slice(2);
const { createContext } = require(path.resolve(dir, 'sim/context')), INJECT = fs.readFileSync(path.join(__dirname, 'games.js'), 'utf8').match(/const INJECT = `([\s\S]*?)`;\n\(async/)[1];
const ME = process.env.PERSON === 'blue' ? 'H1' : 'A1', BOT = ME === 'H1' ? 'away' : 'home';   // PERSON=blue: the person is Blue 1, as CJ is, and Red's bot gets the checks
(async () => { const g = await createContext({ seed: +seed, log: false, settings: { mateOn: +size > 1, defOn: true, rulesMode: 'half', gameMinutes: 60, oppIQ: 100, explore: 0, placeSee: +sw } });
  g.run(`STATS.persist = false; STATS.keepAll = true; P.rulesMode = 'half'; teamSizeSet(${size}); watchSet(true, true); ${ME}.ctrl = 'pad'; ${INJECT};
    { const f = rulesPlaceYou; rulesPlaceYou = function (at, H, k, keep) { f(at, H, k, keep); const p = playerBody.translation(), d = Math.hypot(H.x - p.x, H.z - p.z), x = p.x + (H.x - p.x) / d * ${gap}, z = p.z + (H.z - p.z) / d * ${gap};
      if (CTX.dfn === ${ME}) { const y = defBody.translation().y; defBody.setTranslation({ x, y, z }, true); defBody.setNextKinematicTranslation({ x, y, z }); def.px = x; def.pz = z; } }; }
    __reseed(); rulesStart();`);
  g.run(`(() => { const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }; let blown = null, w = null, rs = 7 + ${seed} * 101; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
    while (__R.checks.length <= ${N}) { const c0 = __R.act, go = simTime - c0.t > 2; if (!go) w = null; else if (!w) { const a = rnd() * 6.283; w = { x: Math.cos(a), y: Math.sin(a) }; } pad.x = w ? w.x : 0; pad.y = w ? w.y : 0; __demo.play(1, pad); __R.step(); const c = __R.act; if (blown !== c && simTime - c.t > 4 && !(track && track.kind === 'shot' && !track.done)) { blown = c; rulesDead('${BOT}', 'the test', 'check'); } if (simTime > ${N} * 20) break; } })()`);
  fs.writeFileSync(out, g.run('JSON.stringify({ checks: __R.checks.map(c => ({ ...c, hist: undefined })) })')); console.log(size, seed, sw, gap, 'done'); })();
