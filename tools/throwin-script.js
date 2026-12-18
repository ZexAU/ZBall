// throwin-script.js (M80): a person's throw-in, scripted on the pad, headless (the frame loop's control and physics, window.__demo.play).
// 2v2 full court, the pad on the home ball handler. A throw-in is given to the pad's team at the sideline beside him; he walks out to the ball,
// then (1) holds the stick along the line for 1.5 s, (2) presses the shot stick, (3) walks onto the court. A second throw-in: he passes it in.
// Prints how far he moved along the line, whether a shot left his hands, the log lines, and how the second one went.
//   node tools/throwin-script.js [--set key=value,...]
// --dead (M88): 1v1 full court instead: the pad takes a throw-in, dribbles toward the court, the dribble is picked up at the line (as a crowding
// defender forces it, forcedPickup), his gather steps carry him on, and 0.5 s later the shot stick. Prints whether the shot left his hands.
'use strict';
const { createContext } = require('../sim/context');
const TS = require('./test-settings'), SET = TS.fromArgs(process.argv.slice(2)).settings;
const DEAD = `(() => { APPLY
    P.rulesMode = 'full'; teamSizeSet(1); if (!P.defOn) defSetOn(true, true); watchSet(false, true); __reseed();
    const D = window.__demo, N = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, out = [];
    const step = (s, pad) => { const t1 = simTime + s; while (simTime < t1) D.play(1, pad || N); };
    step(1.0);
    const p0 = playerBody.translation(); rulesRestart(roles.pl, 'a scripted test', { x: Math.max(-12, Math.min(12, p0.x)), z: COURT_Z + 0.1 });
    const sp = rules.inbound.spot, t0 = simTime;
    while (rules.inbound && rules.inbound.stage === 'fetch' && simTime < t0 + 6) { const q = playerBody.translation(); D.play(1, { ...N, ...botStick(sp.x - q.x, sp.z + 0.6 - q.z, 0.8) }); }
    const t1 = simTime + 3, mv = { ...N, ...botStick(0, -1, 1) };
    while (simTime < t1 && !(ctl.state === 'dribble' && playerBody.translation().z < COURT_Z + 0.1)) D.play(1, mv);
    const at = playerBody.translation().z, st = ctl.state; setState('held', 'a scripted pick-up at the line');
    out.push('dribble (' + st + ') picked up at ' + simTime.toFixed(2) + ' s, ' + (at - COURT_Z).toFixed(2) + ' m outside the line');
    step(0.5, mv); const q = playerBody.translation();
    out.push('0.5 s later: ' + (COURT_Z - q.z).toFixed(2) + ' m inside the line, ball ' + ctl.state + (ctl.dead ? ' (dead dribble)' : '') + ', still a throw-in: ' + !!rules.inbound);
    const shot = () => __log.lines().filter(l => /SHOT +Shot from [\\d.]+ m,/.test(l)).length, n = shot(); step(0.8, { ...N, rs: { x: 0, y: 1, m: 1 } }); step(0.6);
    out.push('shot stick 0.8 s: shots released ' + (shot() - n) + ', ball ' + ctl.state); step(5);
    const L = __log.lines().filter(l => parseFloat(l) >= t0 && /Throw-in|throw-in|No shot|violation|Shot from|picked up/.test(l)).slice(0, 12);
    return out.join('\\n') + '\\n' + L.join('\\n'); })()`;
(async () => {
  const g = await createContext({ seed: 3, logMax: 1e6, settings: { mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } });
  if (process.argv.includes('--dead')) return console.log(g.run(DEAD.replace('APPLY', () => TS.applyJs(SET))));
  console.log(g.run(`(() => { ${TS.applyJs(SET)}
    P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(false, true); __reseed();
    const D = window.__demo, N = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, out = [];
    const step = (s, pad) => { const t1 = simTime + s; while (simTime < t1) D.play(1, pad || N); };
    const me = players.find(p => p.ctrl === 'pad');
    step(1.0);
    const throwIn = () => {
      const p = me.body.translation();
      rulesRestart(me.team, 'a scripted test', { x: Math.max(-12, Math.min(12, p.x)), z: (Math.sign(p.z) || 1) * (COURT_Z + 0.1) });
      out.push('throw-in for ' + me.team + ' at ' + JSON.stringify(rules.inbound && rules.inbound.spot) + ', inbounder ' + (rules.inbound && rules.inbound.who) + ' (pad: ' + me.name + ')');
      const sp = rules.inbound.spot, so = Math.sign(sp.z), t1 = simTime + 6;
      while (rules.inbound && rules.inbound.stage === 'fetch' && simTime < t1) { const q = playerBody.translation(); D.play(1, { ...N, ...botStick(sp.x - q.x, sp.z + 0.6 * so - q.z, 0.8) }); }
      return rules.inbound ? rules.inbound.stage : 'none';
    };
    out.push('first: stage after the walk out ' + throwIn());
    const sp = rules.inbound && rules.inbound.spot; let maxAlong = 0;
    const along = () => Math.abs(playerBody.translation().x - sp.x);
    const t1 = simTime + 1.5; while (rules.inbound && simTime < t1) { D.play(1, { ...N, ...botStick(1, 0, 1) }); maxAlong = Math.max(maxAlong, along()); }
    out.push('(1) stick along the line 1.5 s: furthest from the spot along the line ' + maxAlong.toFixed(2) + ' m, still out: ' + rulesYouOut());
    const shots0 = STATS.shots.length, t2 = simTime + 0.8; while (rules.inbound && simTime < t2) D.play(1, { ...N, rs: { x: 0, y: 1, m: 1 } }); step(0.5);
    out.push('(2) shot stick 0.8 s: shots released ' + (STATS.shots.length - shots0) + ', ball ' + ctl.state + ', still holding the throw-in: ' + !!(rules.inbound && rules.inbound.stage === 'hold'));
    const t3 = simTime + 1.5; while (rules.inbound && simTime < t3) D.play(1, { ...N, ...botStick(0, -Math.sign(sp.z), 1) });
    out.push('(3) walked onto the court: ' + (__log.lines().filter(l => /stepped onto the court holding/.test(l)).slice(-1)[0] || 'no violation').trim() + '; possession now ' + rules.poss + ' (pad team ' + me.team + ')');
    step(3.0);
    out.push('second: stage after the walk out ' + throwIn());
    step(0.5); { const q = playerBody.translation(); D.play(1, { ...N, ...botStick(mate.x - q.x, mate.z - q.z, 0.25), pass: true, noRecall: true }); } step(2.0);
    out.push('(4) pass pressed: throw-in ' + (rules.inbound ? rules.inbound.stage : 'over'));
    const L = __log.lines().filter(l => /Throw-in|throw-in|No shot|violation|Possession/.test(l)).slice(-14); const L2 = __log.lines().filter(l => parseFloat(l) > 9.5 && /RULES|PASS|HANDLE/.test(l)).slice(0, 16);
    return out.join('\\n') + '\\n' + L.join('\\n'); })()`));
})();
