const {createContext}=require('../../sim/context');(async()=>{const a=process.argv.slice(2),off=a.includes('off'),S=a.filter(x=>x!=='off').map(Number),T={};const add=(k,n=1)=>T[k]=(T[k]||0)+n;for(const seed of S){const g=await createContext({seed,logMax:1e6,settings:{fiveOn:1,mateOn:true,defOn:true,rulesMode:'full',gameMinutes:10}});
const r=JSON.parse(g.run(`(()=>{P.fiveOn=1;fiveWatch();${off?'fiveKeepsPass=()=>false;':''}__reseed();const D=window.__demo,pad={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}},C={passes:0,own:0,lost:0,dead:0,kept:0,quick:0,quickMade:0,driveKick:0,dots:0};
let pd=null,fl=null,got=null,ns=STATS.shots.length,drv=-9,hist=[];const pass=p=>p&&p.kind!=='shot'&&!p.finish;
while(rules.phase!=='over'&&simTime<1200){D.play(1,pad);const hand=ctl.state==='held'||ctl.state==='dribble',live=rules.phase==='live'&&!rules.inbound;
if(CTX.att&&CTX.att.bot&&CTX.att.bot.choice&&/drive/.test(CTX.att.bot.choice.k)&&ctl.state==='dribble')drv=simTime;
if(fl){if(!live){C.dead++;fl=null}else if(hand){if(CTX.att.team===fl.team){C.own++;got={t:simTime,p:CTX.att,drv:fl.drv}}else{C.lost++;hist.push(+simTime.toFixed(1))}fl=null}}
if(pd&&live&&!ctl.pending&&CTX.att===pd.p){if(ctl.state==='free'){C.passes++;fl={team:pd.p.team,drv:simTime-drv<1.5};}else if(hand)C.kept++}
pd=live&&hand&&pass(ctl.pending)?{p:CTX.att}:null;
while(STATS.shots.length>ns){const s=STATS.shots[ns++];if(s.ft)continue;if(got&&simTime-got.t<3&&+s.t-got.t<1.5&&+s.t>=got.t-0.02){C.quick++;got.s=s;if(got.drv)C.driveKick++}got=null}
if(got&&simTime-got.t>3)got=null}
return JSON.stringify({...C,poss:rules.box.home.poss+rules.box.away.poss,pts:rules.box.home.pts+rules.box.away.pts,tov:rules.box.home.tov+rules.box.away.tov})})()`));delete r.dots;delete r.quickMade;
console.log((off?'off ':'on  ')+seed,JSON.stringify(r));for(const k in r)add(k,r[k])}console.log(off?'OFF':'ON',JSON.stringify(T),'lost '+(100*T.lost/T.passes).toFixed(1)+'%','pts/poss '+(T.pts/T.poss).toFixed(2))})();
