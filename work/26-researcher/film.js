// node film.js GAME PAGE OUT way role kind seed [secs] : the page itself, its frame function called by hand 30 times a second, a made-up pad; a sheet of stills every 0.1 s around the middle of the drawing
const [, , G, PG, OUT, way, role, kind, seed, secs = 3.2] = process.argv, { open, launch } = require(G + '/tools/page.js'), fs = require('fs'), PERSON = require('./person.js');
(async () => {
  const b = await launch(); const { page, errors } = await open(b, PG, { viewport: { width: 900, height: 640 }, freeze: true, noTitle: true });
  await page.evaluate(() => { document.body.insertAdjacentHTML('beforeend', '<canvas id="sheet" style="display:none"></canvas>'); window.__pad = null; navigator.getGamepads = () => window.__pad ? [window.__pad] : []; });
  const out = await page.evaluate(({ PERSON, way, role, kind, seed, secs }) => { const g = c => (0, eval)(c); window.__reseed(); for (let i = 0; i < seed; i++) Math.random();
    g('nmStart()'); window.__duelPage(); g(PERSON); g(`P.isoZoom = 4.2; DUEL.way = '${way}'; DUEL.only = '${role}'; DUEL.spot = ${seed}; PERS.kind = '${kind}'; duelPlace(); const FQ = []; `);
    const S = document.getElementById('sheet'), C = document.getElementById('c'), cw = 270, ch = 240, cols = 6, shots = []; let now = 1000, t0 = null; const note = [];
    for (let i = 0; i < 30 * 9; i++) { const o = g('personPad()'); const B = Array.from({ length: 17 }, () => ({ value: 0, pressed: false })), set = (k, v) => B[k] = { value: v ? 1 : 0, pressed: !!v }; set(0, o.jump); set(6, o.protect);
      window.__pad = { index: 0, id: 'x', connected: true, mapping: 'standard', timestamp: now, axes: [o.x, -o.y, o.rs.x, -o.rs.y], buttons: B }; now += 1000 / 30; g('frame')(now);
      if (g("DUEL.phase") === 'live' && t0 === null) t0 = now; if (t0 === null) continue; const t = (now - t0) / 1000; if (t > secs) break;
      if (i % 3 === 0) { const k = document.createElement('canvas'); k.width = cw; k.height = ch; const sc = C.height / 640; k.getContext('2d').drawImage(C, (450 - 202) * sc, (330 - 180) * sc, 405 * sc, 360 * sc, 0, 0, cw, ch); shots.push(k); note.push(t.toFixed(1) + ' ' + g("DUEL.phase + ' ' + ctl.state + (NM && NM.b ? '' : ' -') + (DUEL.s.by ? ' by' : '')")); } }
    S.width = cols * cw; S.height = Math.ceil(shots.length / cols) * ch; const x = S.getContext('2d'); x.font = '15px sans-serif'; shots.forEach((k, i) => { x.drawImage(k, i % cols * cw, Math.floor(i / cols) * ch); x.fillStyle = '#000'; x.fillText(note[i], i % cols * cw + 6, Math.floor(i / cols) * ch + 16); }); return S.toDataURL('image/jpeg', 0.8); }, { PERSON, way, role, kind, seed: +seed, secs: +secs });
  fs.writeFileSync(`${OUT}/film-${way}-${role}-${kind}-${seed}.jpg`, Buffer.from(out.split(',')[1], 'base64')); console.log(way, role, kind, 'errors', JSON.stringify(errors.slice(0, 4))); await b.close();
})().catch(e => { console.log(String(e.stack || e).slice(0, 900)); process.exit(1); });
