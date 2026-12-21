// pass-log.js (I2): every pass in headless games of ZBall, with its distance, flight, traffic and fate.
//   ZBALL=/path/to/unpacked node pass-log.js --size 5 --seeds 1-2 [--min 10] [--out file.jsonl]
// Per pass: kind, the passer's start (ctl.pending appears) and release (ball goes free), release distance to the man it is for,
// the release speed, the nearest defender to the ball's line at the release (perpendicular, m) and his speed toward the line,
// the first defender touch in flight, and the fate: caught by the man it was for, by another team-mate, stolen, dead.
'use strict';
const path = require('path'), fs = require('fs'), ROOT = process.env.ZBALL;
const { createContext } = require(path.join(ROOT, 'sim/context'));
const args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const size = +arg('--size', 5), S = arg('--seeds', '1-1').split('-').map(Number), mins = +arg('--min', 10), out = arg('--out', null);
const GAME = `(() => {
  ${size === 5 ? 'P.fiveOn = 1; fiveWatch();' : `P.rulesMode = 'full'; teamSizeSet(${size}); if (!P.defOn) defSetOn(true, true); watchSet(true, true);`}
  for (const b of new Set([homeBot, ...players.map(p => p.bot)])) if (b) b.iqSpec = 100;
  __reseed();
  const D = window.__demo, pad = { x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }, rec = [];
  let beg = null, fl = null;
  const rt = rulesTouch; rulesTouch = function (who, p) { if (fl && !fl.touch && p && p.team !== fl.team && ctl.state === 'free') fl.touch = { t: +(simTime - fl.tr).toFixed(3), who: p.name }; return rt.apply(this, arguments); };
  const PS = ['Chest pass', 'Bounce pass', 'Lob', 'Teammate pass'];
  while (rules.phase !== 'over' && simTime < ${mins * 60 * 3}) {
    D.play(1, pad);
    const hand = ctl.state === 'held' || ctl.state === 'dribble', live = rules.phase === 'live';
    if (!fl && hand && ctl.pending && ctl.pending.kind && ctl.pending.kind !== 'shot' && !ctl.pending.finish) { if (!beg || beg.p !== CTX.att) beg = { p: CTX.att, t: simTime, inb: !!rules.inbound }; }
    else if (!fl && hand && !ctl.pending) beg = null;
    if (!fl && ctl.state === 'free' && PS.includes(loose.src) && simTime - loose.t < 1e-6 + 1 / P.hz && beg) {
      const b = ballBody.translation(), v = ballBody.linvel(), r = CTX.off, m = fivePos(r), team = beg.p.team;
      const dx = m.x - b.x, dz = m.z - b.z, L = Math.hypot(dx, dz) || 1, ux = dx / L, uz = dz / L;
      let near = null;
      for (const o of players) { if (!playerOn(o) || o.team === team) continue; const t = fivePos(o), w = fiveVel(o), ax = t.x - b.x, az = t.z - b.z, al = ax * ux + az * uz, perp = ax * -uz + az * ux;
        const seg = al < 0 ? Math.hypot(ax, az) : al > L ? Math.hypot(t.x - m.x, t.z - m.z) : Math.abs(perp);
        const toward = -Math.sign(perp) * ((w.vx || 0) * -uz + (w.vz || 0) * ux);
        if (!near || seg < near.d) near = { d: +seg.toFixed(2), along: +(al / L).toFixed(2), toward: +toward.toFixed(2), name: o.name }; }
      const rd = players.filter(o => playerOn(o) && o.team !== team).reduce((a, o) => Math.min(a, Math.hypot(fivePos(o).x - m.x, fivePos(o).z - m.z)), 99);
      fl = { team, passer: beg.p.name, to: r.name, kind: loose.src, inb: beg.inb, tb: beg.t, tr: simTime, wind: +(simTime - beg.t).toFixed(3), dist: +L.toFixed(2), speed: +Math.hypot(v.x, v.y, v.z).toFixed(2), near, recvDef: +rd.toFixed(2), recvSpeed: +Math.hypot(fiveVel(r).vx || 0, fiveVel(r).vz || 0).toFixed(2), touch: null };
      beg = null;
    }
    if (fl) {
      let fate = null;
      if (!live) fate = 'dead';
      else if (hand) fate = CTX.att.team !== fl.team ? 'stolen' : CTX.att.name === fl.to ? 'caught' : 'caught-other';
      else if (simTime - fl.tr > 4) fate = 'loose>4s';
      if (fate) { const c = ballBody.translation(); rec.push({ ...fl, fate, by: hand ? CTX.att.name : null, flight: +(simTime - fl.tr).toFixed(3), fromBegin: +(simTime - fl.tb).toFixed(3) }); fl = null; }
    }
  }
  return JSON.stringify(rec); })()`;
(async () => {
  const all = [];
  for (let seed = S[0]; seed <= (S[1] || S[0]); seed++) {
    const t0 = Date.now();
    const g = await createContext({ seed, logMax: 1e3, settings: { fiveOn: size === 5 ? 1 : 0, mateOn: true, defOn: true, rulesMode: 'full', gameMinutes: mins } });
    const r = JSON.parse(g.run(GAME)); r.forEach(x => { x.seed = seed; x.size = size; }); all.push(...r);
    console.error(`${size}v${size} seed ${seed}: ${r.length} passes, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  if (out) fs.writeFileSync(out, all.map(x => JSON.stringify(x)).join('\n') + '\n');
  const live = all.filter(x => !x.inb), n = (q, f) => q.filter(f).length;
  console.log(`${size}v${size} seeds ${S.join('-')}: ${all.length} passes (${all.length - live.length} throw-ins). Live passes by distance at release:`);
  console.log('dist m   n   caught  other  stolen  dead  touched-by-D  median flight s  median begin->catch s');
  const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
  for (const [a, b] of [[0, 3], [3, 5], [5, 7], [7, 10], [10, 14], [14, 40]]) {
    const q = live.filter(x => x.dist >= a && x.dist < b); if (!q.length) continue;
    console.log(`${String(a).padStart(2)}-${String(b).padEnd(3)} ${String(q.length).padStart(4)} ${String(n(q, x => x.fate === 'caught')).padStart(7)} ${String(n(q, x => x.fate === 'caught-other')).padStart(6)} ${String(n(q, x => x.fate === 'stolen')).padStart(7)} ${String(n(q, x => x.fate === 'dead')).padStart(5)} ${String(n(q, x => x.touch)).padStart(13)} ${med(q.filter(x => /caught/.test(x.fate)).map(x => x.flight)).toFixed(2).padStart(16)} ${med(q.filter(x => /caught/.test(x.fate)).map(x => x.fromBegin)).toFixed(2).padStart(20)}`);
  }
  const K = {}; for (const x of live) { K[x.kind] = K[x.kind] || [0, 0]; K[x.kind][0]++; if (x.fate === 'stolen') K[x.kind][1]++; }
  console.log('by kind [passes, stolen]:', JSON.stringify(K));
  const under = live.filter(x => /caught/.test(x.fate) && x.fromBegin < 0.2).length;
  console.log(`caught under 0.2 s from the passer's start: ${under} of ${n(live, x => /caught/.test(x.fate))}`);
})();
