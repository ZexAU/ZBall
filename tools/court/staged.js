// staged.js (M138): two men under a miss, staged in the real game, headless: who has it? tools/court/staged.py makes the cases, runs this, and plays the same ones on the fast court.
//   node tools/court/staged.js cases.json answers.json
// A case: { off: the ball as it leaves the iron, x, y, z, vx, vy, vz (the rim at +12.42); men: two of { h, ws, vert, x, z, up: s until he leaves the floor, or null } }. They stand where they are put, look at the ball, and do nothing else; the other eight are far off. The first is of the side that shot.
'use strict';
const fs = require('fs'), { createContext } = require('../../sim/context');
const RUN = C => `(() => { P.fiveOn = 1; P.rulesMode = 'full'; teamSizeSet(5); if (!P.defOn) defSetOn(true, true); __reseed();
  const D = window.__demo, N = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, out = [], C = ${JSON.stringify(C)};
  for (const p of players) if (p !== H1) p.ctrl = 'ai';
  const put = (p, x, z, yaw) => { const t = p.body.translation(), y = p === CTX.att ? t.y : FEET + (p === CTX.dfn || p === CTX.off ? 0 : p.h.jy || 0); p.body.setTranslation({ x, y, z }, true); p.body.setNextKinematicTranslation({ x, y, z });
    for (const s of [p.h, p.f && p.f.mate]) if (s) Object.assign(s, { x, z, px: x, pz: z, vx: 0, vz: 0, yaw: yaw ?? s.yaw }); if (p === CTX.dfn) Object.assign(def, { vx: 0, vz: 0, yaw: yaw ?? def.yaw }); if (p === CTX.att) pl.vx = pl.vz = 0; };
  const H = HOOPS.find(h => h.s > 0) || HOOPS[0], kits = new Map(players.map(p => [p, p.kit]));
  for (const c of C) {
    rules.inbound = null; rules.afterMake = null; rules.phase = 'live'; rules.restart = null; rules.shot = 20; rules.game = 400; for (const p of players) { p.kit = kits.get(p); p.h.jy = 0; p.h.jvy = 0; p.h.hop = null; p.d.def.touchT = -9; }
    const spot = t => players.find(p => p.team === t && p.role === 'spot'), M = [spot(roles.pl), spot(roles.pl === 'home' ? 'away' : 'home')];
    M.forEach((p, i) => { const q = c.men[i]; p.kit = { off: { ...p.kit.off, plHeight: q.h, plWingspan: q.ws }, def: { ...p.kit.def, defHeight: q.h, defWingspan: q.ws, defVertical: q.vert } }; });
    if (ctl.state !== 'free') setState('free', 'shot'); ctl.pending = null; ctl.incoming = null; ctl.cooldown = 0; mate.cooldown = 0; mate.receiving = false; mate.plan = null; track = null; loose.src = 'Shot'; loose.t = simTime - 1;
    const hold = () => { let i = 0; const b = ballBody.translation(); for (const p of players) { const k = M.indexOf(p); if (k >= 0) put(p, c.men[k].x, c.men[k].z, Math.atan2(b.x - c.men[k].x, b.z - c.men[k].z)); else put(p, -8 + i * 1.2, i++ % 2 ? 6 : -6); } };
    hold(); ballBody.setTranslation({ x: H.x + (c.off[0] - 12.4235), y: c.off[1], z: c.off[2] }, true); ballBody.setLinvel({ x: c.off[3], y: c.off[4], z: c.off[5] }, true); ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
    let who = -1, t = 0; const n0 = simTime, up = [false, false];
    for (let i = 0; i < 240 && who < 0; i++) { t = simTime - n0; hold(); M.forEach((p, k) => { const u = c.men[k].up; if (u !== null && !up[k] && t >= u - 1e-6) { up[k] = true; p.h.jvy = ownTakeoff(p); p.h.jy = 1e-6; p.h.hop = 'ball'; p.h.hopT = simTime; } });
      D.play(1, N); if (ctl.state !== 'free') { who = M.indexOf(CTX.att); if (who < 0) who = ctl.state === 'mate' ? M.indexOf(CTX.off) : 9; } if (ballBody.translation().y < 0.13) break; }
    out.push([who, +(simTime - n0).toFixed(3)]); }
  return JSON.stringify(out); })()`;
(async () => { const [inp, outp] = process.argv.slice(2), C = JSON.parse(fs.readFileSync(inp, 'utf8')), out = []; for (let i = 0; i < C.length; i += 100) { const c = await createContext({ seed: 1, logMax: 1e4, settings: { fiveOn: 1, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10, fatigueOn: 0 } }); out.push(...JSON.parse(c.run(RUN(C.slice(i, i + 100))))); } fs.writeFileSync(outp, JSON.stringify(out)); })().catch(e => { console.error(e); process.exit(1); });
