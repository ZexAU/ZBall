// menu.js (check d): the pause menu offline (1v1, 2v2) and as an online host, opened with the key, every row walked with the arrow key; saved settings; what the online friend sees of L2.
const { HOME } = require('./lib'), path = require('path'), fs = require('fs'), dir = process.argv[2] || 'build', out = process.argv[3];
const { open, openPopup, launch, ROOT } = require(path.join(HOME, dir, 'tools/page'));
(async () => {
  const b = await launch(), ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const A = await open(ctx, ROOT, { freeze: false, noTitle: true }), p = A.page;
  const rows = pg => pg.evaluate(() => document.getElementById('menu').innerText.split('\n').map(s => s.trim()).filter(Boolean));
  const walk = async (pg, tag) => { await pg.focus('#c'); await pg.keyboard.press('KeyO'); await pg.waitForTimeout(400); const seen = []; const r = await rows(pg); for (let i = 0; i < 10; i++) { const t = (await rows(pg)).join(' | '); seen.push(t.slice(-150)); await pg.keyboard.press('ArrowDown'); await pg.waitForTimeout(40); }
    console.log('\n' + tag + ': ' + r.join(' | ').slice(0, 420) + '\n   "L2" anywhere while walking: ' + seen.some(s => /L2/.test(s)) + '; "undefined" anywhere: ' + seen.some(s => /undefined|NaN/.test(s)));
    if (out) await pg.screenshot({ path: path.join(out, tag.replace(/\W+/g, '-') + '.png') }); await pg.keyboard.press('KeyO'); await pg.waitForTimeout(300); console.log('   closes again with O: ' + await pg.evaluate(() => !document.getElementById('menu').classList.contains('open'))); };
  await p.evaluate(() => { P.rulesMode = 'half'; mateSetOn(false, true); defSetOn(true, true); rulesStart(); });
  await walk(p, dir + ' quick 1v1'); await p.evaluate(() => { teamSizeSet(2); }); await walk(p, dir + ' quick 2v2');
  await p.evaluate(() => { teamSizeSet(1); P.rulesMode = 'off'; rulesStart && rulesStart(); }); await walk(p, dir + ' practice');
  console.log('\nsaved picks, defHelp after a load:', JSON.stringify(await p.evaluate(() => ({ now: P.defHelp, settle: P.defSettle, low: P.defLow }))));
  await p.close();
  for (const s of [{ defHelp: 0 }, { defHelp: 2 }, { since: 195, defHelp: 0 }]) { const q = await ctx.newPage(); await q.close(); const T = await open(ctx, ROOT, { freeze: true, noTitle: true }); await T.page.evaluate(s => { sessionStorage.x = JSON.stringify(s); }, s);
    const v = await T.page.evaluate(async s => { localStorage.setItem('courtPhysics.v2', JSON.stringify(s)); const t = await (await fetch('/src/tuning.js')).text(); const f = new Function(t + ';return P.defHelp;'); try { return f(); } catch (e) { return String(e).slice(0, 80); } }, s); console.log('   saved', JSON.stringify(s), '->', v); await T.page.close(); }
  const H = await open(ctx, ROOT, { freeze: false }), G = await openPopup(H.page, ROOT, { freeze: false });
  for (const T of [H, G]) await T.page.evaluate(() => { renderer.render = () => {}; });
  const code = await H.page.evaluate(() => window.__net.hostLocal()); await G.page.evaluate(c => window.__net.joinLocal(c), code); await H.page.waitForTimeout(1500);
  console.log('\nroles', await H.page.evaluate(() => net.role + ' ' + !!net.link), await G.page.evaluate(() => net.role + ' ' + !!net.link));
  await H.page.focus('#c'); await H.page.keyboard.press('KeyO'); await H.page.waitForTimeout(700);
  console.log('HOST: ' + (await rows(H.page)).join(' | ').slice(0, 420)); console.log('GUEST: ' + (await rows(G.page)).join(' | ').slice(0, 300));
  await H.page.evaluate(() => gameMenu.close()); await H.page.waitForTimeout(3200);
  // the friend plays red against the host, half court; whoever guards holds L2 through the real key (left Ctrl/pad: here through the pad reader)
  await H.page.evaluate(() => { window.__net.setMode('versus'); P.rulesMode = 'half'; rulesStart(); }); await H.page.waitForTimeout(1500);
  const st = () => Promise.all([H.page, G.page].map(q => q.evaluate(() => ({ dfn: CTX.dfn.id + ':' + CTX.dfn.ctrl, l2: def.l2Low, low: ANIM.def ? +(ANIM.def.low || 0).toFixed(2) : null, hip: ANIM.def && ANIM.def.pose ? +(ANIM.def.pose.pelvis.y * 100).toFixed(0) : null, help: P.defHelp, settle: P.defSettle, l2in: !!(def.input && def.input.protect), phase: rules.phase, st: ctl.state }))));
  const key = await H.page.evaluate(() => { const s = (typeof readKeys === 'function' ? readKeys : padTake).toString(); return s.slice(0, 0); });
  for (const who of [H, G]) { await who.page.focus('#c'); }
  for (let i = 0; i < 3; i++) { const s = await st(); console.log('before', JSON.stringify(s)); const d = s[0].dfn.startsWith('away') ? G : H; await d.page.focus('#c'); for (const k of (process.env.L2KEY || 'KeyC').split(',')) await d.page.keyboard.down(k); await H.page.waitForTimeout(1200); console.log(' L2 held', JSON.stringify(await st())); for (const k of (process.env.L2KEY || 'KeyC').split(',')) await d.page.keyboard.up(k); await H.page.waitForTimeout(600); console.log(' let go ', JSON.stringify(await st()));
    await H.page.evaluate(() => { rules.poss = rules.poss; if (typeof rulesGive === 'function') rulesGive(CTX.dfn.team); else if (typeof ruleGive === 'function') ruleGive(CTX.dfn.team); }); await H.page.waitForTimeout(1500); }
  await b.close();
})().catch(e => { console.log('ERR', e.message.slice(0, 500)); process.exit(1); });
