// games.js (check a): whole half-court games. I am a script on defence (the real pad path); a bot plays me with the ball and off it. node games.js SIZE SEEDS VERSIONS BODY SEAT HAND
// HAND: thumb = L2 at 3.4 m and the stick let go, then he steps back in front when he sees himself off by 0.6 m; lazy = L2 held, the stick let go, no more. What he sees is 0.25 s old.
const { game } = require('./lib');
const body = c => `const c=${JSON.stringify(c)};
 P.rulesMode='half';P.foulsOn=true;P.gameMinutes=c.min;teamSizeSet(c.size);if(!P.defOn)defSetOn(true,true);
 const me=c.seat==='red'?A1:H1,ds={defHeight:c.h,defWingspan:c.h+0.08,defWeight:Math.round(c.h*50-4)},os={plHeight:c.h,plWingspan:c.h+0.08,plWeight:ds.defWeight};
 watchSet(true,true);Object.assign(me.kit.def,ds);Object.assign(me.kit.off,os);if(CTX.dfn===me)Object.assign(P,ds);if(CTX.att===me)Object.assign(P,os);__reseed();
 const R={poss:0,by:0,shots:[],pokes:0,starts:0,short:0,creep:0,l2:0,t:0,pts:0,near:0,gapN:0,runs:0,maxCreep:0,held:0};
 const H=[];let beat=false,mode='run',fix=false,lastPoss=null,on=false,setT=0,cr=0,shotSeen=null,lastSt='';
 const old=()=>H[Math.max(0,H.length-1-30)];
 const team0=me.team,opp=team0==='home'?'away':'home';
 const sst=statsShotStart;statsShotStart=function(f,a,k){sst(f,a,k);const s=STATS.cur;if(s&&!s.ft&&CTX.dfn===me)R.shots.push({d:+s.defDist.toFixed(2),con:+(s.contest||0).toFixed(2),ch:s.p,kind:s.kind,at:s.contestBy});};
 const logs=window.__log.add;window.__log.add=(t,m)=>{if(t==='DEFEND'&&CTX.dfn===me&&/^Poke.*knocked loose/.test(m)&&!/not the man/.test(m))R.pokes++;return logs(t,m)};
 let steps=0;while(rules.phase!=='over'&&steps++<120*60*c.min*4){
  const d=CTX.dfn===me;me.ctrl=d?'pad':'bot';let pad=N;
  if(d){const s=see(),live=rules.phase==='live'&&(ctl.state==='held'||ctl.state==='dribble');
   H.push({...s.m,who:CTX.att.id,st:ctl.state,sh:!!(ctl.pending&&ctl.pending.kind==='shot')});if(H.length>240)H.shift();const o=old(),G=defGuardPoint(o),HP=goalFor(o.x),dg=Math.hypot(G.x-s.d.x,G.z-s.d.z),r=Math.hypot(o.x-s.d.x,o.z-s.d.z);
   const hm=Math.hypot(HP.x-s.m.x,HP.z-s.m.z),hd=Math.hypot(HP.x-s.d.x,HP.z-s.d.z);
   if(live){R.t+=1/P.hz;if(s.r<4){R.near+=s.r/1;R.gapN++}}
   // passed: he was in front, now the man is nearer the rim by 0.3 m
   if(live&&rules.cleared!==false&&!beat&&hm<hd-0.3&&s.r<3.5){beat=true;R.by++}else if(beat&&hd<hm-0.2)beat=false;
   if(o.who!==CTX.att.id){mode='run';fix=false}
   const past=Math.hypot(HP.x-o.x,HP.z-o.z)<hd-0.25;
   if(live||ctl.state!=='free'){
    if(past){mode='run';pad={...N,...dirTo({x:o.x+(HP.x-o.x)*0.5,z:o.z+(HP.z-o.z)*0.5}),sprint:true}}
    else{ if(mode==='run'&&r<3.4){mode='l2';R.runs++}else if(mode==='l2'&&r>4.6)mode='run';
     if(mode==='run')pad={...N,...dirTo(G),sprint:r>6};
     else{pad={...N,protect:true};if(c.hand==='thumb'){if(!fix&&dg>0.6)fix=true;else if(fix&&dg<0.25)fix=false;if(fix&&Math.hypot(def.vx,def.vz)<99){const u=defStanceInput((G.x-s.d.x)/dg,(G.z-s.d.z)/dg);pad={...pad,...botStick(u.x,u.z)}}}}}
    if(o.sh){if(shotSeen===null){shotSeen=simTime;if(s.r<2)pad={...pad,jump:true}}}else shotSeen=null;
   }
   if(pad.protect&&!(pad.x||pad.y)&&live){R.l2+=1/P.hz;if(s.v>0.03&&s.v<0.5){R.creep+=1/P.hz;cr+=1/P.hz;R.maxCreep=Math.max(R.maxCreep,cr)}else cr=0;if(!on&&s.v>0.3){on=true;R.starts++;setT=simTime}else if(on&&s.v<0.05){on=false;if(simTime-setT<0.35)R.short++}}else{cr=0;on=s.v>0.3;}
  } else {H.length=0;beat=false}
  if(d&&rules.poss!==undefined&&lastPoss!==me.team+rules.poss){}
  const pk=d?1:0;if(pk&&!lastSt)R.poss++;lastSt=pk;
  __demo.play(1,pad);}
 R.pts=rules.box[opp].pts;R.my=rules.box[team0].pts;R.over=rules.phase;return JSON.stringify(R);`;
module.exports = { body };
if (require.main === module) (async () => {
  const [size, seeds, vs, h, seat, hand, min] = [+process.argv[2], process.argv[3], process.argv[4].split(','), process.argv[5].split(',').map(Number), process.argv[6].split(','), process.argv[7].split(','), +(process.argv[8] || 5)];
  const [a, b] = seeds.split('-').map(Number);
  for (const H of h) for (const S of seat) for (const K of hand) for (const v of vs) for (let s = a; s <= b; s++) { const c = { size, h: H, seat: S, hand: K, min }; const r = JSON.parse(await game(v, body(c), { seed: s, set: { rulesMode: 'half', foulsOn: true, oppBot: true, mateOn: size === 2 } })); console.log(JSON.stringify({ v, seed: s, ...c, ...r })); }
})();
