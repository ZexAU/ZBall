const { open } = require('./page'), [, , G, P] = process.argv;
(async () => { const q = await open(G, P); const st = () => q.pg.evaluate(() => ({ way: DUEL.way, only: DUEL.only, phase: DUEL.phase, n: DUEL.n, zoom: P.isoZoom, say: document.getElementById('say').textContent, nm: nmOn(), gm: !!GM, rtc: typeof RTCPeerConnection, src: lastSource, who: DUEL.s.team }));
  console.log(await st()); for (const b of ['wH', 'mA', 'mD', 'mS', 'zoom', 'again', 'wG']) { await q.pg.click('#' + b); await q.pg.evaluate(() => __pics(3)); console.log(b, JSON.stringify(await st())); }
  await q.shot('/tmp/p0.jpg'); console.log('errors', q.errs.slice(0, 5)); await q.end(); })();
