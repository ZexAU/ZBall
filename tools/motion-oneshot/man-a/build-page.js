// build-page.js: pool.js and man.js put into page.html, as one file: trial-a4.html (what is said in comments stays here)
const fs=require('fs'),OUT=process.argv[2]||__dirname+'/trial-a4.html',R=f=>fs.readFileSync(__dirname+'/'+f,'utf8'),bare=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|[ \t;])\/\/ ?[^\n]*/gm,(m,a)=>a.trim()?a:'').replace(/\n\s*\n+/g,'\n');
fs.writeFileSync(OUT,R('page.html').replace('/*POOL*/',()=>bare(R('pool.js'))).replace('/*MAN*/',()=>bare(R('man.js'))));console.log((fs.statSync(OUT).size/1e6).toFixed(2)+' MB');
