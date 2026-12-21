// check-m159-sheet.js (M162): pushes where a bot saw that his bounce would meet a man (M159 `dribbleAway`), as strips:
// the dribbler and that man, a frame every 1/30 s from the push, labelled with what he did and whether the ball met a man.
//   CHROMIUM_PATH=... node tools/check-m159-sheet.js OUTDIR [--size 5] [--seed 11] [--secs 400] [--n 10] [--set dribbleAway=0]
'use strict';
const { open, launch, ROOT } = require('./page'), TS = require('./test-settings'), fs = require('fs'), path = require('path');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, OUT = args[0], SEED = +arg('--seed', 11), SECS = +arg('--secs', 400), N = +arg('--n', 10), SIZE = +arg('--size', 5), SET = TS.fromArgs(args).settings;
(async () => {
  const b = await launch(), { page } = await open(b, ROOT, { freeze: true, noTitle: true });
  const r = JSON.parse(await page.evaluate(`(() => { const W = 240, H = 250, TILES = 14; let s = ${SEED} >>> 0; const game = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, own = Math.random; Math.random = game;
    ${TS.applyJs(SET)}
    gameMenu.stopBackdrop(); gameMenu.close(); ${SIZE === 5 ? 'fiveWatch();' : "P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true);"}
    for (const p of players) if (p.bot) p.bot.iqSpec = 100;
    renderer.setPixelRatio(1); renderer.setSize(W, H); const cam = new THREE.PerspectiveCamera(34, W / H, 0.1, 100), pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, out = [], seen = {}; let f = null, a0 = 0, on = null, want = null, last = -9;
    const a1 = Bot.prototype.away; Bot.prototype.away = function (V, o) { const r = a1.call(this, V, o);
      const live = ctl.state === 'dribble' && !ctl.pending && !ctl.hit && pl.grounded && !pl.finGather && !rules.inbound && def.on && this.choice && /^(drive|attack|reset)$/.test(this.choice.k) && !o.shoot && !o.pass && !(o.rs && o.rs.m);
      const beat = CTX.att.id + '|' + ctl.pushes; if (!live || ctl.phase !== 'hand' || on === beat || f || want) return r; on = beat;
      const w = q => { const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), k = Math.hypot(q.x, q.y), x = -fz * q.x + fx * q.y, z = fx * q.x + fz * q.y, l = Math.hypot(x, z) || 1; return { x: k > 0.02 ? x / l : V.ux, z: k > 0.02 ? z / l : V.uz, k: Math.min(1, k), sprint: !!q.sprint, protect: !!q.protect }; };
      const E = this.aheadOf(V, w(o)); if (!E || !(E.gap <= 0) || simTime - last < 3) return r; const did = this.way && this.way.o ? this.way.o.how : 'went on';
      if ((seen[did] || 0) >= Math.ceil(${N} / 3)) return r; const man = players.find(q => q.id === E.by); if (man) want = { who: CTX.att, man, did, gap: E.gap, h0: stance.hand };
      return r; };
    const tile = (X, txt, who, man) => { Math.random = own; const p = fivePos(who), m = fivePos(man), cx = (p.x + m.x) / 2, cz = (p.z + m.z) / 2, R = 3.4 + 1.8 * Math.hypot(p.x - m.x, p.z - m.z), e = { x: cx + Math.sin(a0) * R, z: cz + Math.cos(a0) * R };
      cam.position.set(e.x, 1.6, e.z); cam.lookAt(cx, 0.85, cz); const hide = players.filter(o => o !== who && o !== man && playerOn(o) && o.skel).map(o => [o.skel.g, o.skel.g.visible]); for (const [o] of hide) o.visible = false;
      renderer.render(scene, cam); for (const [o, v] of hide) o.visible = v; const x = f.c.getContext('2d'); x.drawImage(renderer.domElement, X, 0, W, H); x.fillStyle = '#fff'; x.font = '12px sans-serif'; x.fillText(txt, X + 4, 14); Math.random = game; };
    for (let k = 0; k < ${SECS} * 60 && out.length < ${N}; k++) { for (let i = 0; i < 2; i++) window.__demo.play(1, pad); const RS = renderState(1, 1 / 60); Math.random = own; { let hp = playerHandPos(RS.pp, player.rotation.y, RS.bp); if (!ctl.pending) hp = reachHandMarker('you', hp); handMesh.position.set(hp.x, hp.y, hp.z); drawFinishArm(RS.pp, player.rotation.y, hp); } drawSkeletons(RS.pp, player.rotation.y); Math.random = game;
      if (want && !f) { const p = fivePos(want.who), m = fivePos(want.man); a0 = Math.atan2(m.x - p.x, m.z - p.z) + Math.PI / 2; f = { ...want, n: 0, t0: simTime, met: false, end: null, hand: false, c: document.createElement('canvas') }; f.c.width = W * TILES; f.c.height = H; want = null; last = simTime; }
      if (!f) continue; if (ctl.hit && CTX.att === f.who) f.met = true; if (CTX.att === f.who && ctl.state === 'dribble' && stance.hand !== f.h0) f.hand = true; if (!f.end && (CTX.att !== f.who || ctl.state !== 'dribble')) f.end = ctl.state === 'free' && !ctl.hit ? 'let go' : 'not dribbling';
      if (f.n % 2 === 0) tile(W * f.n / 2, '+' + (f.n / 60).toFixed(2) + (f.n ? (f.met ? ' MET' : '') + (f.end ? ' ' + f.end : '') : ' ' + f.did), f.who, f.man);
      if (++f.n >= TILES * 2) { seen[f.did] = (seen[f.did] || 0) + 1; out.push({ t: f.t0, who: f.who.id, man: f.man.id, did: f.did, gap: f.gap, met: f.met, hand: f.hand, end: f.end, img: f.c.toDataURL('image/png') }); f = null; } }
    return JSON.stringify(out); })()`)); await b.close(); fs.mkdirSync(OUT, { recursive: true });
  r.forEach((o, i) => { const n = `${SIZE}v${SIZE}-s${SEED}-${i + 1}`; fs.writeFileSync(path.join(OUT, n + '.png'), Buffer.from(o.img.split(',')[1], 'base64')); console.log(JSON.stringify({ n, t: +o.t.toFixed(2), who: o.who, man: o.man, did: o.did, gap: +o.gap.toFixed(2), met: o.met, hand: o.hand, end: o.end })); });
})();
