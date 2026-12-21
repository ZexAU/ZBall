// shot-phys.js: P5's staged case (switch shotPhys). No defender, no bot: the ball is fired from a release point through the game's
// own solver (shotVelocity) and P5's release (shotPhysRelease), and the real ball, rim, board and net say make or miss.
//   1. Timing: for each spot, which releases go in, in ms from the green's centre (+ late), at ratings 50, 75 and 99:
//      a green release against a late one, as the brief asks. The green itself (meterGreenSize x meterFill, widened by the rating)
//      is printed beside it, so you can see how much of the green goes in from where.
//   2. The hand: the same spots, a release on the green's centre, at contests 0 to 1 (arc lift and side push as the sliders say).
//   node tools/shot-phys.js [--set key=value,...]
'use strict';
const { createContext } = require('../sim/context');
const SETS = (() => { const i = process.argv.indexOf('--set'), o = {}; if (i < 0) return {}; for (const kv of (process.argv[i + 1] || '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); o[k] = isNaN(+v) ? v : +v; } return o; })();
(async () => {
  const g = await createContext({ seed: 1, log: false, settings: SETS });
  const out = g.run(`(() => {
    if (typeof def !== 'undefined' && def.on) defSetOn(false, true);
    const H = HOOPS[0];
    const fire = (d, ang, h, e) => {
      const a = ang * Math.PI / 180, ox = -Math.cos(a), oz = Math.sin(a), from = { x: H.x + ox * d, y: h, z: H.z + oz * d };
      const aim = { x: H.x - ox * P.shotAimDepth, y: H.y, z: H.z - oz * P.shotAimDepth, h: H };
      if (ctl.state !== 'free') setState('free', 'staged');
      ctl.cooldown = 1e9; mate.cooldown = 1e9;
      ballBody.setTranslation(from, true); ballBody.setGravityScale(1, true);
      if (e.run) e = { ...e, carry: { x: -ox * e.run, y: 0, z: -oz * e.run } };   // a layup's run, toward the rim
      const v = shotPhysRelease(shotVelocity(from, aim, { x: 0, y: 0, z: 0 }, e.arc || 0).v, e);
      ballBody.setLinvel(v, true);
      const vh = Math.hypot(v.x, v.z) || 1;
      ballBody.setAngvel({ x: -(v.z / vh) * P.shotSpin, y: 0, z: (v.x / vh) * P.shotSpin }, true);
      Object.assign(ballState, { peak: null, bounces: 0, rising: false });
      const m0 = score.makes;
      startShotTrack(from, aim, 'test');
      for (let n = 0; track && n < 1200; n++) stepPhysics(1 / P.hz);
      if (track) endShot(false, 'staged timeout');
      if (__log.size() > 2000) __log.clear();
      return score.makes > m0;
    };
    const spots = [[1.5, 0, 3.0, '1.5 m (close)'], [4.5, 0, 3.35, '4.5 m'], [6.0, 45, 3.35, '6 m, 45°'], [7.0, 0, 3.35, '7 m three'], [6.7, 85, 3.35, 'corner three'], [8.5, 0, 3.35, '8.5 m deep']];
    const L = [];
    L.push('## 1. Timing: which releases go in (ms from the green centre, + late), open, set feet', '');
    L.push('Green for a rating: half width = meterGreenSize x meterFill / 2 x the rating factor. shotPhysTimeSpeed ' + P.shotPhysTimeSpeed + ', meter fill ' + P.meterFill + ' s, green ' + P.meterGreenSize + '.', '');
    L.push('| spot | rating | green (ms) | goes in from | to | share of the green that goes in |', '|---|---:|---:|---:|---:|---:|');
    for (const [d, ang, h, name] of spots) for (const r of [50, 75, 99]) {
      const prec = shotPhysPrecision(r), half = P.meterGreenSize * P.meterFill / 2 * prec * 1000;
      let lo = null, hi = null; const res = [];
      for (let ms = -150; ms <= 150; ms += 2) { const ok = fire(d, ang, h, { speed: P.shotPhysTimeSpeed * ms / 1000 / prec, arc: 0, side: 0, carry: null }); res.push([ms, ok]); if (ok) { if (lo === null) lo = ms; hi = ms; } }
      const inG = res.filter(([ms]) => Math.abs(ms) <= half), sh = inG.filter(x => x[1]).length / Math.max(1, inG.length);
      const gaps = lo === null ? '' : res.filter(([ms, ok]) => ms > lo && ms < hi && !ok).length ? ' (with misses between)' : '';
      L.push('| ' + name + ' | ' + r + ' | ±' + half.toFixed(0) + ' | ' + (lo === null ? 'none' : (lo > 0 ? '+' : '') + lo) + ' | ' + (hi === null ? '' : (hi > 0 ? '+' : '') + hi + gaps) + ' | ' + Math.round(sh * 100) + '% |');
    }
    L.push('', '## 2. The hand: a release on the green centre, by contest (arc +' + P.shotPhysContestArc + '° and ' + P.shotPhysContestSide + '° aside at a full contest)', '');
    const cs = [0, 0.2, 0.4, 0.5, 0.6, 0.7, 0.8, 1];
    L.push('| spot | ' + cs.map(c => 'c ' + c).join(' | ') + ' |', '|---|' + cs.map(() => '---:').join('|') + '|');
    for (const [d, ang, h, name] of spots) L.push('| ' + name + ' | ' + cs.map(c => fire(d, ang, h, { speed: 0, arc: c * P.shotPhysContestArc * Math.PI / 180, side: c * P.shotPhysContestSide * Math.PI / 180, carry: null }) ? 'in' : 'miss').join(' | ') + ' |');
    for (const ms of [-20, 20, 50]) {
      L.push('', 'And with the release ' + Math.abs(ms) + ' ms ' + (ms < 0 ? 'early' : 'late') + ' (rating 75; the hand rushes it x(1 + ' + P.shotPhysContestSpread + ' x contest)), by contest:', '');
      L.push('| spot | ' + cs.map(c => 'c ' + c).join(' | ') + ' |', '|---|' + cs.map(() => '---:').join('|') + '|');
      for (const [d, ang, h, name] of spots) L.push('| ' + name + ' | ' + cs.map(c => fire(d, ang, h, { speed: P.shotPhysTimeSpeed * ms / 1000 * (1 + P.shotPhysContestSpread * c), arc: c * P.shotPhysContestArc * Math.PI / 180, side: c * P.shotPhysContestSide * Math.PI / 180, carry: null }) ? 'in' : 'miss').join(' | ') + ' |');
    }
    L.push('', '## 3. A layup (0.8 m out, let go 3.0 m high): how fast the run, how hard the hand, by close rating', '');
    L.push('A run of r m/s keeps shotPhysLayupCarry (' + P.shotPhysLayupCarry + ') x r / precision in the ball; a hand c lets it go shotPhysLayupRush (' + P.shotPhysLayupRush + ' s) x c early, rushed x(1 + ' + P.shotPhysContestSpread + ' c), and ' + P.shotPhysContestArc + '° steeper and ' + P.shotPhysContestSide + '° aside at c 1.', '');
    const runs = [0, 2, 4, 6, 8];
    L.push('| rating, contest | ' + runs.map(r => r + ' m/s').join(' | ') + ' |', '|---|' + runs.map(() => '---:').join('|') + '|');
    for (const r of [50, 75, 99]) for (const c of [0, 0.4, 0.7, 1]) {
      const prec = shotPhysPrecision(r), sp = 1 + P.shotPhysContestSpread * c;
      L.push('| ' + r + ', c ' + c + ' | ' + runs.map(run => fire(0.8, 0, 3.0, { speed: P.shotPhysTimeSpeed * (-P.shotPhysLayupRush * c) / prec * sp, arc: c * P.shotPhysContestArc * Math.PI / 180, side: c * P.shotPhysContestSide * Math.PI / 180, run: run * P.shotPhysLayupCarry / prec }) ? 'in' : 'miss').join(' | ') + ' |');
    }
    return L.join('\\n');
  })()`);
  console.log(out);
})().catch(e => { console.error(e); process.exit(1); });
