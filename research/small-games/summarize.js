// summarize.js [suffix]: reads results/*.json from play.js and prints, per setup (1v1/2v2, half/full), the numbers of the
// report, per team per 10-minute game unless named otherwise. suffix '' = fouls off games, '-fouls' = fouls on games.
const fs=require('fs'),dir=__dirname+'/results';const suf=process.argv[2]||'';
const files=fs.readdirSync(dir).filter(f=>f.endsWith('.json')&&(suf?f.includes(suf):!f.includes('-fouls')));
const by={};for(const f of files){const r=JSON.parse(fs.readFileSync(dir+'/'+f));if(r.meta.mins!==10)continue;const k=r.meta.size+'v'+r.meta.size+' '+r.meta.mode;(by[k]=by[k]||[]).push(r)}
const pct=(a,b)=>b?(100*a/b).toFixed(0)+'%':'-',f1=x=>isFinite(x)?x.toFixed(1):'-',f2=x=>isFinite(x)?x.toFixed(2):'-';
const med=a=>{const s=[...a].sort((x,y)=>x-y);return s.length?s[Math.floor(s.length/2)]:NaN},mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN;
const out={};
for(const k of Object.keys(by).sort()){const R=by[k];const TG=R.length*2;// team-games
 const S={};const add=(n,v)=>S[n]=(S[n]||0)+v;
 const plen=[],half=[],shots=[],touchT=[],endHow={},trans={n:0,pts:0,shots:0},cs={cs:[0,0],pu:[0,0],ot:[0,0]},near={},share=[],scores=[];
 for(const r of R){const b=r.box;scores.push(b.home.pts+'-'+b.away.pts);
  for(const t of ['home','away']){for(const key of Object.keys(b[t]))add(key,b[t][key]);}
  add('oreb_den',b.home.oreb+b.away.dreb+b.away.oreb+b.home.dreb);
  add('simTime',r.simTime);add('live',r.live);add('drib',r.drib);add('pass',r.passes.length);
  for(const p of r.tally){if(p.tally)for(const [a,v] of Object.entries(p.tally))add('dec_'+a,v)}
  // possessions: length and how they ended
  const P=r.poss.filter(p=>!p.skipped);
  for(let i=0;i<P.length;i++){const p=P[i],n=P[i+1];const end=n?n.t:r.simTime;plen.push(end-p.t);const h=n?n.how.replace(/[0-9.]+/g,'#').slice(0,40):'game over';endHow[h]=(endHow[h]||0)+1;
   // points scored in it
   const pts=n?(n[p.team]-p[p.team]):((p.team==='home'?r.box.home.pts:r.box.away.pts)-p[p.team]);
   // transition: started on a live ball (defensive rebound, steal), first shot within 6 s
   if(/defensive rebound|steal/.test(p.how)){const fs_=r.shots.find(s=>!s.ft&&s.team===p.team&&s.t>=p.t&&s.t<end);trans.n++;if(fs_&&fs_.t-p.t<=6){trans.shots++;trans.fast=(trans.fast||0)+1;trans.fpts=(trans.fpts||0)+pts}trans.pts+=pts}
   // full court: time over half way, for possessions that start in the own half
   if(r.meta.mode==='full'){const sm=r.samp.filter(s=>s[0]>=p.t&&s[0]<end);if(sm.length){const d=sm[0][6];if(sm[0][1]*d<0){const o=sm.find(s=>s[1]*d>0);if(o)half.push(o[0]-p.t)}}}
  }
  // shots, with the nearest opponent at release and the handling before it
  const H=r.handle;
  for(const s of r.shots){if(s.ft)continue;const nn=r.near.find(x=>Math.abs(x[0]-s.t)<0.01);s.near=nn?nn[1]:s.defDist;s.nearFallback=!nn;
   let j=H.findIndex(h=>Math.abs(h[0]-s.t)<0.02&&/\(shot\)/.test(h[1]));let drib=false,caught=false,tc=null;
   if(j>=0){for(let i=j-1;i>=0;i--){if(/-> dribble/.test(H[i][1]))drib=true;if(/^free -> held/.test(H[i][1])){caught=/caught it/.test(H[i][1]);tc=H[i][0];break}}}
   s.drib=drib;s.caught=caught;s.hold=tc!=null?s.t-tc:null;shots.push(s)}
  // touches
  let tin=null;for(const h of H){if(/^free -> held/.test(h[1]))tin=h[0];else if(/-> free/.test(h[1])&&tin!=null){touchT.push(h[0]-tin);tin=null}}
  // who shoots: the top shooter's share of his team's attempts
  for(const t of ['home','away']){const c={};for(const s of r.shots)if(!s.ft&&s.team===t&&s.fga!==false)c[s.player]=(c[s.player]||0)+1;const v=Object.values(c);if(v.length)share.push(Math.max(...v)/v.reduce((a,b)=>a+b,0))}
 }
 const FG=shots.filter(s=>s.fga!==false&&!s.fouled);
 const zone=s=>s.three?(s.zone==='corner3'?'3 corner':'3 above break'):s.d<1.25?'rim (<1.25 m)':s.d<3?'short (1.25-3 m)':s.d<5?'mid (3-5 m)':'long 2 (5 m-arc)';
 const Z={};for(const s of FG){const z=zone(s);Z[z]=Z[z]||[0,0];Z[z][0]++;Z[z][1]+=s.made&&!s.noBasket?1:0}
 const K={};for(const s of FG){K[s.kind]=K[s.kind]||[0,0];K[s.kind][0]++;K[s.kind][1]+=s.made&&!s.noBasket?1:0}
 const nb=d=>d==null?'?':d<0.61?'0-0.6 m (very tight)':d<1.22?'0.6-1.2 m (tight)':d<1.83?'1.2-1.8 m (open)':'1.8 m+ (wide open)';
 const N={};for(const s of FG){const z=nb(s.near);N[z]=N[z]||[0,0];N[z][0]++;N[z][1]+=s.made&&!s.noBasket?1:0}
 for(const s of FG){if(s.d<3.05||!(s.kind==='jumper'||s.kind==='set'))continue;const c=s.caught&&!s.drib?'cs':s.drib?'pu':'ot';cs[c][0]++;cs[c][1]+=s.made&&!s.noBasket?1:0}
 const blocks=FG.filter(s=>s.how==='blocked').length;
 const poss=S.poss,pg=x=>x/TG;
 const o={games:R.length,scores:scores.join(', '),gameSecs:f1(S.simTime/R.length),liveSecs:f1(S.live/R.length),
  possPerTeam:f1(pg(poss)),ptsPerTeam:f1(pg(S.pts)),ppp:f2(S.pts/poss),possLenMean:f1(mean(plen)),possLenMed:f1(med(plen)),overHalfMean:f1(mean(half)),overHalfMed:f1(med(half)),overHalfN:half.length,
  fgaPerTeam:f1(pg(S.fga)),fgPct:pct(S.fgm,S.fga),tpaShare:pct(S.tpa,S.fga),tpPct:pct(S.tpm,S.tpa),twoPct:pct(S.fgm-S.tpm,S.fga-S.tpa),
  zones:Object.fromEntries(Object.entries(Z).map(([z,[n,m]])=>[z,pct(n,FG.length)+' of shots, '+pct(m,n)+' in ('+n+')'])),
  kinds:Object.fromEntries(Object.entries(K).map(([z,[n,m]])=>[z,pct(n,FG.length)+', '+pct(m,n)+' in ('+n+')'])),
  nearest:Object.fromEntries(Object.entries(N).sort().map(([z,[n,m]])=>[z,pct(n,FG.length)+' of shots, '+pct(m,n)+' in ('+n+')'])),
  catchShoot:'C&S '+cs.cs[0]+' ('+pct(cs.cs[1],cs.cs[0])+'), pull-up '+cs.pu[0]+' ('+pct(cs.pu[1],cs.pu[0])+'), no dribble not off a catch '+cs.ot[0]+' ('+pct(cs.ot[1],cs.ot[0])+')',
  tovPerTeam:f1(pg(S.tov)),tovPct:pct(S.tov,poss),tovKinds:'steal '+f1(pg(S.tovSteal))+', out '+f1(pg(S.tovOut))+', shot clock '+f1(pg(S.tovClock))+', violation '+f1(pg(S.tovViol))+', foul '+f1(pg(S.tovFoul||0)),
  stlPerTeam:f1(pg(S.stl)),blkPerTeam:f1(blocks/TG),orebPct:pct(S.oreb,S.oreb+S.dreb),orebPerTeam:f1(pg(S.oreb)),drebPerTeam:f1(pg(S.dreb)),
  ftaPerFga:f2(S.fta/S.fga),pfPerTeam:f1(pg(S.pf)),
  passPerPoss:f2(S.pass/poss),dribPerPoss:f1(S.drib/poss),touchPerPoss:f2(touchT.length/poss),touchMean:f1(mean(touchT)),touchMed:f1(med(touchT)),
  transition:'possessions after a defensive rebound or steal '+f1(trans.n/TG)+' a team-game, '+f2(trans.pts/trans.n)+' a possession; shot within 6 s '+(trans.fast||0)+' ('+pct(trans.fast||0,trans.n)+'), scoring '+f2((trans.fpts||0)/(trans.fast||1))+' a possession',
  driveDecisions:f1(pg(S.dec_drive||0)),passDecisions:f1(pg(S.dec_pass||0)),shootDecisions:f1(pg(S.dec_shoot||0)),
  topShooterShare:share.length?pct(mean(share)*100,100):'-',ends:Object.fromEntries(Object.entries(endHow).sort((a,b)=>b[1]-a[1]).map(([h,n])=>[h,pct(n,plen.length)]))};
 out[k]=o;}
console.log(JSON.stringify(out,null,1));
fs.writeFileSync(__dirname+'/summary'+(suf||'')+'.json',JSON.stringify(out,null,1));
