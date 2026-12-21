// checkball.js <results dir>: for each 2v2 half-court game G2's play.js wrote, shots let go within 1 s of the check ball
// (the log's "given the ball: check ball" pick-ups), threes, passes per possession; per seed and totalled.
const fs=require('fs'),dir=process.argv[2];
const rows=[];const T={g:0,fga:0,fgm:0,ck:0,ckm:0,ck3:0,ck3m:0,tpa:0,tpm:0,pass:0,poss:0,checks:0};
for(const s of (process.env.SEEDS||'1 2 3 4').split(' ').map(Number)){const r=JSON.parse(fs.readFileSync(`${dir}/2v2-half-s${s}.json`));const L=fs.readFileSync(`${dir}/2v2-half-s${s}.log`,'utf8').split('\n');
 const ck=[...new Set(L.filter(l=>/HANDLE free -> held \(given the ball: check ball/.test(l)).map(l=>parseFloat(l)))].sort((a,b)=>a-b);
 const FG=r.shots.filter(x=>!x.ft&&x.fga!==false&&!x.fouled);const o={seed:s,fga:FG.length,fgm:0,ck:0,ckm:0,ck3:0,ck3m:0,tpa:0,tpm:0,pass:r.passes.length,poss:r.box.home.poss+r.box.away.poss,checks:ck.length};
 for(const x of FG){const m=x.made&&!x.noBasket;o.fgm+=m;if(x.three){o.tpa++;o.tpm+=m}let c=null;for(const t of ck)if(t<=x.t+1e-6)c=t;else break;if(c!=null&&x.t-c<=1.0){o.ck++;o.ckm+=m;if(x.three){o.ck3++;o.ck3m+=m}}}
 rows.push(o);for(const k in T)if(k!=='g')T[k]+=o[k];T.g++}
const p=(a,b)=>b?(100*a/b).toFixed(0)+'%':'-';
const line=(n,o)=>`| ${n} | ${o.poss} | ${o.fga} | ${p(o.fgm,o.fga)} | ${o.checks} | ${o.ck} (${p(o.ck,o.fga)} of shots), ${p(o.ckm,o.ck)} in | ${o.ck3} (${p(o.ck3m,o.ck3)} in) | ${o.tpa} (${p(o.tpa,o.fga)} of shots), ${p(o.tpm,o.tpa)} in | ${(o.pass/o.poss).toFixed(2)} |`;
console.log('| Seed | Possessions | FGA | FG% | Check balls | Shots within 1 s of the check | of them threes | Threes | Passes per possession |\n|---|---|---|---|---|---|---|---|---|');
for(const o of rows)console.log(line(o.seed,o));console.log(line('**All**',T));
