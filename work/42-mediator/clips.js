const W='/home/claude/lab/work/',T='/home/claude/a5/tools/motion-oneshot/',fs=require('fs');process.env.GAME='/home/claude/a5';
const JN=['shL','shR','elbowL','elbowR','wristL','wristR','tipL','tipR','hipL','hipR','kneeL','kneeR','ankleL','ankleR','pelvis','spine','mid','neck','heelL','toeL','tiptoeL','heelR','toeR','tiptoeR','head','nose'];
const {load,page}=require(T+'trial/men.js'),L=[];const add=(id,what,f)=>L.push({id,what,f});
const std=M=>({make(){this.m=M.make({x:0,z:0,yaw:0});return this;},step(s,dt){const J=M.step(this.m,s,dt),b=this.m.ballOf;return{J,m:this.m,b};}});
add('C','Ball trial C (24 Dec 01:15)',()=>{const r=require(W+'18-researcher/run.js');return{make(){this.m=r.Man.make({});this.J=r.Man.step(this.m,{x:0,z:0},1/120);this.b=r.Ball.make(this.m,this.J,-1);return this;},step(s,dt){this.J=r.Man.step(this.m,s,dt);return{J:r.Ball.step(this.b,this.m,this.J,dt),m:this.m,b:this.b};}};});
add('D','Ball trial D',()=>{const M=require(W+'19-researcher/run.js').Man;return{make(){this.m=M.make({});return this;},step(s,dt){const J=M.step(this.m,s,dt);return{J,m:this.m,b:this.m.ball?{x:this.m.ball.p[0],y:this.m.ball.p[1],z:this.m.ball.p[2]}:null};}};});
add('E','Ball trial E',()=>{const r=require(W+'23-researcher/run23.js'),B=r.need(),M=r.man();return{make(){this.m=M.make({});const J=M.step(this.m,{x:0,z:0},1/120);this.b=B.make(this.m,J,-1,{lean:B.S.wNear,wait:0});return this;},step(s,dt){return{J:B.go(this.b,this.m,s,dt),m:this.m,b:this.b};}};});
add('F','Ball trial F',()=>std(require(W+'33-researcher/men33.js')('F')));
for(const [f,n,id,w] of [['trial-a5.json','Trial A5','A5','Trial A5'],['trial-a6.json','Trial A6','A6','Trial A6'],['trial-c1.json','Way one','W1','How he carries himself, way one'],['trial-c1.json','Way two','W2','How he carries himself, way two'],['trial-a7.json','Trial A7','A7','Trial A7']])add(id,w,()=>std(load(page(T+'man-a/'+f).men.find(m=>m.name===n))));
add('J1','With the ball 1, J',()=>std(require(W+'33-researcher/men33.js')('one')));
add('G1','With the ball 1, G',()=>std(require(W+'33-researcher/men33.js')('two')));
add('N2','With the ball 2, N',()=>std(require(W+'36-researcher/men36.js')('head')));
add('Z2','With the ball 2, Z',()=>std(require(W+'36-researcher/men36.js')('both')));
const A2=()=>require(W+'20-researcher/man2.js')(require(W+'20-researcher/pool-turns.js'),{own:/^(102_|[MF]\d_)/});const nb=M=>({make(){this.m=M.make({x:0,z:0,yaw:0,ball:false});return this;},step(s,dt){return{J:M.step(this.m,s,dt),m:this.m,b:null};}});
add('A1n','Trial A, no ball',()=>nb(require(W+'18-researcher/run.js').Man));
add('A2n','Trial A2, no ball',()=>nb(A2()));
for(const n of ['Trial A3','Trial A4'])add(n.slice(-2)+'n',n+', no ball',()=>nb(load(page(T+'trial/pages/test-a3-a4.json').men.find(m=>m.name===n))));
const T2={};const want=process.argv[2]?process.argv[2].split(','):null,out={};
for(const e of L){if(want&&!want.includes(e.id))continue;try{const g=e.f().make(),F=[],DT=1/120;let cz=0,y0=null,ox,oz;const total=Math.round((1.5+1.6+45)*120);let info='';T2[e.id]=[];for(let i=0;i<total;i++){const t=i*DT,w=t>=1.0&&t<2.6?0.8:0;cz+=Math.max(-.084,Math.min(.084,w-cz));const r=g.step({x:0,z:cz},DT);if(t>=3.6&&t<43.6&&i%12===0){const c=g.m&&g.m.c;T2[e.id].push([c&&(c.id||c.clip&&c.clip.id||(c.c&&c.c.id))||Object.keys(c||{}).join('/'),r.m.yaw]);}if(t>=3.6&&t<3.6+40&&i%2===0){const J=r.J,q=[];if(ox===undefined){}F.push({p:JN.map(k=>[J[k].x,J[k].y,J[k].z]),b:r.b?[r.b.x,r.b.y,r.b.z]:null,yaw:r.m.yaw,hr:J.headR});}}
 out[e.id]={what:e.what,F};const P=F[F.length-1];console.log(e.id.padEnd(4),e.what.padEnd(34),F.length,'frames ball',!!P.b,'yaw turned',((F[F.length-1].yaw-F[0].yaw)*57.3).toFixed(0),'headR',P.hr);}catch(x){console.log(e.id,'FAILED',x.message.split('\n')[0]);}}
fs.writeFileSync('/tmp/w/clips.json',JSON.stringify(T2));

{const ids=Object.keys(out),rel=id=>out[id].F.filter((_,i)=>i%60===0).map(f=>{const r=f.p[JN.indexOf('pelvis')],c=Math.cos(-out[id].F[0].yaw),s=Math.sin(-out[id].F[0].yaw);return f.p.map(p=>{const x=p[0]-r[0],z=p[2]-r[2];return[x*c+z*s,p[1],-x*s+z*c];});});const R=Object.fromEntries(ids.map(i=>[i,rel(i)]));for(let i=0;i<ids.length;i++)for(let j=0;j<i;j++){let d=0,n=0;R[ids[i]].forEach((f,k)=>f.forEach((p,m)=>{const q=R[ids[j]][k][m];d+=Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);n++;}));if(d/n<.03)console.log('nearly the same:',ids[j],ids[i],(d/n*100).toFixed(1)+' cm');}}
