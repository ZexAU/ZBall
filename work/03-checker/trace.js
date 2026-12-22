// trace.js <game dir> <size> <seed> <placeSee> <check number,...> : step by step, the first second after a check ball
'use strict';
const path = require('path'); const [dir, size, seed, sw, which] = process.argv.slice(2); const W = which.split(',').map(Number);
const { createContext } = require(path.resolve(dir, 'sim/context'));
(async () => { const g = await createContext({ seed: +seed, log: true, logMax: 200000, settings: { mateOn: +size > 1, defOn: true, rulesMode: 'half', gameMinutes: 10, oppIQ: 100, explore: 0, placeSee: +sw } });
  g.run(`STATS.persist=false; P.rulesMode='half'; teamSizeSet(${size}); watchSet(true,true); globalThis.__n=0; { const f=rulesPlaceYou; rulesPlaceYou=function(...a){f(...a);__n++;globalThis.__t=simTime;}; } __reseed(); rulesStart();`);
  const f = g.run(`(() => { __demo.play(1,{x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}}); const p=playerBody.translation(), d=defBody.translation(); return {n:__n,dt:simTime-__t,st:ctl.state,pend:ctl.pending&&ctl.pending.kind,x:p.x,z:p.z,v:Math.hypot(pl.vx,pl.vz),d:Math.hypot(d.x-p.x,d.z-p.z),yaw:pl.yaw,id:CTX.att.id,ch:CTX.att.bot&&CTX.att.bot.choice&&CTX.att.bot.choice.k} })`);
  let last=0,l0=0; for (;;) { const r=f(); if (r.n>Math.max(...W)) break; if (r.n!==last) { last=r.n; l0=g.run('window.__log.lines().length'); if (W.includes(r.n)) console.log('--- check', r.n); } if (W.includes(r.n) && r.dt<1.6 && Math.round(r.dt*120)%6<=(r.dt<0.1?5:0)) console.log(r.dt.toFixed(3), r.id, r.st, r.pend||'-', 'v', r.v.toFixed(2), 'guard', r.d.toFixed(2), 'x', r.x.toFixed(2), 'z', r.z.toFixed(2), r.ch||'-'); }
  const L=g.run('window.__log.lines()'); if (process.argv[7]) console.log(L.filter(l=>/BOT|RULES|SHOT|PASS|BALL|CHOICE/.test(l)).slice(0,+process.argv[7]).map(l=>l.slice(0,260)).join('\n')); })();
