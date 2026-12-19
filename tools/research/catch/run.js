// run.js (brief H1): plays games of the copy of the game in --game (a checkout of main after npm ci) with inject.js in it, and writes one JSON line a game.
//   node run.js --game DIR --mode A|B|C|D --size 5|2 --seeds 1-30 --out FILE [--iq 50] [--runon 0|1|2] [--hands 0.2] [--same] [--switch T --film T0,T1 --until T]
// Everybody on one average build and IQ 100 (the night's own set-up: --builds average of tools/stall-find.js, read from that file), explore 0.
// --switch T: plays as A until T, then in --mode (the same catch in A, B and C). --same: no inject.js at all, prints the log's hash (A must give the same).
'use strict';
const path = require('path'), fs = require('fs'), crypto = require('crypto'), a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i < 0 ? d : a[i + 1]; };
const GAME = path.resolve(arg('--game', '.')), { createContext } = require(path.join(GAME, 'sim/context'));
const MODE = 'ABCD'.indexOf(arg('--mode', 'A')), SIZE = +arg('--size', 5), [S0, S1] = arg('--seeds', '1-1').split('-').map(Number), IQ = +arg('--iq', 100), OUT = arg('--out', null);
const SW = +arg('--switch', 0), FILM = arg('--film', null), UNTIL = +arg('--until', 0), SAME = a.includes('--same'), HASH = SAME || a.includes('--hash'), STEP = +arg('--step', 1);
const sf = fs.readFileSync(path.join(GAME, 'tools/stall-find.js'), 'utf8'), lit = n => { const m = sf.match(new RegExp('const ' + n + ' = (`[\\s\\S]*?`);')); return eval(m[1]); };
const inj = fs.readFileSync(path.join(__dirname, 'inject.js'), 'utf8');
(async () => {
  for (let seed = S0; seed <= S1; seed += STEP) {
    const t0 = Date.now(), g = await createContext({ seed, logMax: 400000, log: HASH || a.includes('--log') });
    const code = `(() => { ${lit('AVG_JS')}
      ${SIZE === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${SIZE}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
      ${lit('AVG_AFTER_JS').replace('b.iqSpec = 100', 'b.iqSpec = ' + IQ)}
      ${SAME ? '' : inj}
      ${SAME ? '' : `CATCH.mode = ${SW ? 0 : MODE}; CATCH.hands = ${+arg('--hands', 0.2)}; CATCH.runOn = ${+arg('--runon', 1)}; CATCH.filmHz = ${+arg('--filmhz', 0)}; CATCH.film = ${FILM ? '[' + FILM + ']' : 'null'};`}
      __reseed(); P.explore = 0; P.oppIQ = ${IQ};
      const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } };
      while (rules.phase !== 'over' && simTime < ${UNTIL || 2400}) { D.play(1, pad); ${SAME ? '' : `CATCH.step(); ${SW ? `if (CATCH.mode !== ${MODE} && simTime >= ${SW}) CATCH.mode = ${MODE};` : ''}`} }
      return JSON.stringify({ over: rules.phase === 'over', sim: simTime, box: rules.box, poss: STATS.poss, shots: STATS.shots.map(s => ({ t: s.t, team: s.team, player: s.player, kind: s.kind, d: s.d, three: s.three, contest: s.contest, p: s.p, made: s.made, how: s.how, blocked: s.blocked, ft: s.ft, fga: s.fga })),
        spells: ${SAME ? '[]' : 'CATCH.out()'}, frames: ${SAME ? '[]' : 'CATCH.frames'} }); })()`;
    const r = JSON.parse(g.run(code)), log = g.run('window.__log.text()');
    const row = { seed, mode: arg('--mode', 'A'), size: SIZE, iq: IQ, runOn: +arg('--runon', 1), wall: (Date.now() - t0) / 1000, ...r };
    if (arg('--log', null)) fs.writeFileSync(arg('--log') + '-' + seed + '.txt', log);
    if (HASH) console.log(seed, SAME ? 'without inject' : 'with inject', crypto.createHash('md5').update(log).digest('hex'), log.length);
    if (OUT) fs.appendFileSync(OUT, JSON.stringify(row) + '\n');
    console.log(`${row.mode} ${SIZE}v${SIZE} seed ${seed}: ${r.over ? 'over' : 'stopped'} at ${r.sim.toFixed(0)} s, ${r.box.home.pts}-${r.box.away.pts}, ${r.spells.length} spells, ${row.wall.toFixed(0)} s`);
  }
})().catch(e => { console.error(e); process.exit(1); });
