// jog.js (check b): I stand in front of him, L2 held, the stick let go. He jogs, stops and goes again. How often I stop and start, how long under 0.5 m/s, how far from my place.
const { game } = require('./lib');
const one = (v, c) => game(v, `const c=${JSON.stringify(c)};const S=stage({far:c.far||1.3,out:8});const ax={x:Math.cos(S.a),z:-Math.sin(S.a)},in_={x:Math.sin(S.a),z:Math.cos(S.a)};const t0=simTime+0.3;
 drive(S.A,()=>{const t=simTime-t0;if(t<0)return null;const p=c.go+c.stop,n=Math.floor(t/p),u=t-n*p;if(u>c.go)return null;const s=c.way==='across'?(n%2?-1:1):0;const d=c.way==='in'?in_:c.way==='out'?{x:-in_.x,z:-in_.z}:{x:ax.x*s,z:ax.z*s};return{...d,k:c.k};});
 const T=[],W=[];let st=0,on=null,starts=0,stops=0,by=0,g=0,n=0,ph='',sw=0,mm=0,hip=0,mvstarts=0,mon=false,short=0,lastStart=-9;
 for(let i=0;i<120*7;i++){const s=see(),t=simTime-t0;if(ctl.state==='free')break;if(t>=0){T.push([t,s.v]);if(on===null)on=s.v>0.3;if(on&&s.v<0.05){on=false;stops++;if(t-lastStart<0.35)short++}else if(!on&&s.v>0.3){on=true;starts++;lastStart=t}
   if(!mon&&s.mv>0.3){mon=true;mvstarts++}else if(mon&&s.mv<0.05)mon=false;mm=Math.max(mm,s.mv);const G=defGuardPoint(s.m);g+=Math.hypot(G.x-s.d.x,G.z-s.d.z);n++;if(i%12===0)W.push(s.mv.toFixed(1)+'|'+s.v.toFixed(1));}
  __demo.play(1,{...N,protect:true});}
 return{...tell(T),starts,stops,short,mvstarts,mm:+mm.toFixed(1),off:+(g/n).toFixed(2),n,W:W.join(' ')};`, { seed: c.seed || 7 });
(async () => {
  const C = [];
  for (const way of ['across', 'in', 'out']) for (const k of [0.3, 0.6, 1]) for (const [go, stop] of [[0.5, 0.5], [1, 1], [0.25, 0.25]]) C.push({ way, k, go, stop });
  const vs = ['old3', 'new']; const show = process.argv[2];
  for (const c of C) for (const v of vs) { const r = await one(v, c); console.log(`${c.way} ${c.k} ${c.go}/${c.stop}`.padEnd(20) + v.padEnd(5) + `man ${r.mm} m/s, he set off ${r.mvstarts}x; I set off ${r.starts}x (steps under .35 s: ${r.short}); longest <0.5 m/s ${r.creep} s, all ${r.tot}; from my place ${r.off} m; ${(r.n / 120).toFixed(1)} s` + (show ? '\n   ' + r.W : '')); }
})();
