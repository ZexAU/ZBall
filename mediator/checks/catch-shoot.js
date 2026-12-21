// catch-shoot.js (Mediator, for M161): a bot catches a pass behind the arc, under 9.5 m from the rim: how open is he, does he shoot, and does he take a man running at him for one who is already on him?
//   node mediator/checks/catch-shoot.js [--size 5] [--seeds 41-42] [--set x=0]
// "read as on him": nearest defender less his speed at him x 0.45 s under 0.75 m (src/bot.js, dRel and K.smotherDist) at the catch. "open": nobody within 1.8 m at the catch.
'use strict';
const { createContext } = require('../../sim/context'), TS = require('../../tools/test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const size = +arg('--size', 5), S = arg('--seeds', '41-43').split('-').map(Number), SET = TS.fromArgs(args).settings;
const GAME = `(() => {
  ${TS.applyJs(SET)}
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  for (const b of new Set([homeBot, ...players.map(p => p.bot)])) if (b) b.iqSpec = 100;
  __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, out = []; let f = null, w = null;
  const pt = passTo; passTo = function (kind, target) { const r = pt.apply(this, arguments); if (target === 'mate' && !rules.inbound) f = { p: CTX.off, k: mate.plan && mate.plan.k, s0: Math.hypot(mate.vx, mate.vz) }; return r; };
  const L0 = window.__log, lg = L0.add; L0.add = function (tag, msg) { if (w && w.n < 5 && (tag === 'BOT' || tag === 'SHOT') && msg.startsWith(w.p.name)) { w.n++; w.say.push([+(simTime - w.t).toFixed(2), tag + ' ' + msg]); } return lg.apply(this, arguments); };
  while (rules.phase !== 'over' && simTime < 1500) {
    D.play(1, pad);
    if (w) { if (w.act === null) { if (ctl.pending && CTX.att === w.p) { w.act = ctl.pending.finish || ctl.pending.type || ctl.pending.kind || Object.keys(ctl.pending).slice(0,4).join(); w.at = +(simTime - w.t).toFixed(2); } else if (CTX.att !== w.p || ctl.state === 'free') { w.act = 'gone ' + ctl.state; w.at = +(simTime - w.t).toFixed(2); } else if (ctl.state === 'dribble' && !w.dr) w.dr = +(simTime - w.t).toFixed(2); }
      if (w.act !== null || simTime - w.t > 1.5) { const { p, t, ...o } = w; out.push(o); w = null; } }
    if (!f) continue; const hand = ctl.state === 'held' || ctl.state === 'dribble'; if (!hand && ctl.state !== 'free' && ctl.state !== 'mate') { }
    if (hand && CTX.att === f.p) { const m = fivePos(f.p), H = attacks(f.p.team), gap = Math.min(...players.filter(o => o.team !== f.p.team && playerOn(o)).map(o => Math.hypot(fivePos(o).x - m.x, fivePos(o).z - m.z))), d = Math.hypot(m.x - H.x, m.z - H.z);
      w = { p: f.p, t: simTime, k: f.k, s0: +f.s0.toFixed(1), gap: +gap.toFixed(2), d: +d.toFixed(1), three: isThreeSpot(m, H), shot: +fiveShotOf(f.p.kit && f.p.kit.off ? f.p : { kit: { off: P } }, m, H, gap).toFixed(2), clock: rules.shot, over: +Math.min(...players.filter(o => o.team !== f.p.team && playerOn(o)).map(o => { const t = fivePos(o), v = fiveVel(o), x = m.x - t.x, z = m.z - t.z, D = Math.hypot(x, z) || 1; return D - Math.max(0, ((v.vx || 0) * x + (v.vz || 0) * z) / D) * 0.45; })).toFixed(2), n: 0, say: [], act: null, dr: 0 }; f = null; }
    else if (hand) f = null;
  }
  return JSON.stringify(out); })()`;
(async () => {
  const all = []; for (let seed = S[0]; seed <= (S[1] || S[0]); seed++) { const g = await createContext({ seed, logMax: 1e4, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } }); all.push(...JSON.parse(g.run(GAME))); }
  const T = all.filter(r => r.three && r.d < 9.5), open = T.filter(r => r.gap >= 1.8), n = (q, f) => q.filter(f).length, shot = r => r.act === 'shot', on = r => r.over < 0.75;
  console.log(`${size}v${size}, seeds ${S.join('-')}: ${all.length} catches, ${T.length} behind the arc, ${open.length} of them open; open and shoots within 1.5 s ${n(open, shot)}`);
  console.log(`  open, but read as on him: ${n(open, on)}, shoots ${n(open.filter(on), shot)};  open, not so read: ${n(open, r => !on(r))}, shoots ${n(open.filter(r => !on(r)), shot)}`);
  console.log(`  stood still at the throw, open: ${n(open, r => r.s0 < 0.3)} (${['set', 'meet', 'run', 'stay'].map(k => k + ' ' + n(open, r => r.s0 < 0.3 && r.k === k) + ', shoots ' + n(open, r => r.s0 < 0.3 && r.k === k && shot(r))).join('; ')})`);
})();
