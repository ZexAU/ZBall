// popup-check.js (M113): is what a call-out says true? Plays seeded bot games headless, with the game's frame cues (fxFrame, src/fx.js) run every 2 steps as at 60 frames a second, and holds every
// call-out against the game itself, read here on its own: the points in a basket's line against the change of the box score across that shot's end (endShot, not fx.js's own numbers), a block's, stuff's
// or steal's name against the man the stats credit, SHOT CLOCK against the team whose turnover it was. Ends with 1 when anything differs.
//   node tools/popup-check.js [--seed 1] [--size 2] [--minutes 10] [--play] [--set calloutPoints=0] [--break] [--list]   (--play: names as in a game you play, not watched; --break: adds a point to every basket line, must fail)
//   node tools/popup-check.js --stills OUTDIR   each kind over a real game, at 1920 x 1080 and two phone sizes, and its box against the score and the edges of the screen for as long as it stands
'use strict';
const fs = require('fs'), path = require('path'), TS = require('./test-settings');
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; }, RUN = TS.fromArgs(args);
const SIZE = +arg('--size', 2), SEED = +arg('--seed', 1);
const GAME = `(() => { ${TS.applyJs(RUN.settings)}
  P.gameMinutes = ${+arg('--minutes', 10)}; P.rulesMode = 'full'; teamSizeSet(${SIZE}); if (!P.defOn) defSetOn(true, true); watchSet(true, true); if (${args.includes('--play')}) { watch.on = false; Object.assign(TEAM_NAME, { home: 'You', away: 'Defender' }); } __reseed();
  const pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, pts = () => rules.box.home.pts + rules.box.away.pts, calls = [];
  let shot = 0, block = null, steal = null, late = null;
  const mine = p => p ? ${args.includes('--play')} ? p.name : (p.team === 'home' ? 'Blue' : 'Red') + (teamSizeNow > 1 ? ' ' + (players.filter(q => q.team === p.team && playerOn(q)).indexOf(p) + 1) : '') : '?', teamSizeNow = ${SIZE};
  const e0 = endShot; endShot = function (made, why) { const b = pts(), c = STATS.cur && STATS.cur.contestBy; e0(made, why); if (made) shot = pts() - b; if (why === 'stuffed') block = mine(players.find(p => p.id === c)); };
  const s0 = statsBlock; statsBlock = function (p) { block = mine(p); return s0(p); };
  const c0 = statsCredit; statsCredit = function (who, key) { if (key === 'stl') { const p = who === 'you' ? CTX.att : who === 'mate' ? CTX.off : who === 'def' ? CTX.dfn : who === 'help' ? CTX.help : who; if (p.team === 'home') steal = mine(p); } return c0(who, key); };
  const v0 = rulesViolation; rulesViolation = function (kind, d) { if (kind === 'shot clock') late = TEAM_NAME[rules.poss]; return v0(kind, d); };
  const f0 = fxCallout; fxCallout = function (word, sub, tone, size) { if (${args.includes('--break')} && /\\+\\d/.test(sub)) sub = sub.replace(/\\d/, d => +d + 1);
    const true_ = /SLAM|JAM|SPLASH|THREE|SWISH|BANK|AND ONE/.test(word) ? shot : /BLOCKED|STUFFED/.test(word) ? block : word === 'STEAL' ? steal : word === 'SHOT CLOCK' ? late : null;
    calls.push({ at: +simTime.toFixed(2), word, sub, tone, size, true_ }); return f0(word, sub, tone, size); };
  while (rules.phase !== 'over' && simTime < 2400) { window.__demo.play(2, pad); fxFrame(2 / P.hz, activeCam); }
  for (let i = 0; i < 30; i++) { window.__demo.play(2, pad); fxFrame(2 / P.hz, activeCam); }
  return JSON.stringify({ calls, err: !!fxFrame.err, end: simTime.toFixed(2) + ' s, ' + rules.box.home.pts + ' : ' + rules.box.away.pts });
})()`;
const told = { you: 'You', 'your teammate': 'Teammate', 'the defender': 'Defender' };
// what a line claims: the points of a basket's, the name in anybody else's
const said = c => /^(BLOCKED|STUFFED|STEAL)$/.test(c.word) ? (n => told[n] || n)(c.sub.replace(/^By /, '')) : c.word === 'SHOT CLOCK' ? (n => ({ You: 'You', 'The defender': 'Defender' })[n] || n)(c.sub.replace(/ ran out of time$/, '')) : / no points$/.test(c.sub) ? 0 : +(c.sub.match(/\+(\d+)/) || [])[1];
async function play() {
  const { createContext } = require('../sim/context');
  const c = await createContext({ seed: SEED, settings: { mateOn: SIZE > 1, defOn: true, rulesMode: 'full', gameMinutes: 10 } }), g = JSON.parse(c.run(GAME)), T = {}; let bad = 0, baskets = 0;
  console.log(`${SIZE}v${SIZE}, seed ${SEED}: ended at ${g.end}${g.err ? ', THE CUE CODE THREW' : ''}`);
  for (const q of g.calls) {
    const k = q.word + ' | ' + (q.sub || '(no line)'), t = T[k] = T[k] || { n: 0, bad: 0 }; t.n++; if (typeof q.true_ === 'number') baskets++;
    if (q.true_ !== null && said(q) !== q.true_) { t.bad++; bad++; if (t.bad < 4) console.log(`  DIFFERS at ${q.at} s: ${k}, the game says ${q.true_}`); }
    if (args.includes('--list')) console.log('  ' + JSON.stringify(q));
  }
  console.log('| Word | Line | Times | Differs from the game |\n|---|---|---|---|'); for (const k of Object.keys(T).sort()) console.log(`| ${k} | ${T[k].n} | ${T[k].bad} |`);
  console.log(`call-outs ${g.calls.length}, of them baskets ${baskets}; that differ from the game: ${bad}`);
  if (bad || g.err) process.exitCode = 1;
}
const KINDS = [['JAM', 'Dunk +2', 'good', 'big'], ['SLAM', 'Dunk, no points', 'opp', 'big'], ['SPLASH', 'Three +3', 'good', 'big'], ['THREE', '+3', 'opp', 'big'], ['SWISH', '+2', 'good', 'small'], ['BANK', '+2', 'opp', 'small'], ['SWISH', '+2 to the defender', 'good', 'small'], ['SWISH', 'Basket', 'good', 'small'], ['AND ONE', '+2 and a free throw', 'good', 'big'],
  ['BLOCKED', 'By Red 3', 'opp', 'big'], ['BLOCKED', 'By your teammate', 'good', 'big'], ['STUFFED', 'By Blue 2', 'good', 'big'], ['STEAL', 'By Blue 3', 'good', 'small'], ['SHOT CLOCK', 'The defender ran out of time', 'cold', 'small'], ['5 STRAIGHT', 'Baskets in a row', 'hot', 'small'], ['FINAL', 'DEFENDER', 'good', 'big']];
async function stills(OUT) {
  const { open, launch, ROOT } = require('./page'), b = await launch(); let bad = 0; fs.mkdirSync(OUT, { recursive: true });
  for (const [name, w, h] of [['pc', 1920, 1080], ['phone-wide', 844, 390], ['phone-tall', 390, 844]]) {
    const { page } = await open(b, ROOT, { freeze: true, noTitle: true, viewport: { width: w, height: h } });
    await page.evaluate(() => { let now = performance.now(); Object.defineProperty(performance, 'now', { value: () => now, configurable: true }); window.__go = n => { const r = renderer.render; for (let i = 0; i < n; i++) { renderer.render = i < n - 1 ? () => {} : r; now += 1000 / 60; frame(now); } renderer.render = r; };
      gameMenu.stopBackdrop(); gameMenu.close(); fiveWatch(); rules.box.home.pts = 21; rules.box.away.pts = 18; __go(60 * 14); });
    for (const [i, K] of KINDS.entries()) {
      const r = await page.evaluate(([word, sub, tone, size]) => {
        if (word === 'FINAL') sub = fxScoreLine();
        fxCall.q.length = 0; fxCall.until = 0; fxCallout(word, sub, tone, size); fxCalloutTick();
        const el = fxCall.el, a = el.getAnimations()[0], len = a.effect.getTiming().duration, bd = document.getElementById('board').getBoundingClientRect(), out = { gap: 1e9, left: 1e9, right: 1e9, top: 1e9 }; a.pause();
        for (let f = 0; f < 1; f += 0.02) { a.currentTime = f * len; if (+getComputedStyle(el).opacity < 0.05) continue; for (const c of el.children) { const q = c.getBoundingClientRect(); if (!q.width) continue; out.gap = Math.min(out.gap, q.top - bd.bottom); out.left = Math.min(out.left, q.left); out.right = Math.min(out.right, innerWidth - q.right); } }
        a.currentTime = len * 0.5; return out; }, K);
      const ok = r.gap >= 0 && r.left >= 0 && r.right >= 0; if (!ok) bad++;
      console.log(`${ok ? 'ok ' : 'BAD'} ${name} ${K[0]} / ${K[1]}: ${r.gap.toFixed(0)} px under the score, ${r.left.toFixed(0)} and ${r.right.toFixed(0)} px from the sides`);
      await page.screenshot({ path: path.join(OUT, `${name}-${String(i + 1).padStart(2, '0')}-${K[0].replace(/ /g, '-')}.png`) });
    }
    await page.close();
  }
  console.log(bad ? bad + ' cut off or over the score' : 'nothing cut off, nothing over the score'); if (bad) process.exitCode = 1; await b.close();
}
args.includes('--stills') ? stills(arg('--stills')) : play();
