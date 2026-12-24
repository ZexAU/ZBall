// men33.js: the men by name, all driven alike: { make(at) -> m (m.ballOf the ball), step(m, {x,z,swap,low}, dt) -> J }
const G=process.env.GAME||'/home/user/game',A=G+'/tools/motion-oneshot/man-a/',fs=require('fs');const men={};
const own=n=>{delete require.cache[require.resolve(n)];return require(n);};
men.one=()=>{const Man=own('./player-man.js'),T=own('./touch.js')(Man);return{Man,Ball:T,make:a=>{const m=Man.make(a);m.last=Man.make?null:null;m.tb={air:false,side:1,T:0,age:.1,p:{x:0,y:0,z:0},v:{x:0,y:0,z:0}};const f=m.c.f0+Math.floor(m.i);m.tb.side=Man.balls.ST[f]||Man.balls.TO[f];m.stick.due=false;m.lock=true;const J=Man.step(m,{x:0,z:0},1/120);m.lock=false;m.last=J;m.ballOf=T.make(m,J);return m;},step:(m,s,dt)=>{const b=m.ballOf;if(s.swap)T.swap(b);if(b.log.length>60)b.log.splice(0,30);return m.last=T.go(b,m,s,dt);}};};
men.a6=()=>{const {load,page}=require(G+'/tools/motion-oneshot/trial/men.js');return load(page(A+'trial-a6.json').men[1]);};
men.F=()=>{const W=__dirname+'/../23-researcher/',src=fs.readFileSync(W+'man3.js','utf8');const ManOf=new Function('module','require',src+';return ManOf;')({exports:{}},require);const POOL=require(W+'pool3.js'),Man=ManOf(POOL,{own:/^(102_|[MF]\d_|06_|bp)/}),Ball=require(W+'hand.js')(Man);return{Man,Ball,make:a=>{const m=Man.make(a);m.last=Man.step(m,{x:0,z:0},1/120);const b=m.ballOf=Ball.make(m,m.last);b.o={lean:LEAN_F,wait:WAIT_F};return m;},step:(m,s,dt)=>{const b=m.ballOf;if(s.swap)Ball.swap(b);if(b.log.length>40)b.log.length=0;return m.last=Ball.go(b,m,s,dt);}};};
const LEAN_F=0,WAIT_F=1;
module.exports=n=>men[n]();
