// build-page.js [OUT.html] : the trial page as one file: page.html (the court), the man and his ball as trial-a5.json names them, and the buttons of trial/trial.js (what is said in comments stays here)
// What CJ pressed is read with: node ../trial/read.js trial-a5.json DATA OUT-FOLDER (see trial/trial.js)
const fs=require('fs'),path=require('path'),T=path.join(__dirname,'../trial/'),{text,page,bare}=require(T+'men.js'),OUT=process.argv[2]||__dirname+'/trial-a5.html',c=page(__dirname+'/trial-a5.json'),R=f=>fs.readFileSync(f,'utf8');
const men='['+c.men.map((m,i)=>`Object.assign(${text(m)}, { name: 'man ${i}' })`).join(',\n')+']';
fs.writeFileSync(OUT,R(__dirname+'/page.html').replace('/*TRIAL*/',()=>bare(R(T+'trial.js'))).replace('/*MEN*/',()=>men).replace('/*ID*/',()=>JSON.stringify(c.id)));console.log((fs.statSync(OUT).size/1e6).toFixed(2)+' MB');
