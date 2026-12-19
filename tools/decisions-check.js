// decisions-check.js (M140): while watching bots, does every label say what its man really chose? One seeded game in the real page, its own frame loop.
//   - the same game, ball and all ten men step for step, with the labels at Off and at Whole floor (they only read)
//   - at 20 moments every label on screen against the LAST CHOICE line of that man in the game's log, read here by itself. A word from outside the CHOICE lines
//     (a loose ball he goes for: the log's CHASE line; a throw-in's receiver getting open) is counted apart. --break: the words mixed up on purpose: the check must fail
//   - the button steps Off, On ball, On and off ball, Whole floor and is remembered; how many labels cover one another
//   node tools/decisions-check.js [--seed 3] [--size 5|2|1] [--break] [--sheet OUTDIR]     --sheet: stills of the four steps
'use strict';
const fs = require('fs'), path = require('path'), { open, launch, ROOT } = require('./page');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i >= 0 ? process.argv[i + 1] : d; }, SEED = +arg('--seed', 3), SIZE = +arg('--size', 5), BREAK = process.argv.includes('--break'), OUT = arg('--sheet', '');
const SET = `(() => {
  const rng = seed => { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const game = rng(${SEED}), draw = rng(99); let inGame = true; Math.random = () => inGame ? game() : draw();
  let now = performance.now(); Object.defineProperty(performance, 'now', { value: () => now, configurable: true }); window.__real = renderer.render; renderer.render = () => {};
  P.gameMinutes = 10; gameMenu.stopBackdrop(); gameMenu.close(); ${SIZE === 5 ? 'fiveWatch()' : SIZE === 2 ? "teamSizeSet ? teamSizeSet(2) : 0; watchSet(true)" : 'watchSet(true)'}; inGame = false;
  window.__rows = []; const so = stepOnce, cf = controlFrame; controlFrame = (...a) => { inGame = true; cf(...a); };
  stepOnce = h => { inGame = true; so(h); const b = ballBody.translation(), r = [b.x, b.y, b.z]; for (const p of players) if (playerOn(p)) { const t = fivePos(p); r.push(t.x, t.z, fiveHigh(p)); } __rows.push(r.join()); inGame = false; };
  window.__go = n => { for (let i = 0; i < n; i++) { if (window.__pic && i === n - 1) renderer.render = __real; now += 1000 / 60; frame(now); renderer.render = () => {}; } };
  window.__labels = () => Object.entries(LIVE.men).filter(([, m]) => m.on).map(([id, m]) => ({ id, text: m.el.textContent }));
})()`;
(async () => {
  const b = await launch(), bad = [], ok = (c, t) => { console.log((c ? 'ok   ' : 'FAIL ') + t); if (!c) bad.push(t); };
  const start = async who => { const r = await open(b, ROOT, { freeze: true, noTitle: true, viewport: { width: 1920, height: 1080 } }); await r.page.evaluate(SET); await r.page.evaluate(w => { liveWhoSet(w); }, who); return r; };
  const A = await start(0), B = await start(3);
  if (BREAK) await B.page.evaluate(() => { const k = Object.keys(LIVE_DEF), v = Object.values(LIVE_DEF); k.forEach((x, i) => LIVE_DEF[x] = v[(i + 1) % v.length]); });
  const words = await A.page.evaluate(() => ({ off: LIVE_OFF, def: LIVE_DEF }));
  let n = 0, same = 0, apart = {}, wrong = [], covers = 0, pairs = 0, used = {}, noLabel = 0;
  for (let k = 0; k < 20; k++) {
    await A.page.evaluate(() => __go(171));
    const M = await B.page.evaluate(() => { __go(171); const L = window.__log.lines(), last = {}; for (const l of L) { const m = l.match(/^\s*[\d.]+s CHOICE\s+(\S+) (off|def|ball) (\S+) /); if (m) last[m[1]] = [m[2], m[3]]; }
      const box = [LIVE.bub, LIVE.tag, ...Object.values(LIVE.men).filter(m => m.on).map(m => m.el)].filter(e => e.style.display === 'block').map(e => e.getBoundingClientRect()); let c = 0, p = 0;
      for (let i = 0; i < box.length; i++) for (let j = 0; j < i; j++) { p++; const a = box[i], d = box[j]; if (Math.min(a.right, d.right) - Math.max(a.left, d.left) > 1 && Math.min(a.bottom, d.bottom) - Math.max(a.top, d.top) > 1) c++; }
      return { t: simTime, last, labels: __labels(), c, p, men: players.filter(q => playerOn(q) && q !== CTX.att && q !== CTX.dfn).length, live: rules.phase === 'live' }; });
    covers += M.c; pairs += M.p; if (M.live) noLabel += M.men - M.labels.length;
    for (const l of M.labels) {
      const c = M.last[l.id]; used[l.text] = (used[l.text] || 0) + 1;
      if (l.text === 'Chasing the ball' || l.text === 'Getting open' || SIZE !== 5) { apart[l.text] = (apart[l.text] || 0) + 1; continue; }
      n++; if (c && words[c[0]] && words[c[0]][c[1]] === l.text) same++; else wrong.push(M.t.toFixed(2) + ' ' + l.id + ' "' + l.text + '", log ' + c);
    }
  }
  const [ra, rb] = [await A.page.evaluate(() => __rows.join('\n')), await B.page.evaluate(() => __rows.join('\n'))].map(r => r.split('\n')), m = Math.min(ra.length, rb.length);   // the two pages' clocks start a fraction apart: one may be a step or two further at the last picture
  ok(m > 6000 && Math.abs(ra.length - rb.length) < 10 && ra.slice(0, m).join() === rb.slice(0, m).join(), 'the game is the same step for step with the labels off and all on: ' + m + ' steps');
  if (SIZE === 5) ok(n > 50 && same === n, 'labels equal to the last CHOICE line of their man: ' + same + ' of ' + n + ' at 20 moments'); wrong.slice(0, 12).forEach(w => console.log('       ' + w));
  console.log('     from outside the CHOICE lines: ' + JSON.stringify(apart) + '; men off the ball with no label while play was live: ' + noLabel + '\n     words seen: ' + JSON.stringify(used) + '\n     pairs of labels that touch: ' + covers + ' of ' + pairs);
  const steps = await B.page.evaluate(() => { const out = [], key = () => canvas.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyI', bubbles: true, cancelable: true })); for (let i = 0; i < 4; i++) { key(); out.push(LIVE_WHO[liveWho()] + '=' + localStorage.getItem(LIVE_WHO_STORE)); } 
    const pad = { connected: true, index: 0, id: 't', axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) }; navigator.getGamepads = () => [pad]; __go(2); pad.buttons[15] = { pressed: true, value: 1 }; __go(3); out.push('pad ' + LIVE_WHO[liveWho()]); pad.buttons[15] = { pressed: false, value: 0 }; return out; });
  ok(steps.join() === 'Off=0,On ball=1,On and off ball=2,Whole floor=3,pad Off', 'the key and the pad step through: ' + steps.join(', '));
  if (OUT) { fs.mkdirSync(OUT, { recursive: true }); for (const w of [0, 1, 2, 3]) { await B.page.evaluate(w => { liveWhoSet(w); window.__pic = true; DIR.frozen = true; __go(40); }, w); await B.page.screenshot({ path: path.join(OUT, SIZE + 'v' + SIZE + '-' + w + '.png') }); }
    await B.page.evaluate(() => { DIR.frozen = false; dirDo('v2', 'pad'); __go(200); DIR.frozen = true; __go(30); }); await B.page.screenshot({ path: path.join(OUT, SIZE + 'v' + SIZE + '-3-sideline.png') }); }
  const err = [...A.errors, ...B.errors].filter(e => !/ERR_FAILED/.test(e)), log = await B.page.evaluate(() => window.__log.lines().filter(l => /ERROR/.test(l))); ok(!err.length && !log.length, 'no errors ' + err.concat(log).slice(0, 3).join(' | '));
  await b.close(); process.exit(bad.length ? 1 : 0);
})();
