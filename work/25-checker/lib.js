// lib.js (25-checker): my own stage for M195. Which copy of the game: V=new (the build), old (the version before, its own default defHelp 1), old3 (the version before at Both), new0 (the build, defSettle 0).
'use strict';
const path = require('path'), HOME = process.env.GAMES || path.join(__dirname, '../../..');
const VERS = { new: ['build', {}], new0: ['build', { defSettle: 0 }], old: ['before', {}], old3: ['before', { defHelp: 3 }] };
// in the game: my defender is Red's or Blue's seat, driven as a pad; the man with the ball stands, or follows a script.
const LIB = `
const N={x:0,y:0,sprint:false,protect:false,jump:false,shoot:false,pass:false,rs:{x:0,y:0,m:0}};
const see=()=>{const m=playerBody.translation(),d=defBody.translation();return{m:{x:m.x,z:m.z},d:{x:d.x,z:d.z},r:Math.hypot(m.x-d.x,m.z-d.z),v:Math.hypot(def.vx,def.vz),mv:Math.hypot(pl.vx,pl.vz)}};
const dirTo=(p,k=1)=>{const d=defBody.translation();return botStick(p.x-d.x,p.z-d.z,k)};
const hoop=()=>goalFor(playerBody.translation().x);
// put the man at a spot \`out\` m from the rim, angle a0 from the middle; the guard far m from him toward the rim, turned round him by turn degrees
const stage=(o={})=>{const {out=7.5,a0=0,far=6.5,turn=0}=o;if(!P.defOn)defSetOn(true,true);const A=CTX.att,D=CTX.dfn;D.ctrl='pad';D.botDefends=false;A.ctrl='none';
 for(let i=0;i<2400&&!(rules.phase==='live'&&ctl.state==='held'&&CTX.dfn===D);i++)__demo.play(1,N);
 const H=hoop(),s=H.x>0?-1:1,mx=H.x+s*Math.cos(a0)*out,mz=H.z+Math.sin(a0)*out,p0=playerBody.translation();
 playerBody.setTranslation({x:mx,y:p0.y,z:mz},true);playerBody.setNextKinematicTranslation({x:mx,y:p0.y,z:mz});pl.vx=pl.vz=0;
 const a=Math.atan2(H.x-mx,H.z-mz)+turn*Math.PI/180,d0=defBody.translation(),q={x:mx+Math.sin(a)*far,y:d0.y,z:mz+Math.cos(a)*far};
 defBody.setTranslation(q,true);defBody.setNextKinematicTranslation(q);def.vx=def.vz=0;def.stance='square';def.yaw=def.pyaw=a+Math.PI;def.hist=def.hist.map(r=>({...r,x:mx,z:mz}));return{A,D,H,a};};
// the man's stick, in the world: f(t) -> {x,z,k,sprint,...pad} or null
const drive=(A,f)=>{A.ctrl='bot';A.bot=A.bot||new Bot({name:'script'});A.bot.offence=()=>{const s=f(simTime);if(!s)return{...BOT_NEUTRAL};const w=botStick(s.x||0,s.z||0,s.k===undefined?1:s.k),{x,z,k,...r}=s;return{...BOT_NEUTRAL,...w,...r};};};
// what a run of speeds says: creep = longest unbroken time under 0.5 m/s but moving; starts = times it went from standing (<0.05) to over 0.3; ends
const tell=T=>{let run=0,creep=0,tot=0,starts=0,still=false,stand=null,peak=0;for(let i=0;i<T.length;i++){const [t,v]=T[i];if(v>0.03&&v<0.5){run+=1/P.hz;tot+=1/P.hz}else run=0;creep=Math.max(creep,run);if(v<0.05){still=true;if(stand===null)stand=t}if(still&&v>0.3){starts++;still=false}if(stand!==null)peak=Math.max(peak,v)}return{creep:+creep.toFixed(2),tot:+tot.toFixed(2),stand:stand===null?null:+stand.toFixed(2),starts,peak:+peak.toFixed(2)}};
`;
async function game(v, body, o = {}) {
  const [dir, set] = VERS[v]; const { createContext } = require(path.join(HOME, dir, 'sim/context'));
  const g = await createContext({ seed: o.seed || 7, logMax: 5000, settings: { mateOn: false, defOn: true, rulesMode: 'half', foulsOn: false, ...set, ...(o.set || {}) } });
  return g.run(`(()=>{${LIB}${body}})()`);
}
module.exports = { game, LIB, VERS, HOME };
