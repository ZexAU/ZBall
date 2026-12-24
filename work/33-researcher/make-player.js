// make-player.js GAME : player-man.js = the man of the branch motion-oneshot (man-a/man.js, 3d6ba2c) on a pool of players only (pool-players.js), with a search that asks the ball first (search33.js). His drawing, feet, joins are the branch's own
const fs=require('fs'),[,,GAME]=process.argv,R=f=>fs.readFileSync(f,'utf8');let s=R(GAME+'/tools/motion-oneshot/man-a/man.js');
const put=(a,b)=>{if(s.split(a).length!==2)throw Error(s.split(a).length-1+' times: '+a.slice(0,70));s=s.replace(a,()=>b);};
const cut=(a,b,t)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)throw Error('cut '+a);s=s.slice(0,i)+t+s.slice(j);};
put("PARTS = node ? [require('./pool.js'), require('./pool-ball.js')] : [POOL_DATA, POOL_BALL], P = { keys: PARTS[0].keys, clips: PARTS[0].clips.concat(PARTS[1].clips) }, ARMS_ = node ? (() => { try { return require('./arms.js'); } catch (e) { return null; } })() : POOL_ARMS","PARTS = [node ? require('./pool-players.js') : POOL_PLAYERS], P = PARTS[0], ARMS_ = null");
put("raw = (() => { const a = PARTS.map(p => bytesOf(p.d)), o = new Uint8Array(a[0].length + a[1].length); o.set(a[0]); o.set(a[1], a[0].length); return o; })()","raw = bytesOf(P.d)");
put("    every: 0.12, hold: 0.18,","    airOff: 0.1, wAirT: 60, wMeet: 10, holdMost: 0.8, wHold: 60, wWant: 5, wKeep: 3, wPalm: 9, wPalmV: 0.05, wOff: 1.5, wBack: 14, wTall: 6,\n    every: 0.1, hold: 0.15,");
cut("  // the tags of every moment, and of the next","  const bytes = raw","  const TAG = { defence: new Float32Array(N) }, NEXT = { defence: TAG.defence, stand: TAG.defence };\n");
cut("  const WALK = clips.map","  /* THE MAN */","  const M180 = { from: 0, land: 0, halt: 0, lift: 0 }, SET180 = [];\n");
put("clips.find(c => c.id === '127_04' && !c.mir)","clips.find(c => c.id === '06_10' && !c.mir)");put("{ c, i: 5, t: 0","{ c, i: 5, rate: 1, t: 0");
cut("  const Q = new Float32Array(NF);","  function change(m, g) {",R(__dirname+'/search33.js'));
cut("  const still = f => TAG","  function stay(","  const still = () => false;\n");
put("Math.min(m.c.n - 1.001, m.i + dt * FPS)","Math.min(m.c.n - 1.001, m.i + dt * FPS * m.rate)");
put("!m.pend && !m.mix && !low && mag > 0.6","SETS.length && !m.pend && !m.mix && !low && mag > 0.6");
put("return { make, step, pure, ahead, faces,","return { make, step, pure, ahead, faces, later, balls: { ST, TL, AGE, TO, MET, PALM, PV, LAY, FPS },");
// no stick: he keeps looking where he looked. The recorded players walk round on the spot as they dribble; that turning is taken out round the foot he stands on
put("    m.info.turn = turned / dt;","    { if (l > 0.12 || Math.hypot(m.vx, m.vz) > 1.2) m.rest = undefined; else { if (m.rest === undefined) m.rest = m.yaw; m.restK = (m.restK || 0) + clamp(clamp(wrap(m.rest - m.yaw) / 0.2, -S.restTurn, S.restTurn) - (m.restK || 0), -12 * dt, 12 * dt); swing(m, m.restK * dt); } if (m.rest === undefined) m.restK = 0; }\n    m.info.turn = turned / dt;");
put("    airOff: 0.1,","    restTurn: 2.2, airOff: 0.1,");
// the way he is asked to go counts for more, so that a straight run is made of runs and not of turns (runs.js: 2.7 to 6.5 m/s before, 4.0 to 5.4 after; player 102 himself swings about 4.2 to 5.2)
put("wBody: 0.8,","wBody: 1.5,");put("wSpin: 1,","wSpin: 4,");put("wAgain: 2,","wAgain: 1.2,");
fs.writeFileSync(__dirname+'/player-man.js','// made by make-player.js: change it there, or in search33.js\n'+s);
