// films the researcher's page: node film-page.mjs PAGE OUTDIR k0 k1  (needs playwright-core and three@0.170.0 in the folder it is run from)
import {createRequire} from 'module';import fs from 'fs';
const req=createRequire(process.cwd()+'/x.js');const {chromium}=req('playwright-core');
const [page,out,k0,k1]=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:1080,height:520}});
p.on('pageerror',e=>console.log('E',e.message));
await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith('file:'))return r.continue();const m=u.match(/three@0\.170\.0\/(.*)$/);if(m)return r.fulfill({body:fs.readFileSync('node_modules/three/'+m[1]),contentType:'text/javascript',headers:{'access-control-allow-origin':'*'}});return r.abort();});
await p.goto('file://'+page);
await p.waitForFunction(()=>window.page&&(window.page.stop=true));
for(let k=+k0;k<=+k1;k++){
  const r=await p.evaluate(async k=>{const P=window.page;P.show=2*k;const t=[],im=[];const c=document.getElementById('c');
    let g=0;while(P.t<0.75+k*0.64/6-1/30-1e-6&&g++<2000)P.advance(1/120,true);
    for(let i=0;i<54;i++){P.advance(1/30);t.push([P.t,document.body.innerText.match(/Moment.*/)?.[0]]);im.push(c.toDataURL('image/jpeg',0.8));}
    return {t,im};},k);
  r.im.forEach((d,i)=>fs.writeFileSync(`${out}/${k}-${String(i).padStart(3,'0')}.jpg`,Buffer.from(d.split(',')[1],'base64')));
  console.log(k,JSON.stringify(r.t[0]),JSON.stringify(r.t.at(-1)));
}
await b.close();
