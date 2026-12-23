// probe.js GAME: the map tried at places of the checker's choice, him alone or with one defender on a stick. today = manIn 0, man = manIn 1
const GAME = process.argv[2], { Sim } = require(GAME + '/sim/sim.js'), { NEUTRAL } = require(GAME + '/sim/controllers.js');
const mk = async (manIn, o = {}) => { const s = await Sim.create({ seed: 1, log: false, settings: { rulesMode: 'off', manIn, manNoBall: 1, ...o } }); s.run('defSetOn(false,true);mateSetOn(false,true)'); return s; };
const inp = (s, x, z, o) => { const l = Math.hypot(x, z), q = l ? s.stick(x, z) : { x: 0, y: 0 }; return { ...NEUTRAL, x: q.x * l, y: q.y * l, ...o }; }, at = s => { const t = s.api.playerBody.translation(); return [t.x, t.z]; };
(async () => {
  for (const [name, pre, set] of [[process.argv[3] || 'fresh', '', {}], ['bar held empty', 'CTX.att.fat=fatOf(CTX.att);CTX.att.fat.s=0;CTX.att.fat.c=0', { fatigueOn: 1 }]]) for (const m of [0, 1]) for (const r2 of [false, true]) {
    const s = await mk(m, set); s.step; for (let i = 0; i < 120; i++) s.api.step(NEUTRAL); let t35 = null, top = 0; for (let i = 0; i < 240; i++) { if (pre) s.run(pre); s.api.step(inp(s, 1, 0, { sprint: r2 })); const v = Math.hypot(s.api.pl.vx, s.api.pl.vz); top = Math.max(top, v); if (t35 === null && v >= 3.5) t35 = (i + 1) / 120; }
    console.log(`${name} | ${m ? 'man' : 'today'} ${r2 ? 'R2' : ''} | 3.5 m/s after ${t35 === null ? 'never' : t35.toFixed(2)} s, fastest ${top.toFixed(2)}`); }
  if (process.argv[3]) return;
  // a shove: he stands, or pushes back; the defender runs into him with full stick for 2 s
  for (const back of [0, 1]) for (const w of [80, 130]) for (const m of [0, 1]) { const s = await mk(m, { defWeight: w }); s.run('defSetOn(true,true)'); s.run('playerBody.setTranslation({x:0,y:playerBody.translation().y,z:0},true);defBody.setTranslation({x:-1.2,y:defBody.translation().y,z:0},true)'); for (let i = 0; i < 60; i++) { s.api.setDefInput({ ...NEUTRAL }); s.api.step(NEUTRAL); }
    const a = at(s); let push = 0; for (let i = 0; i < 240; i++) { s.api.setDefInput(inp(s, 1, 0)); s.api.step(inp(s, back ? -1 : 0, 0)); const p = at(s); push = Math.max(push, p[0] - a[0]); } const R = s.run('CTX.att.man&&CTX.att.man.act?CTX.att.man.off:null'); const v = s.run('[pl.vx,CTX.att.man&&CTX.att.man.m?CTX.att.man.m.vx:0]');
    console.log(`shove by ${w} kg, he ${back ? 'pushes back' : 'stands'} | ${m ? 'man' : 'today'} | moved at most ${push.toFixed(2)} m, after 2 s ${(at(s)[0] - a[0]).toFixed(2)} m; body from man ${R === null ? '-' : R.toFixed(3)}`); }
})();
