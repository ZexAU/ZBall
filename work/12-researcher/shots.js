// shots.js: node shots.js STICK t0 t1 n OUT.png : the page itself, steered by a scripted stick, n pictures; also prints what a picture costs. THREE_FILE, PLAYWRIGHT point at the libraries
'use strict';
const fs=require('fs'),{chromium}=require(process.env.PLAYWRIGHT||'playwright'),{S,at}=require('./sticks.js'),[,,name,t0,t1,n,out]=process.argv;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage({viewport:{width:360,height:420}});p.on('pageerror',e=>console.log('page error',e.message));
 await p.route(/^https:/,r=>/three/.test(r.request().url())?r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(process.env.THREE_FILE)}):r.abort());await p.goto('file://'+__dirname+'/trial-b.html');await p.waitForFunction(()=>window.TRIAL);
 const L=S[name].L,shots=[];await p.evaluate(()=>{TRIAL.hold(true);TRIAL.man.reset();});let i=0;const pics=[];for(let k=0;k<+n;k++){const T=Math.round((+t0+(t1-t0)*k/(n-1))*120),s=[];for(;i<T;i++)s.push(at(L,i/120));pics.push(await p.evaluate(s=>{for(const x of s)TRIAL.tick(x);TRIAL.render(1,true);return document.getElementById('c').toDataURL('image/jpeg',.85);},s));}
 fs.writeFileSync(out+'.json',JSON.stringify(pics));
 console.log(await p.evaluate(()=>{const t=performance.now();let w=0;const n=2400;for(let i=0;i<n;i++){const a=performance.now();TRIAL.man.step({x:Math.floor(i/60)%2?1:-1,z:0});w=Math.max(w,performance.now()-a);}return{msPer120thOfASecond:(performance.now()-t)/n,worst:w,heapMB:performance.memory&&performance.memory.usedJSHeapSize/1e6};}));await b.close();
 require('child_process').execFileSync('python3',['-c',`import json,base64,io,sys
from PIL import Image
P=[Image.open(io.BytesIO(base64.b64decode(p.split(',')[1]))) for p in json.load(open(sys.argv[1]))];c=min(6,len(P));w,h=P[0].size
im=Image.new('RGB',(w*c,h*((len(P)+c-1)//c)))
for i,p in enumerate(P): im.paste(p,(i%c*w,i//c*h))
im.save(sys.argv[2],quality=85)`,out+'.json',out]);fs.unlinkSync(out+'.json');})();
