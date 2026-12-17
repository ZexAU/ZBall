// M36 check: full-court Watch bots (2v2, or 5v5 with fiveOn), headless, seeded. Every step: who holds the ball (ctl 'held', or the
// teammate holding, 'mate'); the longest unbroken hold by one holder, and every 5-second call from the session log.
// node hold-check.js SIZE(2|5) SEED HOLDCOUNT(close|held) [MINUTES=10] [CAP_S=2400]   (run from the repo root)
const path = require('path');
const { createContext } = require(path.resolve('sim/context'));
(async () => {
  const [size, seed, hc, minutes = 10, cap = 2400] = process.argv.slice(2);
  const g = await createContext({ seed: +seed, logMax: 1e7, settings: { holdCount: hc, gameMinutes: +minutes, fiveOn: size === '5' ? 1 : 0 } });
  g.run(size === '5' ? 'fiveWatch(); __reseed();' : "P.rulesMode = 'full'; teamSizeSet(2); watchSet(true, true); __reseed();");
  const out = JSON.parse(g.run(`(() => {
    const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, D = window.__demo, dt = 1 / P.hz;
    let who = null, t = 0, max = 0, maxAt = 0, maxWho = '', n = 0;
    while (rules.phase !== 'over' && simTime < ${+cap}) {
      D.play(1, pad); n++;
      const held = rules.phase === 'live' && (ctl.state === 'held' || ctl.state === 'mate');
      const w = held ? ctl.state + ' ' + roles.pl + ' ' + (CTX.att ? CTX.att.name : '') : null;
      if (w && w === who) t += dt; else { who = w; t = w ? dt : 0; }
      if (t > max) { max = t; maxAt = simTime; maxWho = w; }
    }
    const calls = window.__log.text().split('\\n').filter(l => /5 seconds/.test(l) && /RULES/.test(l));
    return JSON.stringify({ over: rules.phase === 'over', sim: +simTime.toFixed(2), clock: +(P.gameMinutes * 60 - rules.game).toFixed(1), score: [rules.box.home.pts, rules.box.away.pts],
      maxHold: +max.toFixed(4), maxAt: +maxAt.toFixed(2), maxWho, calls: calls.length, callLines: calls, starts: window.__log.text().split('\\n').filter(l => /count starts/.test(l)).length });
  })()`));
  console.log(JSON.stringify(out));
})();
