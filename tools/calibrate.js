// Shot calibration: measures what the real physics does with an aimed shot, so the stats model can
// turn "this shot should go in 42% of the time" into an aim spread that really makes 42%.
//
//   npm run calibrate             fire the grid (a few minutes) and write tools/calibration/
//   npm run calibrate -- --tables rebuild the tables from the saved make map, no shooting
//   npm run calibrate -- --check  also fire real randomised shots through basketAim and compare
//                                 their make rate with what the map predicts
//   npm run calibrate -- --verify also play planned shots through the game's own modelShotAim from
//                                 random spots on both halves and count any whose real result
//                                 differs from the roll (should be none)
//
// How it works. The game misses on purpose by moving the aim point: basketAim() picks a point
// `long` metres past the rim centre and `side` metres across, and the release solver throws the
// ball through it. After release the physics is real. So for each spot (distance, angle around the
// hoop, release height) this fires one shot at every aim point on a fine grid and records make or
// miss: the make map. A make chance for any spread is then exact arithmetic over that map (the share
// of the Gaussian aim cloud that lands on "make" cells), with no sampling noise.
//
// Re-run it whenever a value that changes ball flight or the rim changes (drag, spin, rim and board
// bounce, release angles). The map records every tuning value it was made with, and the tables say
// when the game's defaults no longer match.
const fs = require('fs'), path = require('path');
const { open, launch, ROOT } = require('./page');
const M = require('../src/shotmodel.js');
const OUT = path.join(__dirname, 'calibration');
const MAP = path.join(OUT, 'make-map.json');
const GAME_MAP = path.join(ROOT, 'src', 'shotmap.js');
const args = process.argv.slice(2);

// Spots: distance from the rim centre (m), angle around the hoop (0 = straight on from the top of
// the key, 90 = level with the rim, toward the sideline), release height (m: 3.3 is a jump shot at
// the default hop, 2.4 a set shot or the admin test shot).
const GRID = {
  dists: [0.75, 1.5, 2.5, 3.5, 4.5, 5.5, 6.25, 6.75, 7.5, 8.5, 10],
  angles: [0, 45, 85],
  heights: [3.3, 2.4],
  long: { from: -0.7, to: 0.9, step: 0.025 },   // m past (+) or short of (-) the rim centre
  side: { from: -0.5, to: 0.5, step: 0.025 },   // m across; straight-on spots only fire side >= 0 and mirror it
};
const WORKERS = Math.max(1, Math.min(4, require('os').cpus().length - 1));

// In the page: fire one shot from a spot at an exact aim point and step the physics until the
// shot tracker calls make or miss. Nobody can pick the ball up while it flies.
function installFire() {
  if (typeof def !== 'undefined' && def.on) defSetOn(false, true);   // nothing on court but the ball
  window.__cal = (spot, aims) => {
    const H = HOOPS[0], a = spot.ang * Math.PI / 180;
    const ox = -Math.cos(a), oz = Math.sin(a);                     // unit vector from the hoop to the shooter
    const from = { x: H.x + ox * spot.d, y: spot.h, z: H.z + oz * spot.d };
    const tx = -ox, tz = -oz;                                       // toward the hoop
    let bits = '';
    for (const [lo, si] of aims) {
      const aim = { x: H.x + tx * lo - tz * si, y: H.y, z: H.z + tz * lo + tx * si, long: lo, side: si, h: H };
      if (ctl.state !== 'free') setState('free', 'calibration');
      ctl.cooldown = 1e9; mate.cooldown = 1e9;
      ballBody.setTranslation(from, true); ballBody.setGravityScale(1, true);
      const sv = shotVelocity(from, aim, { x: 0, y: 0, z: 0 });
      ballBody.setLinvel(sv.v, true);
      const vh = Math.hypot(sv.v.x, sv.v.z) || 1;
      ballBody.setAngvel({ x: -(sv.v.z / vh) * P.shotSpin, y: 0, z: (sv.v.x / vh) * P.shotSpin }, true);
      Object.assign(ballState, { peak: null, bounces: 0, rising: false });
      const m0 = score.makes;
      startShotTrack(from, aim, 'test');
      for (let n = 0; track && n < 1200; n++) stepPhysics(1 / P.hz);
      if (track) endShot(false, 'calibration timeout');
      bits += score.makes > m0 ? '1' : '0';
    }
    __log.clear();
    return bits;
  };
  window.__calAim = (from, aim, H) => {
    if (ctl.state !== 'free') setState('free', 'calibration');
    ctl.cooldown = 1e9; mate.cooldown = 1e9;
    ballBody.setTranslation(from, true); ballBody.setGravityScale(1, true);
    const sv = shotVelocity(from, aim, { x: 0, y: 0, z: 0 });
    ballBody.setLinvel(sv.v, true);
    const vh = Math.hypot(sv.v.x, sv.v.z) || 1;
    ballBody.setAngvel({ x: -(sv.v.z / vh) * P.shotSpin, y: 0, z: (sv.v.x / vh) * P.shotSpin }, true);
    Object.assign(ballState, { peak: null, bounces: 0, rising: false });
    const m0 = score.makes;
    startShotTrack(from, Object.assign({ h: H }, aim), 'test');
    for (let n = 0; track && n < 1200; n++) stepPhysics(1 / P.hz);
    if (track) endShot(false, 'calibration timeout');
    if (__log.size() > 2000) __log.clear();
    return score.makes > m0 ? '1' : '0';
  };
}
const axis = r => { const a = []; for (let v = r.from; v <= r.to + 1e-9; v += r.step) a.push(+v.toFixed(4)); return a; };

async function fireGrid() {
  const L = axis(GRID.long), S = axis(GRID.side);
  const spots = [];
  for (const h of GRID.heights) for (const ang of GRID.angles) for (const d of GRID.dists) spots.push({ d, ang, h, mirror: ang === 0 });
  const browser = await launch();
  const pages = await Promise.all(Array.from({ length: WORKERS }, () => open(browser, ROOT, { freeze: true })));
  for (const { page } of pages) await page.evaluate(installFire);
  const tuning = await pages[0].page.evaluate(() => JSON.parse(JSON.stringify(P)));
  const maps = new Array(spots.length); let next = 0, done = 0; const t0 = Date.now();
  await Promise.all(pages.map(async ({ page }) => {
    while (next < spots.length) {
      const i = next++, s = spots[i];
      const side = s.mirror ? S.filter(v => v >= 0) : S;
      const aims = []; for (const lo of L) for (const si of side) aims.push([lo, si]);
      const bits = await page.evaluate(([spot, a]) => window.__cal(spot, a), [s, aims]);
      maps[i] = { d: s.d, ang: s.ang, h: s.h, mirror: s.mirror, side: side.length, bits };
      done++; process.stdout.write('\r' + done + '/' + spots.length + ' spots, ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s   ');
    }
  }));
  const errors = pages.flatMap(p => p.errors).filter(e => !/Failed to load resource/.test(e));
  await browser.close();
  if (errors.length) { console.log('\nPage errors:\n' + errors.join('\n')); process.exitCode = 1; }
  console.log('');
  return { made: new Date().toISOString(), grid: GRID, tuning, maps };
}

// Fire real shots the way the game does (basketAim with a quality and bias, seeded randomness)
// and compare their make rate with the map's prediction for the same spread.
async function check(data) {
  const cases = [];
  for (const d of [2.5, 4.5, 6.75]) for (const q of [0.4, 0.7, 0.85]) cases.push({ d, ang: 0, h: 3.3, q, bias: 0 });
  cases.push({ d: 6.75, ang: 45, h: 3.3, q: 0.7, bias: -0.1 }, { d: 6.75, ang: 85, h: 3.3, q: 0.7, bias: 0.1 });
  const N = 400;
  const browser = await launch();
  const { page } = await open(browser, ROOT, { freeze: true });
  await page.evaluate(installFire);
  console.log('\nCheck: ' + N + ' randomised shots per case through basketAim, against the map\n');
  console.log('spot                         quality  bias   fired   map    diff');
  for (const c of cases) {
    const got = await page.evaluate(([c, N]) => {
      const H = HOOPS[0], a = c.ang * Math.PI / 180, ox = -Math.cos(a), oz = Math.sin(a);
      const from = { x: H.x + ox * c.d, y: c.h, z: H.z + oz * c.d };
      const aims = [];
      for (let i = 0; i < N; i++) { nextShot = { q: c.q, bias: c.bias }; const aim = basketAim(from); aims.push([aim.long, aim.side]); }
      const bits = window.__cal(c, aims);
      return bits.split('').filter(b => b === '1').length / N;
    }, [c, N]);
    const map = data.maps.find(m => m.d === c.d && m.ang === c.ang && m.h === c.h);
    const sp = M.spreadFromQuality(c.q, data.tuning);
    const want = M.chanceFromMap(map, data.grid, sp.long, sp.side, data.tuning.shotAimDepth + c.bias);
    const se = Math.sqrt(want * (1 - want) / N);
    console.log((c.d + ' m, ' + c.ang + '°, ' + c.h + ' m high').padEnd(29) + String(c.q).padEnd(9) + (c.bias >= 0 ? '+' : '') + c.bias.toFixed(2).padEnd(6) + (got * 100).toFixed(1).padStart(5) + '%' + (want * 100).toFixed(1).padStart(6) + '%' + ((got - want) * 100).toFixed(1).padStart(7) + (Math.abs(got - want) > 2.5 * se ? '  <- outside 2.5 standard errors' : ''));
  }
  await browser.close();
}

// The page's copy of the map: bits packed and base64'd (about a sixth of the JSON), unpacked at load.
function writeGameMap(data) {
  const maps = data.maps.map(m => ({ d: m.d, ang: m.ang, h: m.h, mirror: m.mirror, side: m.side, n: m.bits.length, b64: M.packBits(m.bits) }));
  const keys = ['shotAngleNear', 'shotAngleFar', 'shotMinEntry', 'shotMaxApex', 'shotSpin', 'airDrag', 'magnus', 'gravity', 'ballRadius', 'ballMass', 'restitution', 'rimBounce', 'rimGrip', 'boardBounce', 'boardGrip', 'netDrag', 'hz'];
  const tuning = {}; for (const k of keys) tuning[k] = data.tuning[k];
  const js = '// shotmap.js: GENERATED by tools/calibrate.js (npm run calibrate) on ' + data.made.slice(0, 10) + '. Do not edit.\n' +
    '// The measured make map: for each spot (distance, angle round the hoop, release height), which aim points went in.\n' +
    '// The shot stats model picks aims from it. Made with these flight and rim values; it warns when they no longer match.\n' +
    "'use strict';\n" +
    'const SHOT_MAP = (function () {\n' +
    '  const data = ' + JSON.stringify({ made: data.made, grid: data.grid, tuning, maps }) + ';\n' +
    '  for (const m of data.maps) m.bits = unpackBits(m.b64, m.n);\n' +
    '  return data;\n' +
    '})();\n' +
    '{ const off = Object.keys(SHOT_MAP.tuning).filter(k => P[k] !== SHOT_MAP.tuning[k]); if (off.length) log(\'WARN\', \'Shot make map was measured with different \' + off.join(\', \') + \': planned makes and misses may not hold. Run npm run calibrate.\'); }\n';
  fs.writeFileSync(GAME_MAP, js);
  console.log('Game map written: ' + path.relative(ROOT, GAME_MAP) + ' (' + (js.length / 1024).toFixed(0) + ' KB)');
}

// Planned shots through the game's own code, from random spots on both halves, both release heights.
async function verify() {
  const N = +(args.find(a => /^--n=/.test(a)) || '--n=600').slice(4);
  const browser = await launch();
  const { page, errors } = await open(browser, ROOT, { freeze: true });
  await page.evaluate(installFire);
  const r = await page.evaluate(N => {
    let rs = 99; const rnd = () => { rs = (rs * 16807) % 2147483647; return rs / 2147483647; };
    const out = { n: 0, wrong: 0, fallback: 0, makes: 0, rows: [] };
    for (let i = 0; i < N; i++) {
      const H = HOOPS[rnd() < 0.5 ? 0 : 1], d = 1 + rnd() * 8.5, a = rnd() * 88 * Math.PI / 180, zs = rnd() < 0.5 ? 1 : -1;
      const from = { x: H.x - H.s * Math.cos(a) * d, y: rnd() < 0.75 ? 3.25 + rnd() * 0.1 : 2.35 + rnd() * 0.1, z: H.z + zs * Math.sin(a) * d };
      if (Math.abs(from.z) > 7.3) continue;
      const made = rnd() < 0.5, res = ['green', 'early', 'late'][Math.floor(rnd() * 3)], meter = { result: res, bad: res === 'green' ? 0 : rnd() };
      const f = spotFrame(from, H), pa = planAim(SHOT_MAP, { d: f.d, ang: f.ang, h: from.y }, made, meter, P.shotAimDepth, rnd);
      if (!pa) { out.fallback++; continue; }
      const dx = H.x - from.x, dz = H.z - from.z, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, side = pa.side * f.sideSign;
      const aim = { x: H.x + ux * pa.long - uz * side, y: H.y, z: H.z + uz * pa.long + ux * side };
      const got = window.__calAim(from, aim, H) === '1';
      out.n++; out.makes += made; if (got !== made) { out.wrong++; out.rows.push([d.toFixed(2), (a * 180 / Math.PI).toFixed(0), from.y.toFixed(2), made ? 'make' : 'miss', res, pa.long.toFixed(3), pa.side.toFixed(3)].join(' ')); }
    }
    return out;
  }, N);
  await browser.close();
  console.log('\nVerify: ' + r.n + ' planned shots (' + r.makes + ' makes), ' + r.wrong + ' did something other than the roll, ' + r.fallback + ' spots had no aim point (game falls back to the spread aim).');
  for (const row of r.rows.slice(0, 20)) console.log('  ' + row);
  const bad = errors.filter(e => !/Failed to load resource/.test(e)); if (bad.length) console.log(bad.join('\n'));
  if (r.wrong > r.n * 0.005) process.exitCode = 1;   // the rim is chaotic: about 1 in 1,000 near-edge aims can still flip
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  let data;
  if (args.includes('--verify-only')) return verify();
  if (args.includes('--tables') || args.includes('--check-only')) data = JSON.parse(fs.readFileSync(MAP, 'utf8'));
  else { data = await fireGrid(); fs.writeFileSync(MAP, JSON.stringify(data)); console.log('Make map written: ' + path.relative(ROOT, MAP)); }
  writeGameMap(data);
  const md = M.calibrationReport(data);
  fs.writeFileSync(path.join(OUT, 'tables.md'), md);
  console.log('Tables written: ' + path.relative(ROOT, path.join(OUT, 'tables.md')));
  if (args.includes('--check') || args.includes('--check-only')) await check(data);
  if (args.includes('--verify')) await verify();
})();
