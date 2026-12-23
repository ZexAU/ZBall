// steer.js THREE PLAYWRIGHT OUT case...: opens the trial's page with a stepped clock, presses real keys and a fake pad, and saves sheets of pictures
const [,,THREE,PW,OUT,...ONLY]=process.argv,{chromium}=require(PW),fs=require('fs'),path=require('path');
const cases={
 stand:[[0,[]],[2.4]], runD:[[0,['w']],[1.8,['d']],[3.4]], runA:[[0,['w']],[1.8,['a']],[3.4]], runS:[[0,['w']],[1.8,['s']],[3.8]],
 sides:[[0,['d']],[.45,['a']],[.9,['d']],[1.35,['a']],[1.8,['d']],[2.25,['a']],[2.7,['d']],[3.2]],
 letgo:[[0,['w']],[1.8,[]],[3.6]], handrun:[[0,['w']],[1.6,['w'],'Space'],[3.2]], cuthand:[[0,['w']],[1.8,['a'],'Space'],[3.4]]};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
for(const [name,plan] of Object.entries(cases)){if(!ONLY.includes(name))continue;
 const p=await b.newPage({viewport:{width:480,height:440}});p.on('pageerror',e=>console.log('ERR',name,e.message));
 await p.addInitScript(()=>{let now=0,q=[];performance.now=()=>now;window.requestAnimationFrame=f=>{q.push(f);return 1};window.tick=n=>{for(let i=0;i<n;i++){now+=1000/60;const a=q;q=[];a.forEach(f=>f(now));}};});
 await p.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(THREE)}));
 await p.goto('file://'+path.resolve(__dirname,'../19-researcher/ball-trial-d.html'));await p.waitForFunction(()=>window.man,null,{polling:100});
 await p.addStyleTag({content:'h1,p{display:none}'});
 await p.evaluate(()=>tick(60));let down=[],shots=[],t=0,k=0;const end=plan[plan.length-1][0],n=24,every=end/n;let next=0;
 while(t<end-1e-6){while(k<plan.length-1&&t>=plan[k][0]-1e-6){for(const d of down)await p.keyboard.up(d);down=plan[k][1];for(const d of down)await p.keyboard.down(d);if(plan[k][2])await p.keyboard.press(plan[k][2]);k++;}
  await p.evaluate(()=>tick(1));t+=1/60;
  if(t>=next){next+=every;shots.push([t,await p.evaluate(()=>[Math.hypot(man.vx,man.vz),man.ball.air?1:0,man.ball.h]),(await p.screenshot({type:'jpeg',quality:80})).toString('base64')]);}}
 const s=await b.newPage({viewport:{width:1920,height:4*300}});
 await s.setContent('<body style="margin:0;background:#000;color:#fff;font:15px sans-serif;display:grid;grid-template-columns:repeat(8,240px)">'+shots.map(([t,i,d])=>`<div style="height:300px;overflow:hidden;position:relative"><img style="position:absolute;left:-80px;top:-10px;width:400px" src="data:image/jpeg;base64,${d}"><b style="position:absolute;left:4px;top:4px;background:#000">${t.toFixed(2)}s ${i[0].toFixed(1)}m/s ${i[1]?'air':'in hand '+i[2]}</b></div>`).join(''));
 await s.setViewportSize({width:1920,height:300*Math.ceil(shots.length/8)});await s.screenshot({path:OUT+'/'+name+'.jpg',type:'jpeg',quality:78});await s.close();await p.close();console.log(name,'ok');}
// a fake pad: stick right, then button 0
if(ONLY.includes("pad")){
const p=await b.newPage();await p.addInitScript(()=>{window.pad={connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))};navigator.getGamepads=()=>[window.pad];});
await p.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'text/javascript',body:fs.readFileSync(THREE)}));
await p.goto('file://'+path.resolve(__dirname,'../19-researcher/ball-trial-d.html'));await p.waitForFunction(()=>window.man&&man.t>1,null,{timeout:60000,polling:100});
const st=()=>p.evaluate(()=>({t:man.t,x:man.x,z:man.z,v:Math.hypot(man.vx,man.vz),h:man.ball.h,want:man.ball.want}));
console.log('pad rest',await st());await p.evaluate(()=>{pad.axes[0]=1});await p.waitForTimeout(2500);console.log('pad right',await st());
await p.evaluate(()=>{pad.buttons[0].pressed=true});await p.waitForTimeout(400);await p.evaluate(()=>{pad.buttons[0].pressed=false});await p.waitForTimeout(2500);console.log('pad A',await st());
}await b.close();})();
