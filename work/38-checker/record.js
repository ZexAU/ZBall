// record.js: plays bot games in one version of the game and writes every drawn picture of every man (joints in his own frame) to a file.
//   node record.js GAMEDIR OUT.json --size 1|2|5 --seed N --minutes M [--set k=v,..]
// Two steps a picture, drawn as frame() draws it. Reads only. Own code (the task's own tool is tools/hand-up.js; its two small helpers draw() and the skelPose hook are the same idea).
const path = require('path'), fs = require('fs'), a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i < 0 ? d : a[i + 1]; };
const dir = path.resolve(a[0]), size = +arg('--size', 2), seed = +arg('--seed', 11), pics = Math.round(+arg('--minutes', 2) * 3600), SET = {};
for (const kv of arg('--set', '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); SET[k] = +v; }
const CODE = `(() => { for (const [k, v] of Object.entries(${JSON.stringify(SET)})) (k in AP ? AP : P)[k] = v;
 const N = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, REC = new Map(), r3 = v => Math.round(v * 1e4) / 1e4; let last = null, num = 0;
 const sp = skelPose, sd = skelDraw; skelPose = f => { const r = sp(f); last = f; return r; }; skelDraw = (rig, pose) => { REC.set(rig, { f: last, J: pose.J, i: num }); sd(rig, pose); };
 let LO = {}; const lw = skelLower; skelLower = (f, k, n, T, S, t, fwd) => { const q = lw(f, k, n, T, S, t, fwd); LO[n] = [r3(T.y - S.y), r3(q.y - S.y), r3(vlen(vsub(q, T))), t ? 1 : 0]; return q; };   // where the hand would rest, where M204/M206 send it on the way down (from the shoulder, up)
 const sp2 = skelPose; skelPose = f => { LO = {}; const r = sp2(f); f.lo = LO; return r; };
 const draw = () => { const { bp, pp } = renderState(1, 1 / 60); let hp = playerHandPos(pp, player.rotation.y, bp); if (!ctl.pending) hp = reachHandMarker('you', hp); handMesh.position.set(hp.x, hp.y, hp.z); drawFinishArm(pp, player.rotation.y, hp); drawSkeletons(pp, player.rotation.y); };
 P.rulesMode = 'full'; teamSizeSet(${size}); defSetOn(true, true); watchSet(true, true);
 const out = [];
 for (num = 0; num < ${pics}; num++) {
  window.__demo.play(1, N); window.__demo.play(1, N); draw();
  const b = ballBody.translation(), lr = ctl.lastRelease, g = { s: ctl.state, p: ctl.pending ? (ctl.pending.finish || ctl.pending.kind) : '', lr: lr ? (lr.finish || lr.kind) : '', lt: lr ? r3(simTime - lr.t) : -1, ph: rules.phase, b: [r3(b.x), r3(b.y), r3(b.z)], grip: !!pl.dunkGrip, m: [] };
  players.forEach((p, i) => { const r = p.skel && REC.get(p.skel); if (!r || r.i !== num) return; const { f, J } = r, O = _v(f.x, f.feetY, f.z), o = { i, r: p.role, H: f.H, x: r3(f.x), z: r3(f.z), y: r3(f.feetY), w: r3(f.yaw), pel: r3(J.pelvis.y - f.feetY), nk: r3(J.neck.y - f.feetY), up: f.hands.up ? 1 : 0, mk: f.hands.mark || '', gn: f.hands.gone ? 1 : 0, shot: f.shAt || (f.anim && f.anim.shoW > 0) ? 1 : 0, act: f.carry ? f.carry.act : '' };
   for (const n of ['L', 'R']) { const T = f.hands[n], q = k => { const v = skelToBody(f, vsub(J[k + n], O)); return [r3(v.x), r3(v.y), r3(v.z)]; }; o[n] = { s: q('sh'), e: q('elbow'), p: q('palm'), a: q('ankle'), lo: f.lo[n] || null, t: T ? (() => { const v = skelToBody(f, vsub(T, O)); return [r3(v.x), r3(v.y), r3(v.z), T.w == null ? 1 : r3(T.w)]; })() : null }; }
   g.m.push(o); });
  out.push(JSON.stringify(g)); }
 return out.join('\\n'); })()`;
(async () => { const { createContext } = require(path.join(dir, 'sim/context')); const c = await createContext({ seed, logMax: 1e4, settings: { foulsOn: false } }); const t = c.run(CODE); fs.writeFileSync(a[1], t); console.log(path.basename(dir), size, seed, 'score', c.run('JSON.stringify(score)'), 'bytes', t.length); })().catch(e => { console.log(e.stack); process.exit(1); });
