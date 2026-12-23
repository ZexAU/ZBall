// finish-look.js PAGE OUT KIND SEED: two bots play in the page until he, leading, goes into a gather for KIND (dunk or layup); twelve pictures from just before it
const { open } = require('./look.js'), [PAGE, OUT, kind, seed] = process.argv.slice(2);
(async () => { const { b, page } = await open();
  const ok = await page.evaluate(([kind, seed]) => { let s = seed; Math.random = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    window.__real = renderer.render.bind(renderer); window.__on = false; renderer.render = (a, c) => { if (__on) __real(a, c); }; P.manNoBall = 0; ballMesh.visible = true; P.manIn = 1; P.manTwo = 1; P.isoZoom = 7; P.teamSize = 1; if (P.mateOn) mateSetOn(false, true); defSetOn(true, true); P.rulesMode = 'half'; watchSet(true); rulesStart(); last = 1000; window.__T = 1000;
    for (let i = 0; i < 60 * 240; i++) { const was = CTX.att.man && CTX.att.man.act; __T += 1000 / 60; frame(__T); if (pl.finGather && pl.finGather.kind === kind && was) return simTime; } return 0; }, [kind, +seed]);
  if (!ok) { console.log('none'); return b.close(); }
  for (let i = 0; i < 12; i++) { const c = await page.evaluate(() => { for (let k = 0; k < 5; k++) { __on = k === 4; __T += 1000 / 60; frame(__T); } const v = player.position.clone(); v.y += 0.2; v.project(activeCam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }); await page.screenshot({ path: `${OUT}/${kind}-${String(i + 1).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 85, clip: { x: Math.max(0, Math.min(720, c[0] - 120)), y: Math.max(0, Math.min(330, c[1] - 135)), width: 240, height: 270 } }); }
  console.log(kind, 'at', ok); await b.close(); })();
