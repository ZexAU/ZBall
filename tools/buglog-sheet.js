// buglog-sheet.js: a contact sheet of a bug log's time range (tools/buglog.js --sheet): a grid of top-down court
// panels, one per moment, with every player (colour by team, facing tick, id), the ball (ring grows with height),
// short trails, and the clocks, hold and phase under it. Drawn in headless Chromium (Playwright), written as a PNG.
'use strict';
const fs = require('fs');
async function sheet(d, D, o) {
  const { chromium } = require('playwright');
  const sim = D.col('sim'), t0 = Number.isFinite(o.from) ? o.from : sim[Math.max(0, D.n - 6 * d.hz)], t1 = Number.isFinite(o.to) ? o.to : t0 + 6;
  const ids = d.schema.ids, N = o.panels;
  const pick = t => { let lo = 0, hi = D.n - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (sim[m] < t) lo = m + 1; else hi = m; } return lo; };
  const col = c => D.col(c), word = c => D.word(c);
  const data = { t0, t1, hz: d.hz, ids, panels: [] };
  const C = {}; for (const id of ids) for (const c of ['on', 'x', 'z', 'yaw']) C[id + '.' + c] = col(id + '.' + c);
  const W = { role: {}, state: {} }; for (const id of ids) { W.role[id] = word(id + '.role'); W.state[id] = word(id + '.state'); }
  const bx = col('bx'), by = col('by'), bz = col('bz'), hold = word('hold'), bst = word('bstate'), ph = word('phase'), own = word('owner'), sc = col('shotClock'), gc = col('gameClock'), sh = col('scoreHome'), sa = col('scoreAway');
  for (let k = 0; k < N; k++) {
    const t = t0 + (t1 - t0) * (N === 1 ? 0 : k / (N - 1)), i = pick(t), trail = [];
    for (let j = Math.max(0, i - Math.round(0.5 * d.hz)); j <= i; j += 6) trail.push({ b: [bx[j], bz[j]], p: ids.map(id => [C[id + '.x'][j], C[id + '.z'][j]]) });
    data.panels.push({ t: sim[i], ball: [bx[i], by[i], bz[i]], hold: hold[i], bstate: bst[i], phase: ph[i], owner: own[i], shot: sc[i], game: gc[i], score: [sh[i], sa[i]], trail,
      p: ids.map(id => ({ id, on: C[id + '.on'][i] === 1, x: C[id + '.x'][i], z: C[id + '.z'][i], yaw: C[id + '.yaw'][i], role: W.role[id][i], state: W.state[id][i] })) });
  }
  const cols = Math.min(4, N), rows = Math.ceil(N / cols), PW = 420, PH = 300;
  const html = `<html><body style="margin:0;background:#101a1c"><canvas id="c" width="${cols * PW}" height="${rows * PH}"></canvas><script>
const D = ${JSON.stringify(data)}, PW = ${PW}, PH = ${PH}, cols = ${cols}, g = document.getElementById('c').getContext('2d');
const TEAM = { h1: '#4fc3f7', h2: '#9be7ff', a1: '#ff7a5c', a2: '#ffb199' };
D.panels.forEach((p, k) => {
  const ox = (k % cols) * PW, oy = Math.floor(k / cols) * PH, S = (PW - 20) / 28, X = x => ox + PW / 2 + x * S, Z = z => oy + 22 + (PH - 74) / 2 + z * S;
  g.fillStyle = '#c9a26b'; g.fillRect(ox + 10, Z(-7.5), 28 * S, 15 * S); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.strokeRect(ox + 10, Z(-7.5), 28 * S, 15 * S);
  g.beginPath(); g.moveTo(X(0), Z(-7.5)); g.lineTo(X(0), Z(7.5)); g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); g.arc(X(s * 12.6), Z(0), 0.23 * S + 2, 0, 7); g.strokeStyle = '#ff5a1f'; g.stroke(); g.strokeRect(s > 0 ? X(14 - 5.8) : X(-14), Z(-2.45), 5.8 * S, 4.9 * S); }
  g.lineWidth = 1;
  p.trail.forEach((s, j) => { const a = 0.1 + 0.4 * j / p.trail.length; D.ids.forEach((id, n) => { if (!p.p[n].on) return; g.fillStyle = TEAM[id]; g.globalAlpha = a; g.beginPath(); g.arc(X(s.p[n][0]), Z(s.p[n][1]), 3, 0, 7); g.fill(); }); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(X(s.b[0]), Z(s.b[1]), 2, 0, 7); g.fill(); g.globalAlpha = 1; });
  p.p.forEach(q => { if (!q.on) return; g.fillStyle = TEAM[q.id]; g.beginPath(); g.arc(X(q.x), Z(q.z), 7, 0, 7); g.fill(); g.strokeStyle = q.id === p.owner ? '#fff' : '#0008'; g.lineWidth = q.id === p.owner ? 2.5 : 1; g.stroke();
    g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(q.x), Z(q.z)); g.lineTo(X(q.x) + Math.sin(q.yaw) * 13, Z(q.z) + Math.cos(q.yaw) * 13); g.stroke();
    g.fillStyle = '#fff'; g.font = '10px sans-serif'; g.fillText(q.id + ' ' + q.state, X(q.x) + 9, Z(q.z) - 8); });
  g.fillStyle = '#ff9d1f'; g.beginPath(); g.arc(X(p.ball[0]), Z(p.ball[2]), 4 + p.ball[1] * 2, 0, 7); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 1; g.stroke();
  g.fillStyle = '#e8f1f2'; g.font = '12px sans-serif';
  g.fillText('t ' + p.t.toFixed(2) + ' s   ' + p.score[0] + ':' + p.score[1] + '   shot ' + (p.shot == null || isNaN(p.shot) ? '-' : p.shot.toFixed(1)) + '   ' + p.phase, ox + 12, oy + 16);
  g.fillText('ball ' + p.hold + ' / ' + p.bstate + ' / ' + (p.owner || '-') + '  at ' + p.ball[0].toFixed(1) + ',' + p.ball[1].toFixed(2) + ',' + p.ball[2].toFixed(1), ox + 12, oy + PH - 8);
  g.strokeStyle = '#2b3d40'; g.strokeRect(ox, oy, PW, PH);
});
</script></body></html>`;
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] } : {}), page = await browser.newPage({ viewport: { width: cols * PW, height: rows * PH } });
  await page.setContent(html); await page.locator('#c').screenshot({ path: o.out }); await browser.close();
  console.log('Contact sheet: ' + o.out + ' (' + N + ' panels, game seconds ' + t0.toFixed(2) + ' to ' + t1.toFixed(2) + ')');
}
module.exports = { sheet };
