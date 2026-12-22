// spot.js: node tools/motion-oneshot/spot.js : a TRIAL for CJ's question of 23 Dec 04:01 ("is there a program we can use to check expected results ... or something else"). Not a check, no marks.
// Nobody picks what to look at: about 80 plain facts of the whole body are taken from the real player and from our man on the same path, and put in order of how surely they give our man away.
// --steered: the real player under the stick (real-man.js, M190) in our man's place, on the jogs only.
// strength: the middle difference over how much it differs from clip to clip. Known faults: a foot that points straight down has no turn, so "foot turns about" is a false alarm in the jog; hands and elbows also differ because
// the real player has a ball and our man has none.
'use strict';
const D='./',T=require(D+'real-tracks.js'),M=require(D+'real-measure.js'),S=require(D+'steer.js'),deg=57.3;
const WHO=process.argv.includes('--steered')?require(D+'real-man.js'):null;
// every part of the body, nothing picked: which way it points (turn, up/down), and every joint's place; for each the middle, how much it varies, and how much of his path's turning it copies
const SEG={head:['head','nose'],neck:['neck','head'],trunk:['pelvis','neck'],shoulders:['shR','shL'],hips:['hipR','hipL'],...Object.fromEntries(['L','R'].flatMap(s=>[['upperarm'+s,['sh'+s,'elbow'+s]],['forearm'+s,['elbow'+s,'wrist'+s]],['thigh'+s,['hip'+s,'knee'+s]],['shin'+s,['knee'+s,'ankle'+s]],['foot'+s,['heel'+s,'toe'+s]]]))};
const JO=['head','neck','pelvis',...['L','R'].flatMap(s=>['elbow','palm','knee','ankle'].map(k=>k+s))];
function feats(t){const n=t.length,x=M.line(t.map(J=>J.pelvis.x),.22),z=M.line(t.map(J=>J.pelvis.z),.22),dir=M.unwrap(x.map((_,i)=>{const u=Math.max(0,i-8),v=Math.min(n-1,i+8);return Math.atan2(x[v]-x[u],z[v]-z[u])}));const f={},a=6,b=n-6,sd=v=>{const m=M.mean(v);return Math.sqrt(M.mean(v.map(q=>(q-m)**2)))};
const pr=dir.slice(a,b),pm=M.mean(pr),pv=M.mean(pr.map(q=>(q-pm)**2));
for(const s in SEG){const [p,q]=SEG[s];const yaw=M.unwrap(t.map(J=>Math.atan2(J[q].x-J[p].x,J[q].z-J[p].z))),pit=t.map(J=>Math.atan2(J[q].y-J[p].y,Math.hypot(J[q].x-J[p].x,J[q].z-J[p].z))*deg);
 if(/head|shoulders|hips|foot/.test(s)){const y=M.smooth(yaw,.3).slice(a,b),m=M.mean(y);if(Math.sqrt(pv)*deg>5)f[s+': share of his path\'s turning it follows']=M.mean(y.map((v,i)=>(v-m)*(pr[i]-pm)))/pv;f[s+': turns about while he goes']=sd(yaw.map((v,i)=>M.wrap(v-dir[i])*deg).slice(a,b));}
 f[s+': tilt, middle']=M.mean(pit.slice(a,b));f[s+': tilt, how much it varies']=sd(pit.slice(a,b));}
for(const j of JO){const y=t.map(J=>J[j].y*100).slice(a,b);f[j+': height, middle']=M.mean(y);f[j+': height, how much it varies']=sd(y);const c=s=>t.map((J,i)=>((J[j].x-J.pelvis.x)*(s?Math.cos(dir[i]):Math.sin(dir[i]))-(s?1:-1)*(J[j].z-J.pelvis.z)*(s?Math.sin(dir[i]):Math.cos(dir[i])))*100).slice(a,b);if(j!='pelvis'){f[j+': front to back, varies']=sd(c(0));f[j+': side to side, varies']=sd(c(1));}}
return f}
const run=(ids,name)=>{const P=[];for(const id of ids){const t=T.clip(id),o=WHO?S.track(S.follow(t,{path:.75}),t.length,WHO):S.track(S.follow(t,{}),t.length);P.push([feats(t),feats(o),id])}
const out=[];for(const k in P[0][0]){const d=P.filter(p=>k in p[0]&&k in p[1]).map(p=>p[1][k]-p[0][k]),r=P.map(p=>p[0][k]).filter(x=>x!==undefined),o=P.map(p=>p[1][k]).filter(x=>x!==undefined);if(d.length<4)continue;const m=M.mean(d),s=Math.sqrt(M.mean(d.map(q=>(q-m)**2)))||1e-6;const wrong=d.filter(q=>Math.sign(q)==Math.sign(m)).length;out.push({k,r:M.mean(r),o:M.mean(o),e:Math.abs(m)/(s+0.05*Math.abs(M.mean(r))+1e-3),w:wrong+'/'+d.length})}
out.sort((a,b)=>b.e-a.e);console.log('\n'+name+' ('+ids.length+' clips, '+out.length+' things compared)');out.slice(0,14).forEach((q,i)=>console.log(String(i+1).padStart(3),q.k.padEnd(52),'real',q.r.toFixed(2).padStart(7),'ours',q.o.toFixed(2).padStart(7),' same way in',q.w,' strength',q.e.toFixed(1)));
out.forEach((q,i)=>{if(/^head: (share|turns)/.test(q.k))console.log('   -> place '+(i+1)+': '+q.k,'real',q.r.toFixed(2),'ours',q.o.toFixed(2),q.w,q.e.toFixed(1))})};
if(!WHO)run(['102_16','102_14','102_13','102_17'],'FEINT AND GO');
if(!WHO)run(['102_16','102_14','102_13','102_17','102_03','102_04','102_33','102_06','102_07','102_02','102_01','102_08'],'EVERY TURN AND FEINT');
run(['16_35','16_36','09_01','09_04','09_07','143_01'],'JOG');
if(WHO)run(['16_35','16_36','09_01','16_45','16_46'],'THE FIVE CLIPS HE IS MADE OF');
