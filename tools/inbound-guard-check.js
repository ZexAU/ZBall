// inbound-guard-check.js (M96): a person on the pad guards a throw-in and runs straight at the thrower with the sprint held, 2v2 full court, headless.
// node tools/inbound-guard-check.js [--set inboundGuard=0]: how near he gets, whether he is ever over the line or touching, how soon he moves away
// when the stick turns, and every violation, foul or turnover called in that time. Exit 1 when he passes the limit (with the switch on).
'use strict';
const { createContext } = require('../sim/context');
const TS = require('./test-settings'), SET = TS.fromArgs(process.argv.slice(2)).settings;
(async () => {
  let bad = 0;
  for (const [name, at] of [['sideline', { x: 4, z: 7.9 }], ['end line', { x: 14.4, z: 4 }]]) for (const from of [{ x: -3, z: -3 }, { x: 1.5, z: -1 }]) {
    const g = await createContext({ seed: 7, logMax: 1e5, settings: { mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } });
    const r = JSON.parse(g.run(`(() => { ${TS.applyJs(SET)} P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); __reseed();
      const D = window.__demo, N = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, r2 = v => +v.toFixed(2);
      D.play(60, N); rulesLiveInbound('away', 'the check', ${JSON.stringify(at)});
      for (let i = 0; i < 1200 && !(rules.inbound && rules.inbound.stage === 'hold'); i++) D.play(1, N);
      if (!rules.inbound) return JSON.stringify({ error: 'no throw-in' });
      CTX.att.bot.throwIn = () => BOT_NEUTRAL;                            // the thrower waits: the test is the man in front of him
      const me = H1, a = playerBody.translation(), pos = () => me === CTX.dfn ? defBody.translation() : me.h, inx = -Math.sign(a.x), side = Math.abs(a.z) > COURT_Z;
      const sx = side ? a.x + (${from.x}) : a.x + inx * 4, sz = side ? a.z - Math.sign(a.z) * 4 : a.z + (${from.z});
      if (me === CTX.dfn) { const t = defBody.translation(); defBody.setTranslation({ x: sx, y: t.y, z: sz }, true); defBody.setNextKinematicTranslation({ x: sx, y: t.y, z: sz }); def.vx = def.vz = 0; } else { me.h.x = sx; me.h.z = sz; me.h.vx = me.h.vz = 0; }
      const L0 = window.__log.lines().length; let min = 9, touch = 0, over = 0, top = 0, stop = null; const poss = rules.poss, ax = a.x, az = a.z;
      for (let i = 0; i < 240 && rules.inbound; i++) { const t = pos(), p = playerBody.translation(), s = botStick(p.x - t.x, p.z - t.z); D.play(1, { ...N, x: s.x, y: s.y, sprint: true });
        const q = pos(), e = playerBody.translation(), d = Math.hypot(q.x - e.x, q.z - e.z); min = Math.min(min, d); if (d < 2 * PR + 0.045) touch++; if (Math.abs(q.x) > COURT_X - PR + 0.005 || Math.abs(q.z) > COURT_Z - PR + 0.005) over++; }
      const q0 = { ...pos() }, e = playerBody.translation(), thrower = Math.hypot(e.x - ax, e.z - az), held = !!rules.inbound && rules.poss === poss;
      const away = botStick(q0.x - e.x, q0.z - e.z); D.play(30, { ...N, x: away.x, y: away.y, sprint: true }); const q1 = pos();
      const calls = window.__log.lines().slice(L0).filter(l => /violation|FOUL|Ball to/.test(l)).map(l => l.trim().slice(0, 120));
      return JSON.stringify({ min: r2(min), touch, over, throwerMoved: r2(thrower), stillHeld: held, awayIn250ms: r2(Math.hypot(q1.x - q0.x, q1.z - q0.z)), calls }); })()`));
    const ok = !r.error && r.min >= 0.99 && !r.touch && !r.over && r.stillHeld && !r.calls.length; if (!ok) bad++;
    console.log(name + ' from ' + from.x + ',' + from.z + ': ' + JSON.stringify(r) + (ok ? '  ok' : '  OVER THE LIMIT'));
  }
  process.exit(bad ? 1 : 0);
})();
