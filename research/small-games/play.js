// play.js <size 1|2> <mode half|full> <seed> [fouls on|off] [minutes]
// Plays one bot-vs-bot small game on the unpacked game (read only) and writes results/<size>v<size>-<mode>-s<seed>[-fouls].json
// with the box, every shot (+ nearest opponent at the release, catch/dribble context), every possession, 10 Hz ball samples,
// dribble and pass counts and the bots' choice tallies.
const G='C:/Games/Claude/ZBallSwarm2/work/G2/game/';
const {createContext}=require(G+'sim/context');
const fs=require('fs');
(async()=>{
const size=+process.argv[2],mode=process.argv[3],seed=+process.argv[4],fouls=process.argv[5]==='on',mins=+(process.argv[6]||10);
const t0=Date.now();
const g=await createContext({seed,logMax:5e6,settings:{...(size===5?{fiveOn:1}:{}),mateOn:size>=2,defOn:true,rulesMode:mode,gameMinutes:mins,foulsOn:fouls}});
const r=JSON.parse(g.run(`(()=>{P.rulesMode='${mode}';P.foulsOn=${fouls};P.explore=0;${size===5?'P.fiveOn=1;fiveWatch();':'teamSizeSet('+size+');if(!P.defOn)defSetOn(true,true);watchSet(true,true);'}__reseed();
const D=window.__demo,pad={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}};
const at=p=>p===CTX.att?playerBody.translation():p===CTX.dfn?defBody.translation():p===CTX.off?mate:p.h;
const ps=()=>players.filter(playerOn);
let lastCur=null,lastCtl=null,lastP=0,drib=0,dribBy={},samp=[],k=0,near=[],live=0,steps=0;
const dribAt=[];
while(rules.phase!=='over'&&simTime<3600){D.play(1,pad);steps++;if(rules.phase==='live')live++;
 if(ctl!==lastCtl||ctl.pushes<lastP){lastCtl=ctl;lastP=0}
 if(ctl.pushes>lastP){const n=ctl.pushes-lastP;drib+=n;const id=CTX.att&&CTX.att.id;dribBy[id]=(dribBy[id]||0)+n;dribAt.push(+simTime.toFixed(2));lastP=ctl.pushes}
 if(STATS.cur&&STATS.cur!==lastCur){lastCur=STATS.cur;const c=STATS.cur;if(!c.ft){const sh=ps().find(p=>p.id===c.player);const me=sh?at(sh):playerBody.translation();let best=99,bid=null;for(const p of ps()){if(p.team===c.team)continue;const q=at(p);const d=Math.hypot(q.x-me.x,q.z-me.z);if(d<best){best=d;bid=p.id}}near.push([+c.t.toFixed(3),+best.toFixed(3),bid])}}
 if(++k%12===0){const b=ballBody.translation();samp.push([+simTime.toFixed(2),+b.x.toFixed(2),+b.z.toFixed(2),rules.poss,ctl.state,rules.phase,goalFor(0).s])}
}
const box=rules.box;
const shots=STATS.shots.map(c=>({t:c.t,team:c.team,player:c.player,kind:c.kind,ft:!!c.ft,d:c.d,zone:c.zone,three:!!c.three,contest:c.contest,defDist:c.defDist,made:!!c.made,how:c.how,clock:c.clock,game:c.game,fga:c.fga,fouled:c.fouled,noBasket:c.noBasket,meter:c.meter,chance:c.chance}));
const tally=ps().map(p=>({id:p.id,team:p.team,tally:p.bot&&p.bot.tally||null,iq:p.bot&&p.bot.iq!=null?p.bot.iq:null}));
return JSON.stringify({box,shots,poss:STATS.poss,near,samp,drib,dribBy,dribAt,tally,simTime,live:live/120,steps,pbox:STATS.pbox,ids:ps().map(p=>[p.id,p.team]),P:{teamSize:P.teamSize,rulesMode:P.rulesMode,foulsOn:P.foulsOn,shotClock:P.shotClock,gameMinutes:P.gameMinutes,explore:P.explore},L:__log.lines()})})()`));
r.meta={size,mode,seed,fouls,mins,wall:(Date.now()-t0)/1000};
const L=r.L;delete r.L;
// passes and touches from the log (HANDLE lines run in order, one ball)
const H=[];for(const l of L){const m=/^\s*([\d.]+)s (HANDLE|PASS)\s+(.*)$/.exec(l);if(m)H.push([+m[1],m[2],m[3]])}
r.passes=H.filter(h=>h[1]==='PASS'&&/^(Chest|Bounce|Lob|Overhead)? ?\w* ?pass from/i.test(h[2])).map(h=>[h[0],h[2].split(' ')[0]]);
r.handle=H.filter(h=>h[1]==='HANDLE').map(h=>[h[0],h[2]]);
const dir=__dirname+'/results';fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(dir+`/${size}v${size}-${mode}-s${seed}${fouls?'-fouls':''}.json`,JSON.stringify(r));
fs.writeFileSync(dir+`/${size}v${size}-${mode}-s${seed}${fouls?'-fouls':''}.log`,L.join('\n'));
console.log(size+'v'+size,mode,'seed',seed,'fouls',fouls,'score',r.box.home.pts,'-',r.box.away.pts,'poss',r.box.home.poss+r.box.away.poss,'simTime',r.simTime.toFixed(0),'live s',r.live.toFixed(0),'wall',r.meta.wall,'s');
})().catch(e=>{console.error(e);process.exit(1)});
