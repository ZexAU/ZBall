// body-per-possession.js: M8 (mediator/TASKS.md, docs/rules.md "Body per player, M8"). Plays a bot game in the headless sim
// with the rules on and, a short moment after every change of possession, records each player's body as the game uses it:
//   bodySize(p)         the game's own answer, src/players.js (drawn body, reach)
//   capsule             the physics capsule's height, 2 x (half height + PR), read from the live collider (playerCol, defCol, p.col)
//   P.plHeight / P.defHeight and wingspans, weights: what the bound attacker and defender are read from (dunkWindow, shots, blocks)
//   each player's kit halves: kit.off.plHeight (attacking) and kit.def.defHeight (defending)
//
//   node tools/body-per-possession.js                         1v1 half court: you 1.70 m, the opponent 2.20 m, seed 1, 8 possessions
//   node tools/body-per-possession.js --two                   2v2 (the teammate and red's second player play the opponent's build)
//   node tools/body-per-possession.js --you 1.70 --opp 2.20 --seed 2 --poss 10 --set key=value
//   node tools/body-per-possession.js --browser [--two]      the browser game, started the way Quick Game starts it: your My Player
//                                                            build (a gallery player at --you) through rosterApply, the default bot
//                                                            opponent, setupStart(); you stand still (possessions change through the
//                                                            bot's scores and steals and the shot clock)
//   --browser --set ownCapsule=1                             any tuning value, set before the game starts (sim and browser)
//   --browser --watch-first away                              first the bot game behind the main menu runs until the away side has the
//                                                            ball (or home), then Quick Game starts from there, as from the menu
//   --stub-capsule                                           (sim) wraps bodyResize at run time so the reference-capsule resize keeps the
//                                                            player's own height: a demonstration, nothing in src/ changes
// Until M20 (17 Dec) the headless sim played with P.oppBuild 'mirror' (docs/rules.md "Body per player, M8"); --set oppBuild=mirror shows it.
// "you" is the home side's build (P.plHeight etc., as the game menu sets it); "opp" is the opponent's body (P.defHeight etc., as
// the defender sliders set it). Wingspan = height + 0.08 m and weight by weightAtHeight for both.
'use strict';
const { Sim } = require('../sim/sim');
const { BotController } = require('../sim/controllers');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const sets = {}; process.argv.forEach((a, i) => { if (a === '--set') { const [k, v] = process.argv[i + 1].split('='); sets[k] = isNaN(+v) ? v : +v; } });
const BROWSER = process.argv.includes('--browser'), WATCH_FIRST = arg('--watch-first', null);   // 'home' or 'away': start from the bot game behind the menu, with that side on the ball
const STUB_CAPSULE = process.argv.includes('--stub-capsule');   // probe only: roleEnter's resize to the reference capsule (src/players.js 125) uses the player's own height instead
const YOU = +arg('--you', 1.70), OPP = +arg('--opp', 2.20), SEED = +arg('--seed', 1), POSS = +arg('--poss', 8), TWO = process.argv.includes('--two');

const PROBE = `(function () {
  const sz = p => { const b = bodySize(p), col = p === CTX.att ? playerCol : p === CTX.dfn ? defCol : p.col, hh = col ? col.halfHeight() : p.ph, cap = 2 * (hh + PR);
    const by = col ? col.translation().y : (p === CTX.att ? playerBody : p === CTX.dfn ? defBody : p.body).translation().y, bottom = +(by - hh - PR).toFixed(3);   // the collider's own centre (it may sit off the body's origin, M13)
    return { id: p.id, team: p.team, role: p.role, h: +b.h.toFixed(3), ws: +b.ws.toFixed(3), cap: +cap.toFixed(3),
      kitOffH: p.kit && p.kit.off ? p.kit.off.plHeight : null, kitDefH: p.kit && p.kit.def ? p.kit.def.defHeight : null, bottom }; };
  return JSON.stringify({ t: +simTime.toFixed(2), poss: roles.pl, att: CTX.att.id, dfn: CTX.dfn.id,
    P: { plHeight: P.plHeight, plWingspan: P.plWingspan, plWeight: P.plWeight, defHeight: P.defHeight, defWingspan: P.defWingspan, defWeight: P.defWeight },
    players: players.filter(p => p.on !== false && (twoOn() || p === H1 || p === A1)).map(sz) });
})()`;

function print(rows, where) {
  console.log('M8 body per possession (' + where + '): ' + (TWO ? '2v2' : '1v1') + ' half court, seed ' + SEED + ', you (home) ' + YOU + ' m, opponent ' + (BROWSER ? 'default bot' : OPP + ' m') + (Object.keys(sets).length ? ', ' + JSON.stringify(sets) : '') + (STUB_CAPSULE ? ', capsule stub on' : ''));
  console.log('time    ball  bound att/dfn   P.plHeight P.defHeight | per player: id role  bodySize h  capsule  kit.off.plHeight kit.def.defHeight  capsule bottom above the floor');
  for (const r of rows) console.log(String(r.t).padStart(6) + '  ' + r.poss.padEnd(5) + ' ' + (r.att + '/' + r.dfn).padEnd(14) + ' ' + String(r.P.plHeight).padStart(10) + ' ' + String(r.P.defHeight).padStart(11) + ' | ' +
    r.players.map(p => p.id + ' ' + (p.role || '-').padEnd(4) + ' ' + p.h.toFixed(2) + ' ' + p.cap.toFixed(2) + ' ' + p.kitOffH + ' ' + p.kitDefH + ' bottom ' + p.bottom.toFixed(2) + (p.drawn != null ? ' drawn-top ' + p.drawn.toFixed(2) + ' lowest-joint ' + p.low.toFixed(2) : '')).join(' | '));
  const ids = [...new Set(rows.flatMap(r => r.players.map(p => p.id)))];
  for (const id of ids) { const hs = rows.map(r => (r.players.find(p => p.id === id) || {}).h).filter(x => x != null), caps = rows.map(r => (r.players.find(p => p.id === id) || {}).cap).filter(x => x != null);
    console.log(id + ': bodySize heights ' + [...new Set(hs)].join(', ') + '; capsules ' + [...new Set(caps)].join(', ') + (new Set(hs).size > 1 || new Set(caps).size > 1 ? '  <- CHANGES' : '  (one size)')); }
}
async function browser() {
  const { open, launch, ROOT } = require('./page');
  const b = await launch(), { page, errors } = await open(b, ROOT, { freeze: true, noTitle: true });
  const rows = await page.evaluate(async K => {
    const g = gpDuplicate(GP.mine[0] || gpAll()[0]);
    g.b.plHeight = K.you; g.b.plWingspan = +(K.you + 0.08).toFixed(2); g.b.plWeight = Math.round(weightAtHeight(g.b.plWeight, 1.9, K.you)); gpSave();
    if (K.watchFirst) {   // the bot game behind the main menu (menu.js 265: watch type), until the wanted side has the ball
      setup.type = 'watch'; setup.format = '1v1'; setup.court = 'half'; setupStart();
      const N0 = { x: 0, y: 0, sprint: false, protect: false };
      for (let i = 0; i < 120 * 120 && !(roles.pl === K.watchFirst && simTime > 2); i++) window.__demo.control(1, N0);
      window.__m8watch = { pl: roles.pl, att: CTX.att.id, P: [P.plHeight, P.defHeight] };
    }
    Object.assign(P, K.sets);
    setup.type = 'versus'; setup.format = K.two ? '2v2' : '1v1'; setup.court = 'half';
    for (const k in SLOT_CFG) delete SLOT_CFG[k];
    rosterApply(g.id); setupStart();
    const probe = new Function('return ' + K.PROBE), out = []; let last = null, waitT = -1, n = 0;
    const N = { x: 0, y: 0, sprint: false, protect: false }; renderer.render = () => {}; let T = performance.now();
    while (out.length < K.poss && n < 120 * 60 * 30 && rules.phase !== 'over') {
      window.__demo.control(1, N); n++;
      if (roles.pl !== last) { last = roles.pl; waitT = simTime + 0.5; }
      if (waitT >= 0 && simTime >= waitT) {
        waitT = -1; T += 1000 / 60; frame(T); T += 1000 / 60; frame(T);   // two drawn frames, then read the drawn rigs
        const r = JSON.parse(probe());
        for (const q of r.players) { const p = players.find(x => x.id === q.id), rig = p && p.skel;
          if (rig && rig.joints) { const feet = (p === CTX.att ? playerBody.translation().y - PLFEET : p === CTX.dfn ? defBody.translation().y - FEET : p.body.translation().y - p.feet);
            const ys = rig.joints.map(j => { const v = new THREE.Vector3(); j.getWorldPosition(v); return v.y; });
            q.drawn = +(Math.max(...ys) - feet).toFixed(3); q.low = +Math.min(...ys).toFixed(3); } }
        out.push(r);
      }
    }
    return { out, watch: window.__m8watch || null };
  }, { you: YOU, two: TWO, poss: POSS, PROBE, watchFirst: WATCH_FIRST, sets });
  if (rows.watch) console.log('background bot game when Quick Game started: ' + JSON.stringify(rows.watch));
  print(rows.out, 'browser game, Quick Game start' + (WATCH_FIRST ? ' from the bot game behind the menu (' + WATCH_FIRST + ' on the ball)' : ''));
  if (errors.length) console.log('page errors:', errors);
  await b.close();
}
(async () => {
  if (BROWSER) return browser();
  const g0 = await Sim.create({ seed: 1, settings: {}, log: false });
  const w = (h0, h1, w0) => JSON.parse(g0.run(`Math.round(weightAtHeight(${w0}, ${h0}, ${h1}))`));
  const settings = { rulesMode: 'half', gameMinutes: 10, mateOn: TWO, teamSize: TWO ? 2 : 1,
    plHeight: YOU, plWingspan: +(YOU + 0.08).toFixed(2), plWeight: w(1.90, YOU, 95),
    defPreset: 'custom', defHeight: OPP, defWingspan: +(OPP + 0.08).toFixed(2), defWeight: w(1.98, OPP, 98), ...sets };
  const sim = await Sim.create({ seed: SEED, settings, log: true, logMax: 1e6 });
  sim.setController('home', new BotController({ name: 'Home bot' }));
  sim.setController('away', new BotController({ name: 'Away bot' }));
  if (TWO) sim.run('if (!twoOn()) { P.teamSize = 2; teamSizeSet(2); }');
  if (STUB_CAPSULE) sim.run('(function () { const br = bodyResize; bodyResize = function (p, ph) { return br(p, ph === PH ? Math.max(0.2, bodySize(p).h / 2 - PR) : ph); }; })()');
  const rows = []; let last = null, waitT = -1;
  const a = sim.api, cap = 60 * 30;
  while (rows.length < POSS && a.time() < cap && a.rules.phase !== 'over') {
    sim.step(1);
    const pl = sim.run('roles.pl');
    if (pl !== last) { last = pl; waitT = a.time() + 0.5; }                 // half a second into the possession: the swap has settled
    if (waitT >= 0 && a.time() >= waitT) { waitT = -1; rows.push(JSON.parse(sim.run(PROBE))); }
  }
  print(rows, 'headless sim');
})();
