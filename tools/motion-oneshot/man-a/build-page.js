// build-page.js [OUT.html [trial-c1.json]] : the trial page as one file: page.html (the court), the man and his ball as trial-c1.json (or the one named) says, and the buttons of trial/trial.js (what is said in comments stays here)
// What CJ pressed is read with: node ../trial/read.js trial-c1.json DATA OUT-FOLDER (see trial/trial.js)
const fs=require('fs'),path=require('path'),T=path.join(__dirname,'../trial/'),{text,page,bare}=require(T+'men.js'),OUT=process.argv[2]||__dirname+'/trial-c1.html',c=page(__dirname+'/'+(process.argv[3]||'trial-c1.json')),R=f=>fs.readFileSync(f,'utf8');
const men='['+c.men.map((m,i)=>`Object.assign(${text(m)}, { name: 'man ${i}' })`).join(',\n')+']';
// the game's full body, if the trial asks for it ("body": true)
const S=f=>bare(R(path.join(__dirname,'../../../src',f))).replace("'use strict';",''),full=c.body?'function FullBody(THREE, { H, color }) {\n'+S('charrig.js')+S('sbody.js')+bare(R(__dirname+'/fullbody.js'))+'\n}':'const FullBody = null;';
fs.writeFileSync(OUT,R(__dirname+'/page.html').replaceAll('/*TITLE*/',()=>c.title).replace('/*TRIAL*/',()=>bare(R(T+'trial.js'))).replace('/*BODY*/',()=>full).replace('/*MEN*/',()=>men).replace('/*ID*/',()=>JSON.stringify(c.id)));console.log((fs.statSync(OUT).size/1e6).toFixed(2)+' MB');
