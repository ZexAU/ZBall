// The Mediator's recorder for the blind checker (M94): plays seeded bot games of a build headless and writes where everyone was, 60 rows a second,
// as gzipped CSV. The files go on a branch of their own (checker-1, ...) with a README that only explains the columns: no docs, no code.
//   node mediator/checker-record.js <buildDir> <outDir> <secs> <setJSON> size:seed ...
const path=require('path'),fs=require('fs'),zlib=require('zlib');
const [dir,out,secs,set,...games]=process.argv.slice(2);
const {createContext}=require(path.resolve(dir,'sim/context'));
(async()=>{for(const gs of games){const [size,seed]=gs.split(':').map(Number);
 const g=await createContext({seed,logMax:1e5,settings:{fiveOn:size===5?1:0,mateOn:size>1,defOn:true,rulesMode:'full',gameMinutes:10}});
 const csv=g.run(`(()=>{Object.assign(P,${set});
 ${size===5?'P.fiveOn=1;fiveWatch();':`P.rulesMode='full';teamSizeSet(${size});if(!P.defOn)defSetOn(true,true);watchSet(true,true);`} __reseed();
 const D=window.__demo,pad={x:0,y:0,sprint:false,protect:false,rs:{x:0,y:0,m:0}};
 const on=players.filter(playerOn),name=p=>(p.team==='home'?'blue':'red')+(p.seat||p.id.slice(-1));
 const R=['t,clock,blue,red,ball_x,ball_y,ball_z,holder,throw_in,last_touch,'+on.map(p=>name(p)+'_x,'+name(p)+'_z,'+name(p)+'_up').join(',')];
 const f=v=>v.toFixed(3);
 while(rules.phase!=='over'&&simTime<${secs}){D.play(2,pad);const b=ballBody.translation();
  const h=ctl.state==='held'||ctl.state==='dribble'?CTX.att&&name(CTX.att):ctl.state==='mate'?CTX.off&&name(CTX.off):'';
  R.push([f(simTime),rules.game.toFixed(1),rules.box.home.pts,rules.box.away.pts,f(b.x),f(b.y),f(b.z),h||'',rules.inbound?(rules.inbound.stage==='fetch'?'fetching':rules.inbound.stage==='hold'?'held':'thrown'):'',rules.lastTouch?((rules.lastTouch==='you'||rules.lastTouch==='mate')===(roles.pl==='home')?'blue':'red'):'',...on.flatMap(p=>{const b0=p.body.translation(),q=(p.role==='help'||p.role==='spot')?p.h:p===CTX.off?mate:b0;return [f(q.x),f(q.z),f(q===b0?b0.y:0.97+(q.jy||0))]})].join(','));}
 return R.join('\\n')})()`);
 fs.writeFileSync(path.join(out,`game_${size}v${size}_${seed}.csv.gz`),zlib.gzipSync(csv)); console.log(gs,csv.split('\n').length);
}})();
