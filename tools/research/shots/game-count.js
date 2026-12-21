// I4: counts shots, contests, blocks and rebounds in a headless ZBall game, from the game's own records.
// Run from the root of an unpacked copy of the game:  node <this file> <teamSize 2|5> <seed> [minutes]
// It only reads the game: it wraps two record functions (statsShotEnd, statsCredit) to note where the ball was.
'use strict';
const path = require('path');
const ROOT = process.cwd();
const { createContext } = require(path.join(ROOT, 'sim/context'));
(async () => {
  const size = +process.argv[2], seed = +process.argv[3], minutes = +(process.argv[4] || 10);
  const t0 = Date.now();
  const g = await createContext({ seed, logMax: 1e6, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: minutes } });
  const r = JSON.parse(g.run(`(()=>{${size === 5 ? 'P.fiveOn=1;fiveWatch();' : `P.rulesMode='full';teamSizeSet(2);if(!P.defOn)defSetOn(true,true);watchSet(true,true);`}
  __reseed();
  const D=window.__demo,pad={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}};
  const REB=[];let lastMiss=null;
  const _end=statsShotEnd;
  statsShotEnd=function(made,why){const c=STATS.cur;_end(made,why);if(c&&!made&&!c.ft){const b=ballBody.translation(),H=goalFor(c.x===undefined?b.x:b.x);lastMiss={t:simTime,d:c.d,x:c.x,y:c.y,three:c.three,kind:c.kind,how:c.how,blocked:c.blocked,team:c.team}}};
  const _cr=statsCredit;
  statsCredit=function(who,key){_cr(who,key);if((key==='oreb'||key==='dreb')&&lastMiss){const p=who==='you'?CTX.att:who==='mate'?CTX.off:who==='def'?CTX.dfn:who==='help'?CTX.help:who&&who.id?who:null;const b=ballBody.translation(),H=HOOPS.reduce((a,h)=>Math.hypot(h.x-b.x,h.z-b.z)<Math.hypot(a.x-b.x,a.z-b.z)?h:a),s=H.s>0?1:-1;
    REB.push({key,dt:+(simTime-lastMiss.t).toFixed(2),bx:+(-(b.z-H.z)*s).toFixed(2),by:+((H.x-b.x)*s).toFixed(2),bh:+b.y.toFixed(2),dist:+Math.hypot(b.x-H.x,b.z-H.z).toFixed(2),shotD:+(lastMiss.d||0).toFixed(2),sx:lastMiss.x,sy:lastMiss.y,shotKind:lastMiss.kind,blocked:!!lastMiss.blocked,h:p&&typeof bodySize==='function'?+bodySize(p).h.toFixed(2):null});lastMiss=null}};
  while(rules.phase!=='over'&&simTime<${minutes}*120)D.play(12,pad);
  const sh=STATS.shots.filter(c=>!c.ft).map(c=>({k:c.kind,three:!!c.three,d:+(c.d||0).toFixed(2),x:+(c.x||0).toFixed(2),y:+(c.y||0).toFixed(2),c:+(c.contest||0).toFixed(3),dd:c.defDist==null?null:+c.defDist.toFixed(2),m:c.meter,p:c.p==null?null:+c.p.toFixed(3),made:!!c.made,how:c.how,blk:!!c.blockBy,fouled:!!c.fouled,rel:+(c.release||0).toFixed(2),fl:+(c.flight||0).toFixed(2)}));
  const ft=STATS.shots.filter(c=>c.ft).map(c=>c.made?1:0);
  const box={};for(const t of ['home','away'])box[t]=rules.box[t];
  return JSON.stringify({sh,ft,REB,box,simTime,phase:rules.phase})})()`));
  r.seed = seed; r.size = size; r.wallMs = Date.now() - t0;
  console.log(JSON.stringify(r));
})().catch(e => { console.error(e); process.exit(1); });
