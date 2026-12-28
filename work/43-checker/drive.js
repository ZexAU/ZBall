// drive.js: my own driver, written before the researcher's scripts were opened. Runs F on my own stick, my own measures.
// GAME=<motion-oneshot checkout> NODE_PATH=<three 0.170> node drive.js [minutes] [seed]
const W=__dirname+'/../';
const F=require(W+'33-researcher/men33.js')('F'),DT=1/120;
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
// wild stick: a new wish every 0.1 to 2 s: nothing, full, half, any way, sometimes a hand change
const wild=seed=>{const r=rng(seed);let left=0,s={x:0,z:0};return()=>{let swap=false;if((left-=DT)<=0){left=.1+1.9*r()*r();const k=r(),a=r()*2*Math.PI,m=k<.15?0:k<.35?.5:1;s={x:m*Math.sin(a),z:m*Math.cos(a)};swap=r()<.2;}return{x:s.x,z:s.z,swap};};};
const d=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
if(require.main===module){
 const min=+process.argv[2]||10,seed=+process.argv[3]||1;
 let m=F.make({x:0,z:0,yaw:0}),st=wild(seed),n=min*60*120;
 {const J=F.step(m,{x:0,z:0},DT);console.log('joints',Object.keys(J).join(' '));console.log('m',Object.keys(m).join(' '));console.log('ball',Object.keys(m.ballOf).join(' '));}
 let lost=0,far=0,ref={},mx={},low=9,headlow=9,back=0,knee=0,lost2=[];const T0=Date.now();
 for(let i=0;i<n;i++){const J=F.step(m,st(),DT),b=m.ballOf;
  for(const[k,a,c]of[['foreL','elbowL','wristL'],['foreR','elbowR','wristR'],['upL','shL','elbowL'],['upR','shR','elbowR'],['shinL','kneeL','ankleL'],['shinR','kneeR','ankleR'],['thighL','hipL','kneeL'],['thighR','hipR','kneeR']]){const L=d(J[a],J[c]);(mx[k]=mx[k]||[]).push(L);}
  const up=(J.neck.y-J.pelvis.y)/d(J.neck,J.pelvis);back=Math.max(back,Math.acos(Math.max(-1,Math.min(1,up)))*57.3);
  const p=J.pelvis,bx=Math.hypot(b.x-p.x,b.z-p.z);
  if(bx>2){if(!far)far=i;if(i-far>5*120){lost++;lost2.push((i/7200).toFixed(1));m=F.make({x:0,z:0,yaw:0});far=0;}}else far=0;
  if(!Number.isFinite(p.x)){console.log('NaN at',i);break;}
 }
 console.log(min,'min seed',seed,'ran in',((Date.now()-T0)/1000).toFixed(0),'s; ball over 2 m for 5 s on end:',lost,lost2.join(' '),'; back worst tilt',back.toFixed(0));
 for(const k in mx){const a=Float64Array.from(mx[k]).sort(),q=x=>(a[Math.floor(x*(a.length-1))]*100).toFixed(1);console.log(k,'cm: least',q(0),'mid',q(.5),'99%',q(.99),'99.9%',q(.999),'most',q(1));}
}
module.exports={F,wild,rng,DT,d};
