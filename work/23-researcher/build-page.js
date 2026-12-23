// build-page.js LEANS : Trial A's page (work/11-researcher/page.html) with man3.js, pool3.js and hand.js in it, as one file, ball-trial-ef.html. LEANS: the letter (E or F) behind which the first version stands; the lot is in the conclusion.
const fs=require('fs'),R=f=>fs.readFileSync(__dirname+'/'+f,'utf8'),bare=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|[ \t;])\/\/ ?[^\n]*/gm,(m,a)=>a.trim()?a:'').replace(/\n\s*\n+/g,'\n'),first=process.argv[2];if(!/^[EF]$/.test(first))throw Error('E or F');
let p=R('../11-researcher/page.html');const put=(a,b)=>{if(p.split(a).length!==2)throw Error('not once: '+a);p=p.replace(a,()=>b);};
const CREDIT='Movement: recordings from mocap.cs.cmu.edu, from the Open Motion Project, ACCAD, The Ohio State University (CC BY 3.0), and from BallPlay-M, SkillMimic (Apache 2.0), cut and put on another body';
put('<title>Trial A</title>','<title>Ball trial E and F</title>');put('content="Trial A: a stick-drawn','content="Ball trial E and F: a stick-drawn');put("gamepad's left stick or a finger.","gamepad's left stick or a finger, and change hands with Space.");put('basketball player on a wooden court','basketball player dribbling on a wooden court');
put('<h1>Trial A</h1><p>W A S D, or the left stick</p>','<h1>Ball trial E and F</h1><p>W A S D, or the left stick<br>Change hands: Space, or A / ✕ on the pad</p><div id="which"><button data-v="E" aria-pressed="true">E</button><button data-v="F" aria-pressed="false">F</button></div><button id="hand">Change hands</button><small>'+CREDIT+'</small>');
put('padding:8px 14px 34px;','padding:8px 14px 116px;');put('min-width:210px','min-width:380px');
put('#pad i{',`#which{position:fixed;left:26px;top:104px;display:flex;gap:8px}
#which button{width:72px;height:44px;border:2px solid #f3efe6;border-radius:6px;background:transparent;color:#f3efe6;font:inherit;font-size:24px;line-height:1;cursor:pointer}
#which button[aria-pressed=true]{background:#f3efe6;color:#13262a}
#which button:focus-visible{outline:3px solid #e2672c;outline-offset:2px}
small{position:fixed;left:12px;right:12px;bottom:6px;font-weight:400;font-size:12px;color:#b9c7c4}
#hand{position:fixed;right:26px;bottom:60px;padding:22px 20px;border:0;border-radius:999px;background:#f3efe6;color:#13262a;font:inherit;touch-action:none;display:none}
@media(pointer:coarse){#hand{display:block}}
#pad i{`);
put('bottom:34px;width:132px','bottom:60px;width:132px');put('<script>/*MAN*/</script>','<script>/*MAN*/</script>\n<script>/*BALL*/</script>');
const C=R('../18-researcher/build-page.js'),m=C.match(/put\("(\/\* the stick: up the screen)","((?:[^"\\]|\\.)*)"\);/);put('/* the stick: up the screen',JSON.parse('"'+m[2]+'"'));   // the ball as Ball trial C draws it
put("e.preventDefault(); } }); addEventListener('keyup'",`e.preventDefault(); } if (e.code === 'Space') { if (!e.repeat) Ball.swap(ball); e.preventDefault(); } if ((e.code === 'KeyE' || e.code === 'KeyF') && !e.ctrlKey && !e.metaKey) choose(e.code.slice(3)); }); $('hand').onpointerdown = e => { e.preventDefault(); Ball.swap(ball); };
const O = { E: ${first==='E'?'[Ball.S.wNear, 0]':'[0, 1]'}, F: ${first==='F'?'[Ball.S.wNear, 0]':'[0, 1]'} }; let letter = 'E'; function choose(v) { letter = v; ball.o = { lean: O[v][0], wait: O[v][1] }; ball.held = null; for (const q of $('which').children) q.setAttribute('aria-pressed', q.dataset.v === v); }
for (const q of $('which').children) q.onclick = () => { choose(q.dataset.v); q.blur(); }; let held = false; addEventListener('keyup'`);
put("for (const g of navigator.getGamepads ? navigator.getGamepads() : []) if (g && g.connected) {","let press = false; for (const g of navigator.getGamepads ? navigator.getGamepads() : []) if (g && g.connected) { if (g.buttons[0] && g.buttons[0].pressed) press = true; if (g.buttons[4] && g.buttons[4].pressed && letter !== 'E') choose('E'); if (g.buttons[5] && g.buttons[5].pressed && letter !== 'F') choose('F');");
put("  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }\n","  if (press && !held) Ball.swap(ball); held = press;\n  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }\n");
put("let J = Man.step(man, { x: 0, z: 0 }, DT), P = J,","let J0 = Man.step(man, { x: 0, z: 0 }, DT); const ball = Ball.make(man, J0), at = () => ({ x: ball.x, y: ball.y, z: ball.z }); choose('E'); let J = Ball.go(ball, man, { x: 0, z: 0 }, DT), P = J, b0 = at(), b1 = b0,");
put("P = J; J = Man.step(man, s, DT);","P = J; b0 = b1; J = Ball.go(ball, man, s, DT); b1 = at();");
put("drawMan(mix(P, J, acc / DT));","drawMan(mix(P, J, acc / DT)); { const k = acc / DT; ballMesh.position.set(b0.x + (b1.x - b0.x) * k, b0.y + (b1.y - b0.y) * k, b0.z + (b1.z - b0.z) * k); ballMesh.quaternion.set(...ball.turn); }");
put("Object.assign(window, { man,","Object.assign(window, { man, ball, choose,");
p=p.replace('/*POOL*/',()=>bare(R('pool3.js'))).replace('/*MAN*/',()=>bare(R('man3.js'))+'\nconst Man = ManOf(POOL_DATA, { own: /^(102_|[MF]\\d_|06_|bp)/ });').replace('/*BALL*/',()=>bare(R('hand.js'))+'\nconst Ball = BallOf(Man);');
fs.writeFileSync(__dirname+'/ball-trial-ef.html',p);console.log((p.length/1e6).toFixed(2)+' MB');
