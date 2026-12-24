// dip.js: the deepest dips of the hips while he steps with L2 held, picture by picture; the knee's bend with it.
const { game } = require('./lib'), { DRAW } = require('./drawn');
(async () => { for (const v of ['new0', 'new']) console.log(v, await game(v, DRAW + `const S=stage({far:1.3,out:8}),t0=simTime,L=[];drive(S.A,()=>{const t=simTime-t0,s=Math.floor(t/0.6)%2?-1:1;return t%1.2>1?null:{x:Math.cos(S.a)*s,z:-Math.sin(S.a)*s,k:0.6}});
 for(let i=0;i<840;i++){__demo.play(1,{...N,protect:true});if(i%2){const d=draw();L.push([simTime-t0,Math.round(d.h*100),see().v,ANIM.def.pose.gait,(ANIM.def.low||0),Math.round(d.l.y*100),Math.round(d.r.y*100)])}}
 const hist={};for(const x of L){const k=Math.floor(x[1]/5)*5;hist[k]=(hist[k]||0)+1}let k=0;for(let i=0;i<L.length;i++)if(L[i][1]<L[k][1])k=i;return JSON.stringify(hist)+' lowest at '+L.slice(Math.max(0,k-14),k+10).map(x=>x[0].toFixed(2)+':'+x[1]+'/'+x[2].toFixed(1)+'/'+x[3][0]+'/'+x[5]+','+x[6]).join('  ')`)); })();
