// raw-leap.js : places in the players' recordings where a joint itself leaps (speed change from one 60th to the next, m/s)
const {clips,keys,W,ix}=require('./pool19.js');const top=[],by={};
for(const c of clips){if(!c.ev||/^bp(009|031)/.test(c.id))continue;for(const k of keys){let mx=0;for(let f=1;f<c.n-1;f++){const a=c.J(f-1,k),b=c.J(f,k),d=c.J(f+1,k),l=Math.hypot(...[0,1,2].map(i=>a[i]-2*b[i]+d[i]))*60;if(l>4)top.push([+l.toFixed(1),k,c.id,f]);mx=Math.max(mx,l);}}}
const n={};for(const t of top){const q=t[2]+' '+t[1];n[q]=n[q]||[0,0];n[q][0]++;n[q][1]=Math.max(n[q][1],t[0]);}
console.log(top.length,Object.entries(n).sort((a,b)=>b[1][1]-a[1][1]).slice(0,45).map(([k,v])=>k+' x'+v[0]+' '+v[1]).join('\n'));
