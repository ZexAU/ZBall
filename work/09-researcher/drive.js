// Topic 09. The scene of mediator/checks/new-guard.js (same words, same order of steps) played once per variant, unpaired, with
// more written down: how each spell ends, several meanings of "past him", and (TRACE) every step. Runs in a copy of the game: GAME=<path>.
// PAIRED: "variants":{"name":{"set":{},"flags":{},"bd":0,"way":"near","wait":0.5,"sprint":1}} - the base is played once to find the catches; each is then played again
// up to 0.5 s before the ball is his, where the variant is switched on (tuning values, flags read by patches.js, whose guard, which way he goes). So every variant starts from the same moment.
// node drive.js '{"seeds":[931],"bd":1,"way":"far","wait":0.25,"set":{},"patch":["name"],"until":200,"spot":"wing","run":"in","sprint":1,"trace":0}'
'use strict';
const path = require('path'), fs = require('fs'), GAME = process.env.GAME || '/home/user/game';
const { createContext, loadLibs } = require(path.join(GAME, 'sim/context')), vm = require('vm');
const PATCH = require('./patches.js');
const o = { seeds: [931, 932, 933], bd: 1, way: 'far', wait: 0.25, set: {}, patch: [], until: 200, spot: 'wing', run: 'in', sprint: 1, trace: 0, ...JSON.parse(process.argv[2] || '{}') };
async function patched() {
  const L = await loadLibs(), by = {};
  for (const n of o.patch) for (const [f, a, b] of PATCH[n]) (by[f] = by[f] || []).push([a, b, n]);
  for (const f in by) { const file = path.join(GAME, 'src', f + '.js'); let s = fs.readFileSync(file, 'utf8');
    for (const [a, b, n] of by[f]) { if (s.split(a).length !== 2) throw new Error('patch ' + n + ' fits ' + (s.split(a).length - 1) + ' times'); s = s.replace(a, () => b); }
    L.scripts.set(file, new vm.Script(s, { filename: file })); }
}
async function play(seed, F = null, until = o.until) {
  const g = await createContext({ seed, logMax: 1e5, settings: { mateOn: true, defOn: true, rulesMode: 'half', gameMinutes: 12, explore: 0, oppIQ: 100, foulsOn: false, ...o.set } });
  g.ctx.__o = { ...o, until }; g.ctx.__flip = F; g.ctx.__F = {};
  return JSON.parse(g.run(`(()=>{const O=__o;teamSizeSet(2);if(!P.defOn)defSetOn(true,true);watchSet(true,true);const me=players.find(p=>p.id==='home1');me.ctrl='pad';const A1=players.find(p=>p.id==='away1');A1.botDefends=!!O.bd;__reseed();
const N={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}},out=[];let c=null,had=false,chk=true,n=0,side=1,arrived=0;const r3=x=>+(+x).toFixed(3);
while(rules.phase!=='over'&&simTime<O.until){if(__flip&&simTime>=__flip.t){const f=__flip;__flip=null;Object.assign(P,f.set||{});Object.assign(__F,f.flags||{});if('bd' in f)A1.botDefends=!!f.bd;for(const k of ['way','wait','sprint','trace','fix','bendAt'])if(k in f)O[k]=f[k];}
n++;const live=rules.phase==='live',hold=ctl.state==='held'||ctl.state==='dribble';let pad=N;if(!live)chk=true;
 const mine=CTX.att===me&&live&&hold;const p=fivePos(me),H=goalFor(p.x);
 if(mine&&!had){const d=defBody.translation();side=((d.x-p.x)*(H.z-p.z)-(d.z-p.z)*(H.x-p.x))>0?-1:1;
   const hx=H.x-p.x,hz=H.z-p.z,h=Math.hypot(hx,hz),lat=((d.x-p.x)*hz-(d.z-p.z)*hx)/h;
   c={seed:${seed},t:r3(simTime),g:CTX.dfn.id,chk,h0:r3(h),gd0:r3(Math.hypot(d.x-p.x,d.z-p.z)),fwd0:r3(((d.x-p.x)*hx+(d.z-p.z)*hz)/h),lat0:r3(lat),man0:r3(Math.hypot(pl.vx,pl.vz)),mlat0:r3((pl.vx*hz-pl.vz*hx)/h),mfwd0:r3((pl.vx*hx+pl.vz*hz)/h),gv0:r3(Math.hypot(def.vx,def.vz)),gvto0:r3(-(def.vx*(d.x-p.x)+def.vz*(d.z-p.z))/(Math.hypot(d.x-p.x,d.z-p.z)||1)),row:[],end:null,why:null};out.push(c);}
 had=mine;
 if(mine&&O.fix&&!c.chk&&!c.fixed&&simTime-c.t>=O.fix.at){c.fixed=1;def.rp=null;def.plantT=0;def.vx=def.vz=0;def.input=null;   // the guard put still (and on his place) at that moment, by hand
  if(O.fix.place){const G=defGuardPoint({x:p.x,z:p.z}),y=defBody.translation().y;defBody.setTranslation({x:G.x,y,z:G.z},true);defBody.setNextKinematicTranslation({x:G.x,y,z:G.z});def.yaw=Math.atan2(p.x-G.x,p.z-G.z);def.stance='square';if(O.fix.v){const l=Math.hypot(p.x-G.x,p.z-G.z);def.vx=(p.x-G.x)/l*O.fix.v;def.vz=(p.z-G.z)/l*O.fix.v;}   /* v: coming out at the man at that speed, m/s */}}
 if(mine){const t=simTime-c.t,hx=H.x-p.x,hz=H.z-p.z,h=Math.hypot(hx,hz);
  if(c.chk){if(t>0.3&&n%50===0)pad={...N,pass:true};}
  else{if(t>O.wait){const d=defBody.translation(),near=Math.hypot(d.x-p.x,d.z-p.z)<(O.bendAt||2.2)&&((d.x-p.x)*hx+(d.z-p.z)*hz)>0;const a=O.way==='straight'?0:near?0.9*side*(O.way==='near'?-1:1):0;if(near&&O.way!=='straight')c.bent=1;const ux=(hx*Math.cos(a)-hz*Math.sin(a)),uz=(hx*Math.sin(a)+hz*Math.cos(a));pad={...N,...botStick(ux,uz),sprint:!!O.sprint};if(h<2.6)pad={...pad,rs:{x:0,y:(t%0.8)<0.4?1:0,m:(t%0.8)<0.4?1:0}};}}
 } else if(live&&CTX.off===me){chk=false;const b=fivePos(CTX.att);const s=b.z>H.z?-1:1,m=b.x>H.x?1:-1;
  // where he waits for the ball. wing: as the check. top: 7 m straight out. run "in": as the check (he asks on the way). "set": he asks only once he stands. "cross": runs to and fro past the spot, asks at full run
  const out=H.x>0?-1:1;let tx=H.x+m*5.2,tz=H.z+s*4.6;if(O.spot==='top'){const e=b.z>H.z?-1:1;tx=H.x+out*7;tz=H.z+e*1.2;if(!${/* half court axis found at run time */ 0}&&Math.abs(H.x)<Math.abs(H.z)){tx=H.x+m*1.2;tz=H.z+(H.z>0?-1:1)*7;}}
  else if(O.spot==='corner'){tx=H.x+m*6.2;tz=H.z+(H.z>0?-1:1)*0.8;}
  else if(O.spot==='wing'){}
  if(O.run==='cross'){const L=Math.floor(simTime/1.6)%2?1:-1;const rx=tx-H.x,rz=tz-H.z,l=Math.hypot(rx,rz);tx+=-rz/l*2.2*L;tz+=rx/l*2.2*L;}
  const dx=tx-p.x,dz=tz-p.z,far=Math.hypot(dx,dz)>0.6;arrived=far?0:arrived+1;pad=far?{...N,...botStick(dx,dz)}:N;const ask=O.run==='set'?arrived>50:true;if(n%90===0&&ask&&hold&&Math.hypot(b.x-p.x,b.z-p.z)>3.5)requestPass('chest');} else if(live)chk=false;
 window.__demo.play(1,pad);
 if(c&&!c.chk&&!c.fin){const q=playerBody.translation(),d=defBody.translation(),t=simTime-c.t;const sc=(rules.pts||rules.points||rules.score);
  if(!c.end&&(CTX.att!==me||CTX.dfn.id!==c.g||!(ctl.state==='held'||ctl.state==='dribble')||t>2.5+O.wait)){c.end=r3(t);c.why=t>2.5+O.wait?'time':CTX.att!==me?'other man has it ('+CTX.att.id+')':CTX.dfn.id!==c.g?'change of guard ('+CTX.dfn.id+')':ctl.pending?'shot '+(ctl.pending.finish||ctl.pending.kind):'ball '+ctl.state;c.lines=__log.lines().slice(-14);c.how=(c.lines.filter(l=>/HANDLE .*-> free/.test(l)).pop()||'').replace(/^.*-> free/,'').trim();}
  if(!c.end){const hx=H.x-q.x,hz=H.z-q.z,h=Math.hypot(hx,hz);
   c.row.push([r3(t),r3(h),r3(((d.x-q.x)*hx+(d.z-q.z)*hz)/h),r3(((d.x-q.x)*hz-(d.z-q.z)*hx)/h),r3(Math.hypot(d.x-q.x,d.z-q.z)),r3(Math.hypot(H.x-d.x,H.z-d.z)),r3(Math.hypot(def.vx,def.vz)),r3(Math.hypot(pl.vx,pl.vz)),ctl.state[0],def.rp?def.rp.phase[0]:'-',pl.rp?pl.rp.phase[0]:'-',def.stance==='open'?'o':'s']);
   if(O.trace){const b=CTX.dfn.bot&&CTX.dfn.botDefends?CTX.dfn.bot:null,s=b?b.hist[0]:defSeen();(c.tr=c.tr||[]).push({t:r3(t),mx:r3(q.x),mz:r3(q.z),mvx:r3(pl.vx),mvz:r3(pl.vz),gx:r3(d.x),gz:r3(d.z),gvx:r3(def.vx),gvz:r3(def.vz),seenAge:s?r3(simTime-s.t):null,sx:s&&r3(s.x),sz:s&&r3(s.z),svx:s&&r3(s.vx||0),svz:s&&r3(s.vz||0),held:s&&s.held,st:ctl.state,wx:r3(def.wantX||0),wz:r3(def.wantZ||0),plant:def.rp?{ph:def.rp.phase,ang:r3(def.rp.ang),dur:r3(def.rp.dur),t:r3(def.rp.t),k:def.rp.kind}:null,mph:pl.rp?pl.rp.phase:null,stance:def.stance,yaw:r3(def.yaw),cap:r3(def.cap||0),D:window.__dbg||null,hx:H.x,hz:H.z});}
  }
  if(t>4||rules.phase!=='live'){c.fin=1;}}
}
return JSON.stringify(out);})()`)).filter(c => !c.chk);
}
// Meanings of "past him". open: as the check (rim nearer than 3.5 m and the guard less than 0.15 m ahead of the man, along his line to the rim)
function judge(c) {
  const R = c.row; if (!R.length) return {};
  const open = R.some(q => q[1] < 3.5 && q[2] < 0.15), behind = R.some(q => q[2] < 0), last = R[R.length - 1];
  const past = R.some(q => q[1] > 1.2 && q[5] > q[1] + 0.3);                       // the guard's body 0.3 m further from the rim than the man's, before the rim itself makes that meaningless
  const clear = R.some(q => q[1] < 3.5 && q[1] > 1.2 && q[5] > q[1] + 0.3 && q[4] > 0.8);   // and not against him
  return { open, behind, past, clear, minRim: Math.min(...R.map(q => q[1])), endRim: last[1] };
}
const AT = [0, .1, .2, .3, .4, .5, .6, .8, 1];
function finish(c) { Object.assign(c, judge(c)); const at = t => { const q = c.row.find(q => q[0] >= t - 1e-6); return q ? q.slice(1) : null; }; c.at = Object.fromEntries(AT.map(t => [t, at(t)])); c.n = c.row.length; if (!o.rows) delete c.row; if (!o.lines) delete c.lines; return c; }
(async () => { await patched(); for (const s of o.seeds) { try {
  // the catches are the same for every way he goes: up to the switch he always goes far
  const C = (await play(s)).filter(c => c.row.length > 10);
  if (!o.variants) { for (const c of C) console.log(JSON.stringify(finish(c))); continue; }
  for (const c of C.filter(c => c.t > 1 && c.t < o.until - 1 && (!o.only || Math.abs(c.t - o.only) < 0.1))) for (const [name, v] of Object.entries(o.variants)) {
    const b = (await play(s, { t: c.t - 0.5, ...(o.base || {}), ...v }, c.t + 4.2)).filter(b => Math.abs(b.t - c.t) < 0.05)[0];
    console.log(JSON.stringify(b && b.row.length ? { v: name, id: s + '@' + c.t, ...finish(b) } : { v: name, id: s + '@' + c.t, none: 1 })); }
} catch (e) { console.log(JSON.stringify({ err: String(e.stack).slice(0, 600) })); } } })();
