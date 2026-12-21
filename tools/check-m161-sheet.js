// check-m161-sheet.js (M163 line 5): catches behind the arc (under 9.5 m from the rim) as strips, in the game in the page, drawn at 60 frames a second.
// A strip runs from 0.3 s before he has the ball to 1.3 s after, a frame every 0.1 s (two rows of eight), seen from behind him and above, the rim ahead, everybody drawn.
// Each frame says the time from the catch, the nearest man's distance and what he is doing; the first says the seed, the man, how he went to the ball
// (run, meet, set, stay) and how open he was at the catch. Kept: --shots strips where he shot within 1.5 s, --open strips where nobody was within 1.8 m
// at the catch and he did not shoot within 1.5 s.
//   node tools/check-m161-sheet.js OUTDIR [--size 5] [--seed 51] [--secs 300] [--shots 10] [--open 5] [--set catchShoot=0]
'use strict';
const { open, launch, ROOT } = require('./page'), TS = require('./test-settings'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const OUT = args[0], SEED = +arg('--seed', 51), SECS = +arg('--secs', 300), SIZE = +arg('--size', 5), NS = +arg('--shots', 10), NO = +arg('--open', 5), SET = TS.fromArgs(args).settings;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await launch(), { page } = await open(b, ROOT, { freeze: true, noTitle: true });
  const r = JSON.parse(await page.evaluate(`(() => { const W = 300, H = 220; let s = ${SEED} >>> 0; const game = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, own = Math.random; Math.random = game;
    ${TS.applyJs(SET)}
    P.explore = 0; gameMenu.stopBackdrop(); gameMenu.close(); ${SIZE === 5 ? 'fiveWatch();' : "P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true);"}
    for (const b of new Set([homeBot, ...players.map(p => p.bot)])) if (b) b.iqSpec = 100;
    renderer.setPixelRatio(1); renderer.setSize(W, H); const cam = new THREE.PerspectiveCamera(50, W / H, 0.1, 100), pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, out = [], cnt = { shot: 0, open: 0 };
    const foes = q => players.filter(o => o.team !== q.team && playerOn(o)), near = q => { const m = fivePos(q); return Math.min(...foes(q).map(o => Math.hypot(fivePos(o).x - m.x, fivePos(o).z - m.z))); };
    let f = null; const pt = passTo; passTo = function (kind, target) { const r = pt.apply(this, arguments); if (target === 'mate' && !rules.inbound) f = { p: CTX.off, k: mate.plan && mate.plan.k, n: 0, tiles: [], c: null, act: null }; return r; };
    const tile = (lab, first) => { Math.random = own; const q = f.p, m = fivePos(q), Hh = attacks(q.team), dx = m.x - Hh.x, dz = m.z - Hh.z, L = Math.hypot(dx, dz) || 1;
      cam.position.set(m.x + dx / L * 5.5, 5.0, m.z + dz / L * 5.5); cam.lookAt(m.x - dx / L * 2.5, 0.6, m.z - dz / L * 2.5); renderer.render(scene, cam);
      const T = document.createElement('canvas'); T.width = W; T.height = H; const x = T.getContext('2d'); x.drawImage(renderer.domElement, 0, 0, W, H); x.font = '12px sans-serif';
      x.fillStyle = '#000a'; x.fillRect(0, 0, W, first ? 34 : 18); x.fillStyle = f.c === null ? '#fff' : '#7dffb2'; x.fillText(lab, 4, 13); if (first) { x.fillStyle = '#ffd27d'; x.fillText(first, 4, 29); } Math.random = game; return T; };
    for (let k = 0; k < ${SECS} * 60 && (cnt.shot < ${NS} || cnt.open < ${NO}); k++) { for (let i = 0; i < 2; i++) window.__demo.play(1, pad); const RS = renderState(1, 1 / 60); Math.random = own; { let hp = playerHandPos(RS.pp, player.rotation.y, RS.bp); if (!ctl.pending) hp = reachHandMarker('you', hp); handMesh.position.set(hp.x, hp.y, hp.z); } drawSkeletons(RS.pp, player.rotation.y); Math.random = game;
      if (rules.phase === 'over') break; if (!f) continue;
      const hand = ctl.state === 'held' || ctl.state === 'dribble', mine = CTX.att === f.p;
      if (f.c === null && hand) { if (!mine) { f = null; continue; } const m = fivePos(f.p), Hh = attacks(f.p.team), d = Math.hypot(m.x - Hh.x, m.z - Hh.z);
        if (!isThreeSpot(m, Hh) || d >= 9.5) { f = null; continue; } f.c = f.n; f.gap = near(f.p); f.d = d; }
      if (f.c !== null && f.act === null) { if (mine && ctl.pending) f.act = ctl.pending.kind === 'shot' ? 'shot' : 'pass'; else if (!mine || ctl.state === 'free') f.act = 'gone'; else if (ctl.state === 'dribble') f.dr = true;
        if (f.act !== null) f.at = (f.n - f.c) / 60; }
      if (f.n % 6 === 0) { const c = f.c === null ? null : (f.n - f.c) / 60, what = !mine ? (f.c === null ? 'on its way' : ctl.state) : ctl.pending ? (ctl.pending.kind === 'shot' ? 'shot' : 'pass') : ctl.state;
        f.tiles.push(tile((c === null ? 'on its way' : '+' + c.toFixed(1) + ' s') + '  man ' + near(f.p).toFixed(1) + ' m  ' + what)); if (f.c === null && f.tiles.length > 3) f.tiles.shift(); }
      f.n++;
      if (f.n > 400 || f.c !== null && f.n - f.c >= 78) { if (f.c !== null) { const sh = f.act === 'shot' && f.at <= 1.5, op = !sh && f.gap >= 1.8, key = sh ? 'shot' : op ? 'open' : null;
          if (key && cnt[key] < (key === 'shot' ? ${NS} : ${NO})) { cnt[key]++; const C = document.createElement('canvas'), NC = 8; C.width = W * NC; C.height = H * Math.ceil(f.tiles.length / NC) + 20; const x = C.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, C.width, 20); f.tiles.forEach((T, i) => x.drawImage(T, W * (i % NC), 20 + H * Math.floor(i / NC))); x.fillStyle = '#ffd27d'; x.font = '12px sans-serif'; x.fillText('${SIZE}v${SIZE} catchShoot ' + P.catchShoot + ', seed ${SEED} t ' + simTime.toFixed(1) + ' ' + f.p.id + ' ' + (f.k || '-') + ', open by ' + f.gap.toFixed(1) + ' m at the catch, ' + f.d.toFixed(1) + ' m out; ' + (sh ? 'shot at +' + f.at.toFixed(2) + ' s' : f.act ? f.act + (f.at != null ? ' at +' + f.at.toFixed(2) + ' s' : '') : f.dr ? 'dribbled' : 'held'), 4, 14);
            out.push({ key, t: +simTime.toFixed(1), id: f.p.id, k: f.k, gap: +f.gap.toFixed(2), d: +f.d.toFixed(1), act: f.act, at: f.at, dr: !!f.dr, img: C.toDataURL('image/png') }); } }
        f = null; } }
    return JSON.stringify(out); })()`));
  const lines = [];
  r.forEach((o, i) => { const fn = `${o.key}-${String(i).padStart(2, '0')}-${o.id}.png`; fs.writeFileSync(path.join(OUT, fn), Buffer.from(o.img.split(',')[1], 'base64')); delete o.img; lines.push(fn + ' ' + JSON.stringify(o)); });
  fs.writeFileSync(path.join(OUT, 'index.txt'), lines.join('\n') + '\n'); console.log(lines.join('\n'));
  await b.close();
})();
