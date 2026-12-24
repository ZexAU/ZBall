// stops.js: the man stands. I run at him, press L2 at some distance, and let the stick go at the same moment, a little before or after, off his line, with half a stick; or keep it. 4 s from L2.
const { game } = require('./lib');
const one = (v, c) => game(v, `const c=${JSON.stringify(c)},S=stage({far:6.5,turn:c.turn||0});let t0=null,tr=null;const T=[],W=[];
 for(let i=0;i<2000;i++){const s=see(),q=s.m,off=c.off||0,to={x:q.x+Math.cos(S.a)*off,z:q.z-Math.sin(S.a)*off};
  if(t0===null&&s.r<c.at)t0=simTime; const e=t0===null?-9:simTime-t0; if(e>4)break;
  const l2=t0!==null&&!(c.l2off&&e>c.l2off), push=c.keep||(t0===null?!(c.lag<0&&s.r<c.at+5.2*-c.lag):e<(c.lag||0));
  if(t0!==null){T.push([e,s.v]);if(i%6===0)W.push(s.v.toFixed(1))}
  __demo.play(1,{...N,...(push?dirTo(to,c.k||1):{}),protect:l2,sprint:!!c.sprint&&push&&!l2});}
 const s=see(),r=tell(T);const near=0;return{...r,v0:+T[0][1].toFixed(1),gap:+s.r.toFixed(2),W:W.slice(0,34).join(' ')}`);
(async () => {
  const L = [];
  for (const at of [4, 3.5, 3, 2.5, 2, 1.5]) L.push(['let go with L2 at ' + at, { at }]);
  for (const lag of [-0.3, -0.15, 0.1, 0.2, 0.3]) L.push(['stick let go ' + lag + ' s from L2 at 3', { at: 3, lag }]);
  for (const off of [0.3, 0.6, 1, 1.5]) for (const at of [3, 2]) L.push(['aimed ' + off + ' m beside him, at ' + at, { at, off }]);
  for (const turn of [30, 60, 90]) L.push(['from ' + turn + ' deg round him, at 3', { at: 3, turn }]);
  for (const k of [0.4, 0.7]) L.push(['half stick ' + k + ', at 2.5', { at: 2.5, k }]);
  for (const at of [4, 3]) L.push(['R2 sprint until L2 at ' + at, { at, sprint: 1 }]);
  for (const at of [4, 3, 2]) L.push(['stick kept at him, L2 at ' + at, { at, keep: 1 }]);
  for (const l2off of [0.15, 0.3]) L.push(['L2 tapped ' + l2off + ' s at 3', { at: 3, l2off }]);
  const vs = (process.argv[2] || 'old,old3,new0,new').split(',');
  for (const [n, c] of L) { console.log('\n' + n); for (const v of vs) { const r = await one(v, c); console.log('  ' + v.padEnd(5) + ` in at ${r.v0}; stands after ${r.stand} s, gap ${r.gap}; longest creep ${r.creep} s (all ${r.tot}); starts again ${r.starts}, up to ${r.peak} m/s` + (process.argv[3] ? '\n        ' + r.W : '')); } }
})();
