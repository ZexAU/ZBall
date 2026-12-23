// same.js PAGE: the same seed twice in Node and once in Chromium. A 1v1 half-court game of two bots with both men (P.manIn 1, P.manTwo 1), then him alone on a stick. A running sum over every bit of place, speed, joints, ball.
const { open } = require('./look.js'), G = require('./drive.js'), PAGE = process.argv[2], SEC = +(process.argv[3] || 60), SEED = +(process.argv[4] || 7);
const RND = `(seed => { let s = seed; Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; })`;
const PLAY = `((mode, secs, seed) => { (${RND})(seed); const f = new Float64Array(1), u = new Uint32Array(f.buffer); let h = 2166136261, at = [], pos = [], jo = []; const add = v => { f[0] = v; h = Math.imul(h ^ u[0], 16777619); h = Math.imul(h ^ u[1], 16777619); };
  P.manIn = 1; P.manTwo = 1; P.oppBot = true;
  if (mode === 'bots') { P.manNoBall = 0; P.teamSize = 1; if (P.mateOn) mateSetOn(false, true); defSetOn(true, true); P.rulesMode = 'half'; watchSet(true); rulesStart(); }
  else { if (P.mateOn) mateSetOn(false, true); defSetOn(false, true); P.rulesMode = 'off'; P.manNoBall = 1; }
  for (const p of players) p.man = null; let x = 0, y = 0;
  for (let i = 0; i < secs * 120; i++) { if (i % 47 === 0) { x = Math.random() * 2 - 1; y = Math.random() * 2 - 1; } window.__demo.play(1, { x, y, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } });
    for (const B of [playerBody, defBody]) { const t = B.translation(); add(t.x); add(t.y); add(t.z); } const b = ballBody.translation(); add(b.x); add(b.y); add(b.z); add(pl.vx); add(pl.yaw); for (const p of players) if (p.man && p.man.J) for (const n in p.man.J) add(p.man.J[n].x + 3 * p.man.J[n].y + 7 * p.man.J[n].z);
    { const p = playerBody.translation(), d = defBody.translation(); pos.push(p.x, p.y, p.z, d.x, d.y, d.z, b.x, b.y, b.z); if (i % 6 === 0) for (const q of players) if (q.man && q.man.J) jo.push(q.man.J.wristL.x, q.man.J.ankleR.y, q.man.J.head.z); }
    if ((i + 1) % (120 * 10) === 0) at.push((h >>> 0).toString(16)); }
  return { pos, jo, clips: players.map(p => p.man && p.man.m ? p.man.m.log.slice(-40).map(e => e.to.id + e.to.mir + e.to.t).join(' ') : ''), at, pts: typeof rules !== 'undefined' && rules.box ? [rules.box.home.pts, rules.box.away.pts] : null, placed: players.map(p => p.man ? p.man.places : 0) }; })`;
module.exports = { RND, PLAY };
(async () => { for (const mode of ['bots', 'alone']) { const run = async () => { const s = await G.make({ defOn: true }); return s.run(PLAY)(mode, SEC, SEED); };
  const { b, page } = await open(); const A = await run(), B = await run(), C = await page.evaluate(`(${PLAY})(${JSON.stringify(mode)}, ${SEC}, ${SEED})`); await b.close();
  const gap = (x, y) => { let w = 0; for (let i = 0; i < Math.max(x.length, y.length); i++) w = Math.max(w, Math.abs(x[i] - y[i])); return w; }, S = r => JSON.stringify(r.at) + JSON.stringify(r.pts);
  console.log(mode, SEC + ' s, seed ' + SEED + ':', 'Node twice', S(A) === S(B) ? 'the same to the last bit' : 'DIFFERENT', '| Node against browser: places of both men and the ball', gap(A.pos, C.pos) === 0 ? 'the same to the last bit, every step' : 'apart by ' + gap(A.pos, C.pos), '; joints apart by at most', gap(A.jo, C.jo).toExponential(1), 'm; every number', S(A) === S(C) ? 'the same' : 'not the same', '; pieces chosen', JSON.stringify(A.clips) === JSON.stringify(C.clips) ? 'the same' : 'DIFFERENT', '; points', A.pts, C.pts); } })();
