// what the pool holds for a guard: node pool-look.js GAME  (every recording with a defence part: how long, how fast, which way beside his chest)
global.NmMath = require(require('path').resolve(process.argv[2], 'src/newman/maths.js'));
const fs=require('fs'),p=process.argv[2]+'/src/newman/';
const src=['pool.js','pool-ball.js','arms.js','man.js'].map(f=>fs.readFileSync(p+f,'utf8')).join('\n');
const Man=new Function('module','NmMath',src+'\nreturn Man;')(undefined,global.NmMath);
const {F,NF,NP}=Man.inside; let tot={};
for(const c of Man.clips){ if(c.mir)continue; let n=0,b={still:0,side:0,fwd:0,back:0},mx={side:0,fwd:0,back:0},turn=0; for(let i=0;i<c.n;i++){const f=c.f0+i;if(Man.TAG.defence[f]<0.5)continue;n++;const x=F[f*NF+12],z=F[f*NF+13],v=Math.hypot(x,z);const k=v<0.5?'still':Math.abs(x)>Math.abs(z)?'side':z>0?'fwd':'back';b[k]++;tot[k]=(tot[k]||0)+1;if(k!=='still')mx[k]=Math.max(mx[k],v);}
 if(n)console.log(c.id.padEnd(10),'from',c.from.toFixed(1),'s',(n/60).toFixed(1),'| still',(b.still/60).toFixed(1),'side',(b.side/60).toFixed(1),'to',mx.side.toFixed(1),'fwd',(b.fwd/60).toFixed(1),'to',mx.fwd.toFixed(1),'back',(b.back/60).toFixed(1),'to',mx.back.toFixed(1)); }
console.log('all, s',Object.fromEntries(Object.entries(tot).map(([k,v])=>[k,+(v/60).toFixed(1)])),'contact tagged s',(Man.TAG.contact.reduce((a,b)=>a+b,0)/120).toFixed(1),'pool s',Man.seconds.toFixed(0));
