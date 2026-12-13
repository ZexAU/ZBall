// Defense sweep: how the defender's build and timing play out against shooters, using the game's own contest and
// block models (defContestModel and defBlockModel in src/defender.js) with the current defaults.
//
//   npm run sweep            prints the tables and writes tools/defense-sweep.md
//
// Each case is one shot: the shooter faces the basket from the three-point line, the defender stands between them
// facing the shooter. "Distance" is body to body when the shot starts (what you see when you shoot). The shot
// releases shotReleaseTime later; the defender jumps (if it jumps) reactionTime after the start, lunging as in the
// game. Contest is read at release, the block check runs from release, exactly as in play.
//
// "Make %" runs the contest through the shot model's current mapping (PR 17: 99-rated shooter, green release,
// 95% open, contest x -4.1 in log-odds). It is there to make contest numbers readable; the shot model owns it.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), NM = path.join(ROOT, 'node_modules');
const CDN = {
  'https://cdn.jsdelivr.net/npm/three@0.170.0/': NM + '/three/',
  'https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.21.0/': NM + '/@dimforge/rapier3d-compat/',
  'https://cdn.jsdelivr.net/npm/lil-gui@0.20.0/': NM + '/lil-gui/',
};
const type = f => /\.m?js$/.test(f) ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : f.endsWith('.wasm') ? 'application/wasm' : 'text/html';

// Runs in the page. Returns markdown.
const SWEEP = () => {
  const D = window.__demo, P = D.P, dt = 1 / P.hz, g = P.gravity;
  const BUILDS = [
    { name: 'Small guard', defHeight: 1.85, defWingspan: 1.93, defVertical: 0.75, defBlock: 50 },
    { name: 'Average wing (default)', defHeight: 1.98, defWingspan: 2.06, defVertical: 0.70, defBlock: 50 },
    { name: 'Big', defHeight: 2.11, defWingspan: 2.24, defVertical: 0.65, defBlock: 85 },
    { name: 'Elite rim protector', defHeight: 2.16, defWingspan: 2.34, defVertical: 0.75, defBlock: 99 },
  ];
  // Shooter: height scales the release anchor (2.25 m for a 1.9 m player); the jump sets height and timing.
  const SHOOTERS = {
    jumper: { name: 'our jump shot (1.08 m hop)', h: 1.9, hop: P.jumpSpeed },
    modest: { name: 'modest jump shot (0.5 m hop)', h: 1.9, hop: Math.sqrt(2 * g * 0.5) },
    set: { name: 'set shot (no jump)', h: 1.9, hop: 0 },
  };
  const keep = { ...P };
  const H = D.HOOPS[0], sx = H.x - 6.75;
  const pct = x => Math.round(x * 100) + '%';
  const make = c => { const l = Math.log(0.95 / 0.05) - 4.1 * c; return 1 / (1 + Math.exp(-l)); };
  function shot(build, shooter, dist, over = {}) {
    Object.assign(P, keep, build, over); delete P.name;
    const hopT = shooter.hop > 0.05 ? Math.max(0.1, P.shotReleaseAt * shooter.hop / g) : 0.24;   // release time, as shotReleaseTime()
    const rise = shooter.hop > 0.05 ? shooter.hop * hopT - g * hopT * hopT / 2 : 0;
    const from = { x: sx + 0.22, y: 2.25 * shooter.h / 1.9 + rise, z: 0.1 };
    const shooterPos = { x: sx, z: 0 };
    // defender from shot start to release
    let x = sx + dist, z = 0, fy = 0, vx = 0, vy = 0, grounded = true;
    const jumps = P.defJumps === 'always' || (P.defJumps === 'auto' && P.defBlockRange > 0 && dist <= P.defBlockRange);
    const jumpAt = jumps ? P.defReaction : -1, n = Math.round(hopT / dt);
    for (let k = 1; k <= n; k++) {
      const t = k * dt;
      if (jumpAt >= 0 && grounded && t >= jumpAt && fy === 0 && vy === 0) { vy = Math.sqrt(2 * g * P.defVertical); vx = -P.defLunge; grounded = false; }
      if (!grounded) {
        vy -= g * (vy < 0 ? P.fallMultiplier : 1) * dt;
        if (Math.abs(x + vx * dt - sx) < 0.65) vx = 0;
        x += vx * dt; fy += vy * dt;
        if (fy <= 0) { fy = 0; vy = 0; vx = 0; grounded = true; }
      }
    }
    const jumpIn = jumpAt >= 0 && grounded && fy === 0 && jumpAt > hopT ? jumpAt - hopT : -1;
    const reacted = P.defReaction <= hopT;
    const effort = !reacted ? 'late' : jumps ? 'jump' : 'stand';
    const reach = 0.5 * P.defHeight + 0.79 * P.defWingspan;
    const d = Math.hypot(from.x - x, from.z - z);
    const ct = D.defContestModel({ d, ang: 0, handY: fy + reach, relY: from.y, effort });
    const aim = { x: H.x + P.shotAimDepth, y: H.y, z: H.z };
    const v = D.shotVelocity(from, aim, { x: 0, y: 0, z: 0 }).v;
    const b = D.defBlockModel({ from, v, shooter: shooterPos, def: { x, z, feetY: fy, vx, vy, vz: 0, grounded, jumpIn, yaw: -Math.PI / 2 } });
    return { c: ct.c, block: b.step > 0, clear: b.clear, relY: from.y, handY: fy + reach, d };
  }
  const cell = r => r.block ? '**BLOCK**' : r.c.toFixed(2) + ' (' + pct(make(r.c)) + ')';
  const out = [];
  const DIST = [0.8, 1.0, 1.3, 1.6, 2.0, 2.5, 3.0];
  const table = (title, note, head, rows) => { out.push('### ' + title, '', note, '', '| ' + head.join(' | ') + ' |', '|' + head.map((_, i) => i ? '---:' : '---').join('|') + '|', ...rows.map(r => '| ' + r.join(' | ') + ' |'), ''); };

  for (const key of ['jumper', 'modest', 'set']) {
    const S = SHOOTERS[key];
    table('Contest against ' + S.name, 'Each cell: contest 0..1 (make % for a 99 shooter on a green), or BLOCK. The defender jumps if the shot starts within ' + keep.defBlockRange + ' m (auto).',
      ['Defender', ...DIST.map(d => d + ' m')], BUILDS.map(B => [B.name, ...DIST.map(d => cell(shot(B, S, d)))]));
  }
  table('Staying down vs jumping (our jump shot)', 'Same shot. "Down" never jumps and keeps a hand up.',
    ['Defender', ...DIST.map(d => d + ' m')], BUILDS.flatMap(B => [[B.name + ', jumps', ...DIST.map(d => cell(shot(B, SHOOTERS.jumper, d)))], [B.name + ', down', ...DIST.map(d => cell(shot(B, SHOOTERS.jumper, d, { defJumps: 'never' })))]]));

  const REACT = [0, 0.1, 0.2, 0.3, 0.4, 0.5], VERT = [0.5, 0.65, 0.8, 0.95, 1.1];
  table('Jump timing x vertical (wing, 1.0 m, our jump shot)', 'Reaction time is how long after the shot starts the defender jumps. The ball leaves the hand ' + (keep.shotReleaseAt * keep.jumpSpeed / g).toFixed(2) + ' s after the start, so a reaction later than that is "late" and contests at ' + keep.defContestLate + '.',
    ['Vertical', ...REACT.map(r => r + ' s')], VERT.map(vt => [vt + ' m', ...REACT.map(r => cell(shot(BUILDS[1], SHOOTERS.jumper, 1.0, { defReaction: r, defVertical: vt })))]));

  const SH = [1.8, 1.9, 2.0, 2.1];
  table('Shooter height x defender (1.3 m, our jump shot)', 'A taller shooter releases higher: the release anchor scales with height.',
    ['Shooter', ...BUILDS.map(B => B.name)], SH.map(h => [h + ' m', ...BUILDS.map(B => cell(shot(B, { ...SHOOTERS.jumper, h }, 1.3)))]));

  // block margin: how close the ball comes to the hand, for building intuition
  table('Block margin (cm between ball and hand, our jump shot)', 'Negative or zero means blocked. Shows how near each case is to a block.',
    ['Defender', ...DIST.map(d => d + ' m')], BUILDS.map(B => [B.name, ...DIST.map(d => { const r = shot(B, SHOOTERS.jumper, d); return r.block ? 'block' : Math.round(r.clear * 100) + ''; })]));

  Object.assign(P, keep);
  return out.join('\n');
};

(async () => {
  const args = ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, args } : { args });
  const page = await browser.newPage();
  await page.route('**/*', route => {
    const u = route.request().url();
    for (const [pre, dir] of Object.entries(CDN)) if (u.startsWith(pre)) return route.fulfill({ path: dir + u.slice(pre.length), contentType: type(u) });
    if (u.startsWith('http://game.test/')) { const f = path.join(ROOT, u.slice(17).split('?')[0] || 'index.html'); return fs.existsSync(f) ? route.fulfill({ path: f, contentType: type(f) }) : route.fulfill({ status: 404, body: 'nf' }); }
    return route.abort();
  });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) {} window.requestAnimationFrame = () => 0; });
  await page.goto('http://game.test/index.html');
  await page.waitForFunction(() => window.__ready === true, null, { timeout: 60000, polling: 100 });
  const md = '# Defense sweep\n\nGenerated by `npm run sweep` from the current defaults. See the header of `tools/defense-sweep.js` for how each case is set up.\n\n' + await page.evaluate(SWEEP);
  await browser.close();
  fs.writeFileSync(path.join(__dirname, 'defense-sweep.md'), md);
  console.log(md);
})();
