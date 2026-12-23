// breaks.js: places where the game's word does not reach him, tried one by one (P.manIn 1 against 0), him alone in Practice
const D = require('./drive.js'), { NEUTRAL } = require(D.GAME + '/sim/sim.js');
const go = async (sets, secs, inp, each, pre) => { const s = await D.make(sets); if (pre) s.run(pre); const k = s.stick(1, 0); let o = []; for (let i = 0; i < secs * 120; i++) { s.api.step({ ...NEUTRAL, x: k.x, y: k.y, ...inp(i / 120, k) }); if (each) o.push(s.run(each)); } return { s, o }; };
const q = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
(async () => { const V = 'Math.hypot(pl.vx, pl.vz)', two = async (name, f) => { const r = []; for (const w of [0, 1]) r.push(await f(w)); console.log(name.padEnd(62), 'today', String(r[0]).padEnd(22), 'he leads', r[1]); };
  const top = async (sets, inp, pre) => { const r = await go(sets, 2, inp || (() => ({})), V, pre); return Math.max(...r.o).toFixed(2) + ' m/s'; };
  await two('full stick, fastest in 2 s', w => top({ manIn: w })); await two('the same with R2 (sprint)', w => top({ manIn: w }, () => ({ sprint: true })));
  await two('half stick', w => top({ manIn: w }, (t, k) => ({ x: k.x / 2, y: k.y / 2 })));
  await two('a tenth of the stick', w => top({ manIn: w }, (t, k) => ({ x: k.x / 10, y: k.y / 10 })));
  await two('tired out (bar at 5%), R2', w => top({ manIn: w, fatigueOn: 1 }, () => ({ sprint: true }), 'CTX.att.fat && Object.assign(CTX.att.fat, { s: 0.05, c: 0.3 })'));
  await two('stamina bar after 2 s of R2', async w => { const r = await go({ manIn: w, fatigueOn: 1 }, 2, () => ({ sprint: true }), 'CTX.att.fat ? CTX.att.fat.s : NaN'); return r.o[r.o.length - 1].toFixed(2); });
  await two('L2 (protect), fastest', w => top({ manIn: w }, () => ({ protect: true }))); 
  await two('speed rating 99 (jog 4.99)', w => top({ manIn: w, jogSpeed: 4.99, sprintSpeed: 7.76 })); await two('quickness 99 (accel 48): 1.5 m/s after', async w => { const r = await go({ manIn: w, accel: 48 }, 1, () => ({}), V); return (r.o.findIndex(v => v > 1.5) / 120).toFixed(2) + ' s'; });
  await two('camera turned a quarter: goes', async w => { const r = await go({ manIn: w }, 1.5, () => ({ x: 0, y: 1 }), null, 'camYaw += Math.PI / 2'); const y = r.s.state().you; return y.x.toFixed(1) + ', ' + y.z.toFixed(1); });
  await two('jump at 1 s: feet up for, lands at speed', async w => { const r = await go({ manIn: w }, 2.4, t => ({ jump: Math.abs(t - 1) < 0.004 }), `[pl.grounded, ${V}]`); const a = r.o.map(x => !x[0]); const f = a.indexOf(true, 60), l = a.lastIndexOf(true); return ((l - f) / 120).toFixed(2) + ' s, ' + r.o[l + 1][1].toFixed(2) + ' m/s'; });
  await two('put down elsewhere by the rules (6 m off): after one step he is', async w => { const s = await D.make({ manIn: w }); for (let i = 0; i < 120; i++) s.api.step({ ...NEUTRAL, ...s.stick(1, 0) }); s.run('{ const t = playerBody.translation(), q = { x: -6, y: t.y, z: 3 }; playerBody.setTranslation(q, true); playerBody.setNextKinematicTranslation(q); pl.vx = pl.vz = 0; }'); for (let i = 0; i < 2; i++) s.api.step(NEUTRAL); const y = s.state().you, d = Math.hypot(y.x + 6, y.z - 3), R = s.run('CTX.att.man && CTX.att.man.J ? CTX.att.man.J.pelvis : null'); return d.toFixed(2) + ' m from the spot' + (R ? ', his hips ' + Math.hypot(R.x + 6, R.z - 3).toFixed(2) + ' m' : ''); });
})();
