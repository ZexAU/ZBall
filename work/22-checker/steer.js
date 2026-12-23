// Steers the page as a player would, with a made-up pad (stick over in 0.1 s) through the page's own stick code,
// and saves contact sheets per letter. It never reads which letter is which man.
// node steer.js <folder with node_modules/three> <out folder>
const path=require('path'),fs=require('fs'),http=require('http');const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const [T,OUT]=process.argv.slice(2),PAGE=path.join(__dirname,'../22-researcher/page');fs.mkdirSync(OUT,{recursive:true});
const srv=http.createServer((q,r)=>{const f=path.join(PAGE,q.url==='/'?'index.html':path.basename(q.url));if(!fs.existsSync(f)){r.statusCode=404;return r.end();}r.setHeader('content-type',f.endsWith('js')?'text/javascript':'text/html');r.end(fs.readFileSync(f));});
// [seconds, x, y] on the pad, camera beside him; frames from t0 to t1 every dt
const R=[0,1,0],SC={
 back:{s:[R,[1.6,-1,0]],t:[1.5,2.98],n:24}, backlate:{s:[R,[1.83,-1,0]],t:[1.75,3.2],n:24},
 ahead:{s:[R,[1.6,-1,0],[2.05,1,0]],t:[1.6,3.05],n:24}, side:{s:[R,[1.6,-1,0],[2.05,0,1]],t:[1.6,3.05],n:24},
 letgo:{s:[R,[1.6,-1,0],[2.05,0,0]],t:[1.6,3.4],n:24},
 wiggle:{s:[R,...Array.from({length:12},(_,i)=>[1.5+.4*i,0,i%2?1:-1])],t:[2.5,6],n:32},
 tap:{s:[...Array.from({length:20},(_,i)=>[1+.25*i,i%2?0:(i%4?1:-1),0])],t:[2,5.5],n:32}};
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:240,height:270}});
 p.on('pageerror',e=>console.log('ERR',e.message));
 await p.route('**/cdn.jsdelivr.net/**',r=>r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(path.join(T,'node_modules/three/build',path.basename(r.request().url())))}));
 await p.addInitScript(()=>{window.PAD=[0,0];navigator.getGamepads=()=>[{connected:true,axes:PAD,buttons:[{pressed:false}]}];});
 await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.TRIAL);
 for(const w of 'ABC')for(const[name,sc]of Object.entries(SC)){
  const url=await p.evaluate(({w,sc})=>{const T=window.TRIAL,c=document.getElementById('c');T.hold(true);T.choose(w);T.view(90,8,2.9);const N=sc.n,[a,b]=sc.t,W=c.clientWidth,H=c.clientHeight,co=8,o=document.createElement('canvas');o.width=W*co;o.height=H*Math.ceil(N/co);const g=o.getContext('2d');let k=0,cur=[0,0];
   for(let i=0;k<N;i++){const t=i/120;let j=-1;while(j+1<sc.s.length&&sc.s[j+1][0]<=t)j++;const to=j<0?[0,0]:sc.s[j].slice(1),fr=j<1?[0,0]:sc.s[j-1].slice(1),q=j<0?1:Math.min(1,(t-sc.s[j][0])/.1);window.PAD[0]=fr[0]+(to[0]-fr[0])*q;window.PAD[1]=-(fr[1]+(to[1]-fr[1])*q);
    T.tick();if(t>=a+(b-a)*k/(N-1)){T.render(1,true);const x=W*(k%co),y=H*Math.floor(k/co);g.drawImage(c,x,y,W,H);g.fillStyle='#fff';g.font='14px sans-serif';g.fillText(t.toFixed(2)+'  '+window.PAD.map(v=>v.toFixed(1)).join(','),x+6,y+16);k++;}}
   return o.toDataURL('image/jpeg',.8);},{w,sc});
  fs.writeFileSync(path.join(OUT,`${name}-${w}.jpg`),Buffer.from(url.split(',')[1],'base64'));}
 // the keys, through real key events and the page's own clock
 await p.evaluate(()=>{navigator.getGamepads=()=>[];TRIAL.view(90,8,2.9);});
 for(const w of 'ABC'){await p.keyboard.press('Digit'+(1+'ABC'.indexOf(w)));await p.evaluate(()=>TRIAL.hold(false));const z=()=>p.evaluate(()=>+TRIAL.J.pelvis.z.toFixed(2));await p.keyboard.down('KeyD');await p.waitForTimeout(2500);const a=await z();await p.keyboard.up('KeyD');await p.keyboard.down('KeyA');await p.waitForTimeout(3500);const c=await z();await p.keyboard.up('KeyA');console.log('keys',w,'right then left, z:',a,c);}
 await b.close();srv.close();})();
