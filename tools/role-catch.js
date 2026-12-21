// role-catch.js (M107): a person on the pad gives the ball up at a run and gets it back, standing or running another way: his speed and facing just before and after the catch.
//   node tools/role-catch.js [--set roleSpeedKeep=0]
// 2v2, full court, through the pad path the browser uses (controlFrame). The team-mate only stands and passes back; the two defenders stand at the far end, out of it.
'use strict';
const { createContext } = require('../sim/context'), SET = require('./test-settings').fromArgs(process.argv.slice(2)).settings;
const GAME = how => `(() => { const out = [];
  ${require('./test-settings').applyJs(SET)}
  P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); __reseed();
  H2.ctrl = 'ai'; A1.ctrl = 'ai'; A2.ctrl = 'ai'; def.on = false;
  const D = window.__demo, N = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, hyp = Math.hypot;
  // the pad stick that moves him along the world direction (wx, wz)
  const stick = (wx, wz, o) => { const l = hyp(wx, wz) || 1, fx = -Math.sin(camYaw), fz = -Math.cos(camYaw); return { ...N, x: (wx * -fz + wz * fx) / l, y: (wx * fx + wz * fz) / l, ...o }; };
  const put = (p, x, z) => { const t = p.body.translation(); p.body.setTranslation({ x, y: t.y, z }, true); p.body.setNextKinematicTranslation({ x, y: t.y, z }); for (const s of [p.h, p.f && p.f.mate]) if (s) Object.assign(s, { x, z, px: x, pz: z, vx: 0, vz: 0 }); };
  const away = () => { put(A1, 12.5, 6.5); put(A2, 12.5, -6.5); };
  const step = pad => { away(); D.play(1, pad); };
  put(H1, -8, 0); put(H2, -3, -4); away(); if (ctl.state !== 'held') { ctl.state = 'free'; setState('held', 'script'); } ctl.cooldown = 0;
  for (let i = 0; i < 100; i++) step(stick(1, 0, { sprint: true }));                           // he runs up the floor with the ball
  const gave = { vx: pl.vx, vz: pl.vz };
  step(stick(mate.x - playerBody.translation().x, mate.z - playerBody.translation().z, { pass: true }));   // and passes it to his team-mate
  let n = 0; while (CTX.att !== H2 && n++ < 240) step(N);
  if (CTX.att !== H2) return JSON.stringify({ fail: 'the team-mate never had it: ' + ctl.state });
  for (let i = 0; i < 60; i++) step(${how === 'stands' ? 'N' : 'stick(0.25, 1)'});                   // then he stands, or jogs across the floor
  const me = () => { const m = roleMotion(H1); return { v: [m.vx, m.vz], yaw: m.yaw }; };
  requestPass('chest', 'mate'); let was = me(), w2 = was; n = 0;
  while (CTX.att !== H1 && n++ < 240) { w2 = was; was = me(); step(${how === 'stands' ? 'N' : 'stick(0.25, 1)'}); }
  if (CTX.att !== H1) return JSON.stringify({ fail: 'he never caught it: ' + ctl.state });
  const at = me(), later = []; const p0 = playerBody.translation(), a = { x: p0.x, z: p0.z }; for (let i = 1; i <= 24; i++) { step(${how === 'stands' ? 'N' : 'stick(0.25, 1)'}); if (i === 1 || i === 6 || i === 24) later.push(me().v); }
  const p1 = playerBody.translation(); return JSON.stringify({ gave: [gave.vx, gave.vz], before: was, at, later, moved: hyp(p1.x - a.x, p1.z - a.z) }); })()`;
(async () => { const f = v => hyp(v).toFixed(2) + ' m/s (' + v.map(x => (x + 0).toFixed(2)).join(', ') + ')', hyp = v => Math.hypot(...v), deg = y => (y * 180 / Math.PI).toFixed(0);
  for (const how of ['stands', 'runs']) { const g = await createContext({ seed: 1, logMax: 2000, settings: { mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: 10 } }), r = JSON.parse(g.run(GAME(how)));
    if (r.fail) { console.log(how + ': ' + r.fail); process.exitCode = 1; continue; }
    console.log('He ' + how + ' and catches. With the ball before he passed: ' + f(r.gave) + '\n  the step before the catch ' + f(r.before.v) + ', facing ' + deg(r.before.yaw) + '\n  at the catch              ' + f(r.at.v) + ', facing ' + deg(r.at.yaw) + '\n  1, 6 and 24 steps on      ' + r.later.map(f).join('; ') + '\n  moved in those 0.2 s      ' + r.moved.toFixed(2) + ' m'); } })();
