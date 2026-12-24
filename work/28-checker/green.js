// The same hold of the right stick, him and today's man, at random moments of the dribble: where the meter stands when it is let go (green begins and ends as the log says)
'use strict';
const { visit, rng, step, q } = require('./lib'), UP = { x: 0, y: 1, m: 1 };
(async () => { const g = await visit(9, 0); 
  for (const hold of [0.42, 0.46, 0.5, 0.54, 0.58, 0.62, 0.66, 0.7]) { const out = []; for (const today of [true, false]) { const r = rng(77), M = []; let green = 0, late = 0, band = ''; for (let i = 0; i < 50; i++) {
    g.run(`ctl.pending = null; pl.finGather = null; Object.assign(stickShot, newStickShot()); setState('free','c'); P.newMan = 1; nmReset({ x: 4, z: 0, yaw: 1, ball: true });` + (today ? 'nmSet(false);' : '')); const a = r() * 6.28, T = 0.9 + r(), n0 = +g.run('window.__log.lines().length');
    for (let s = 0; s < 330; s++) { const t = s / 120, go = t < T + 0.2; step(g, { x: go ? Math.sin(a) : 0, y: go ? Math.cos(a) : 0, ...(t >= T && t < T + hold ? { rs: UP } : {}) }); }
    const L = JSON.parse(g.run('JSON.stringify(window.__log.lines().slice(-40).filter(l => /Meter released at/.test(l)).slice(-1))')); if (!L.length) continue; const m = L[0].match(/at (\d+)%.*green (\d+)-(\d+)%/); if (!m) continue; band = m[2] + '-' + m[3]; M.push(+m[1]); if (+m[1] >= +m[2] && +m[1] <= +m[3]) green++; else if (+m[1] > +m[3]) late++; }
    out.push(`${today ? 'today\'s' : 'him'}: green ${green}, early ${M.length - green - late}, late ${late} of ${M.length}, meter ${q(M, 0)} to ${q(M, 1)}%, middle ${q(M, .5)}% (green ${band})`); } console.log(`held ${hold} s | ` + out.join(' | ')); } })();
