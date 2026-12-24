// clean.js : mends places where the recording itself leaps. A hand that points back up its own forearm or flips from one picture to the next, a knee or foot that jumps: those pictures are filled in from both sides.
// clean(c, ix): c.raw is replaced by a mended copy; returns how many pictures were filled, by joint
module.exports=(c,ix)=>{const A=Int16Array.from(c.raw),W=A.length/c.n,g=(f,k)=>[0,1,2].map(i=>A[f*W+ix[k]+i]),count={};
 const fill=(k,p,bad,grow,soft)=>{const B=new Uint8Array(c.n);let n=0;for(let f=0;f<c.n;f++)if(bad[f])for(let q=Math.max(0,f-grow);q<=Math.min(c.n-1,f+grow);q++)B[q]=1;const o=[];for(let f=0;f<c.n;f++){const a=g(f,k),b=g(f,p);o.push(a.map((v,i)=>v-b[i]));}
  const ln=o.map(v=>Math.hypot(...v)).sort((a,b)=>a-b)[c.n>>1];for(let f=0;f<c.n;f++)if(B[f]){let e=f;while(e<c.n&&B[e])e++;const a=f-1,m=e-a;for(let q=f;q<e;q++){n++;const s=(q-a)/m,w=s*s*(3-2*s),x=a<0?o[e]:o[a],y=e>=c.n?x:o[e];if(!x||!y)continue;const v=x.map((h,i)=>h*(1-w)+y[i]*w),l=Math.hypot(...v)||1,z=soft?ln/l:1;o[q]=v.map(h=>h*z);}f=e;}
  let r=o;if(soft){const G=[1,.8,.41,.135,.03];r=o.map((_,f)=>{const v=[0,0,0];for(let d=-4;d<=4;d++){const h=o[Math.max(0,Math.min(c.n-1,f+d))],w=G[Math.abs(d)];for(const i of[0,1,2])v[i]+=h[i]*w;}const l=Math.hypot(...v)||1;return v.map(h=>h*ln/l);});}
  if(n||soft)for(let f=0;f<c.n;f++){const b=g(f,p);if(soft||B[f])for(const i of[0,1,2])A[f*W+ix[k]+i]=Math.round(b[i]+r[f][i]);}if(n)count[k]=n;};
 const acc=(k,p)=>{const r=new Float32Array(c.n);for(let f=1;f<c.n-1;f++)r[f]=Math.hypot(...[0,1,2].map(i=>{const q=f=>A[f*W+ix[k]+i]-A[f*W+ix[p]+i];return q(f-1)-2*q(f)+q(f+1);}))*.06;return r;};
 for(const s of 'LR'){for(const [k,l] of[['knee',7],['ankle',14],['heel',16],['toe',16],['tiptoe',18]])fill(k+s,'hip'+s,acc(k+s,'hip'+s).map(v=>v>l?1:0),4,false);
  const a=acc('tip'+s,'wrist'+s),bad=a.map((v,f)=>{const w=g(f,'wrist'+s),e=g(f,'elbow'+s),t=g(f,'tip'+s),h=t.map((x,i)=>x-w[i]),r=w.map((x,i)=>x-e[i]);const cs=h.reduce((q,x,i)=>q+x*r[i],0)/(Math.hypot(...h)*Math.hypot(...r)||1);return v>6||cs<-0.05?1:0;});fill('tip'+s,'wrist'+s,bad,3,true);}
 c.raw=A;return count;};
