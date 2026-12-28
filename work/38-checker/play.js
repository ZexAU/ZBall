// play.js: scenes.js in Node: what his arms do, in numbers. node play.js GAMEDIR
const path = require('path'), dir = path.resolve(process.argv[2]), SC = require('./scenes.js'), LIST = [];
for (const body of ['small', 'usual', 'long']) for (const [r, deg] of [[9, 30], [9, -30], [9, 0], [8, 65], [8, -65]]) for (const d of [2.2, 2.7, 3.2]) LIST.push(['layup', { r, deg, d, h: 8, body, after: 'still' }]);
for (const h of [1, 2, 4, 16, 30, 60]) LIST.push(['layup', { r: 9, deg: 30, d: 2.7, h, after: 'still' }]);
for (const after of ['run', 'again']) for (const sprint of [0, 1]) LIST.push(['layup', { r: 9, deg: 30, d: 2.7, h: 8, sprint: 0, after, k: sprint ? 1 : 0.6 }]);
for (const m of [0.5, 0.8]) LIST.push(['layup', { r: 9, deg: 30, d: 2.7, h: 8, m, after: 'still' }]);
LIST.push(['layup', { r: 9, deg: 10, d: 3.6, h: 10, dunk: 1, sprint: 1, after: 'still' }], ['layup', { r: 9, deg: 40, d: 3.6, h: 10, dunk: 1, sprint: 1, after: 'run' }]);
for (const btn of ['pass', 'bounce', 'lob']) for (const run of [0, 1]) for (const h of [1, 12]) LIST.push(['pass', { btn, run, h }]);
for (const run of [0, 1]) for (const h of [1, 2, 3, 4, 6, 8, 10, 14, 40]) LIST.push(['tap', { h, run }]);
for (const body of ['small', 'long']) for (const h of [3, 6, 40]) LIST.push(['tap', { h, body }]);
LIST.push(['tap', { h: 3, n: 6, gap: 3 }], ['tap', { h: 3, n: 6, gap: 6 }], ['tap', { h: 8, n: 5, gap: 5 }], ['tap', { h: 2, n: 8, gap: 1 }], ['tap', { h: 40, jump: 1 }], ['tap', { h: 6, jump: 1 }], ['tap', { h: 20, m: 0.5 }]);
if (process.argv[3]) LIST.length = 0; if (process.argv[3] === 'shot') for (const walk of [0, 1]) for (const h of [10, 20, 30, 36, 40, 44, 48, 52, 56, 60, 70, 90, 140]) LIST.push(['shot', { h, walk }]);
const CODE = (kind, o) => `(() => { ${SC} BODY(${JSON.stringify(o.body)}); let last = null; const sp = skelPose, sd = skelDraw; let R = null; skelPose = f => { const r = sp(f); last = { f, J: r.J }; return r; }; skelDraw = (rig, pose) => { if (rig === A1.skel || rig === (CTX.me || {}).skel) R = last; sd(rig, pose); };
 const draw = () => { const { bp, pp } = renderState(1, 1 / 60); let hp = playerHandPos(pp, player.rotation.y, bp); if (!ctl.pending) hp = reachHandMarker('you', hp); handMesh.position.set(hp.x, hp.y, hp.z); drawFinishArm(pp, player.rotation.y, hp); drawSkeletons(pp, player.rotation.y); };
 // his man is the one with ctrl 'pad'
 const him = () => players.find(p => p.ctrl === 'pad'); skelDraw = (rig, pose) => { const h = him(); if (h && h.skel === rig) R = last; sd(rig, pose); };
 const it = SCN.${kind}(${JSON.stringify(o)}), out = []; let q; while (!(q = it.next()).done && out.length < 900) { const pad = q.value; window.__demo.play(1, pad); window.__demo.play(1, { ...pad, jump: false, pass: false, lob: false, bounce: false }); draw(); if (!R) continue; const { f, J } = R, O = _v(f.x, f.feetY, f.z), e = { s: ctl.state, p: ctl.pending ? ctl.pending.finish || ctl.pending.kind : '', lr: ctl.lastRelease ? ctl.lastRelease.finish || ctl.lastRelease.kind : '', y: f.feetY, air: f.air, mk: f.hands.mark || '', up: !!f.hands.up, pel: J.pelvis.y - f.feetY }; for (const n of ['L', 'R']) { const b = skelToBody(f, vsub(J['palm' + n], O)); e[n] = { over: (J['sh' + n].y - J.neck.y) * 100, p: [b.x, b.y, b.z], rel: (J['palm' + n].y - J['sh' + n].y) * 100, t: !!f.hands[n] }; } out.push(e); }
 return JSON.stringify(out); })()`;
(async () => { const { createContext } = require(path.join(dir, 'sim/context')); const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) * 100;
 for (const [kind, o] of LIST) { const c = await createContext({ seed: 7, logMax: 1e4, settings: { foulsOn: false, rulesMode: 'off' } }); let E; try { E = JSON.parse(c.run(CODE(kind, o))); } catch (e) { console.log(kind, JSON.stringify(o), 'ERROR', e.message); continue; }
  // from: the release (layup, pass) or the first picture the hand is asked up (tap)
  let a = kind === 'tap' ? E.findIndex(e => e.up) : E.findIndex((e, i) => i && e.s !== 'held' && e.s !== 'dribble' && (E[i - 1].s === 'held' || E[i - 1].s === 'dribble') && i > 20); if (a < 0) { console.log(kind, JSON.stringify(o), 'no such moment'); continue; }
  const W = E.slice(a), side = kind === 'tap' ? 'R' : (W[0].mk || E[a - 1].mk || 'R'); let over = -99, overN = 0, leap = 0, at = 0, rise = -99; W.slice(0, 90).forEach((e, i) => { for (const n of ['L', 'R']) { over = Math.max(over, e[n].over); if (e[n].over > 3) overN++; if (i || a) { const j = d3(e[n].p, E[a + i - 1][n].p); if (j > leap) { leap = j; at = i; } } } });
  // the hand let go: its height over the shoulder then, and the most after it
  const g = W.findIndex((e, i) => i && !e[side].t && W[i - 1][side].t); let after = null, rest = null; if (g > 0) { after = Math.max(...W.slice(g, g + 20).map(e => e[side].rel)); const y = W[g - 1][side].rel; rest = W.slice(g).findIndex(e => e[side].rel < -20); after = 'let go at ' + g + ' (' + y.toFixed(0) + ' cm), most after ' + after.toFixed(0) + ', under the shoulder by 20 after ' + rest; }
  const land = W.findIndex((e, i) => i && !e.air && W[i - 1].air), top = Math.max(...W.slice(0, 60).map(e => e[side].rel));
  console.log(kind, JSON.stringify(o), '|', W[0].lr, '| over neck', over.toFixed(1), 'pics>3:', overN, '| most in a picture', leap.toFixed(0), 'at +' + at, '| hand top', top.toFixed(0), '| lands +' + land, '|', after); } })();
