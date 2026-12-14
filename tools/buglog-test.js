// buglog-test.js: checks the bug log (src/buglog.js). Two tabs of one headless browser play 2v2 online over a
// BroadcastChannel, as tools/net-test.js does. The guest marks a moment; both screens must hold the mark, rows for all
// four players, and (on the guest) the host's rows. Then both export, and the files are read back.
//   npm run check:buglog [-- --keep DIR]     --keep saves the two exported files
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { open, launch, ROOT } = require('./page');
const keep = process.argv.includes('--keep') ? process.argv[process.argv.indexOf('--keep') + 1] : null;
(async () => {
  const browser = await launch(), ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, acceptDownloads: true });
  const H = await open(ctx, ROOT, { freeze: false }), G = await open(ctx, ROOT, { freeze: false });
  const fail = m => { console.log('FAIL: ' + m); process.exitCode = 1; };
  await H.page.evaluate(() => window.__demo.teamSizeSet(2));
  const code = await H.page.evaluate(() => window.__net.hostLocal());
  await G.page.evaluate(c => window.__net.joinLocal(c), code);
  const simT = () => H.page.evaluate(() => window.__net.simTime());
  const waitSim = async sec => { const t0 = await simT(); for (let i = 0; i < 900; i++) { await H.page.waitForTimeout(100); if (await simT() - t0 >= sec) return; } };
  await waitSim(1);
  // the friend holds L2 and walks, then marks the moment
  await G.page.focus('#c');
  await G.page.keyboard.down('KeyX'); await G.page.keyboard.down('KeyD'); await waitSim(1.5);
  await G.page.keyboard.press('KeyN'); await waitSim(0.5);
  await G.page.keyboard.up('KeyD'); await G.page.keyboard.up('KeyX');
  const marks = await Promise.all([H.page, G.page].map(p => p.evaluate(() => window.__buglog.state.marks.map(m => m.by).join(','))));
  console.log('1. Marks: host "' + marks[0] + '", guest "' + marks[1] + '"');
  if (marks[0] !== 'friend' || marks[1] !== 'you') fail('the guest\'s mark is not on both screens');
  // the menu's row exports on the host; the guest (no game menu) uses the online panel's button
  const grab = async (page, act) => { const [d] = await Promise.all([page.waitForEvent('download', { timeout: 20000 }), act()]); const f = await d.path(); return { name: d.suggestedFilename(), data: JSON.parse(zlib.gunzipSync(fs.readFileSync(f)).toString('utf8')), raw: fs.readFileSync(f) }; };
  const hf = await grab(H.page, () => H.page.evaluate(() => { MENU_ROWS.find(r => r.label === 'Export bug log').action(); }));
  const gf = await grab(G.page, () => G.page.evaluate(() => { document.getElementById('netlog').click(); }));
  for (const [who, x] of [['host', hf], ['guest', gf]]) {
    const d = x.data, s = d.segments[d.segments.length - 1], C = {}; d.cols.forEach((c, i) => { C[c] = i; });
    const last = s.rows[s.rows.length - 1] || [];
    console.log('2. ' + who + ': ' + x.name + ', ' + Math.round(x.raw.length / 1024) + ' KB, ' + d.segments.length + ' part(s), ' + s.rows.length + ' rows, ' + s.hostRows.length + ' host rows, ' + s.events.length + ' events, ' + s.log.length + ' log lines');
    if (!/\.json\.gz$/.test(x.name)) fail(who + ' file is not gzipped: ' + x.name);
    if (d.net.role !== who) fail(who + ' file says role ' + d.net.role);
    if (s.rows.length < 30) fail(who + ' has too few rows');
    if (last.length !== d.cols.length) fail(who + ' rows do not match the columns');
    if (!s.marks.length || !s.events.some(e => e.type === 'mark')) fail(who + ' file has no mark');
    for (const id of ['h1', 'a1', 'h2', 'a2']) if (last[C[id + '.on']] !== 1 || !['att', 'dfn', 'off', 'help'].includes(last[C[id + '.role']])) fail(who + ': ' + id + ' is not on the floor with a role');
    if (who === 'guest') {
      if (s.hostRows.length < 15) fail('the guest has no host rows');
      const h = s.hostRows[s.hostRows.length - 1];
      if (h.length !== d.cols.length + 1) fail('host rows do not match the columns');
      if (h[C['h2.ctrl'] + 1] !== 'remote') fail('the host row does not show the friend\'s player as remote (' + h[C['h2.ctrl'] + 1] + ')');
      if (!s.rows.some(r => r[C.padL2] === 1 && r[C.padX] > 0.5)) fail('the guest\'s own pad (L2 + right) is not in its rows');
      if (!s.hostRows.some(r => r[C['h2.inL2'] + 1] === 1)) fail('the host rows never show the friend\'s L2 reaching their player');
    } else if (!s.rows.some(r => r[C['h2.inL2']] === 1)) fail('the host never recorded the friend\'s L2 on their player');
    if (keep) { fs.mkdirSync(keep, { recursive: true }); fs.writeFileSync(path.join(keep, who + '.json.gz'), x.raw); }
  }
  const errs = H.errors.concat(G.errors).filter(e => !/favicon|ERR_FAILED|net::/.test(e));
  if (errs.length) fail('page errors: ' + errs.slice(0, 3).join(' | '));
  console.log(process.exitCode ? 'Bug log check FAILED' : 'Bug log check passed');
  await browser.close();
})();
