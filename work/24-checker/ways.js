// ways.js GAME KIND N SEED: question 2 again, own code. KIND: sandbox (man2.js alone, 120 steps a second) or 0, 1, 2, 3 (P.manIn in the patched game, no ball, alone).
// N moments a case, each from its own standing time and direction (seeded; the same list for every KIND). Prints one JSON line of every single value.
const [GAME, KIND, N, SEED] = process.argv.slice(2), path = require('path'), R20 = path.join(__dirname, '../20-researcher/');
let s = +SEED * 7919 + 3; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
const DT = 1 / 120;
async function maker() {
  if (KIND === 'sandbox') { const fs = require('fs'), POOL = new Function(fs.readFileSync(R20 + 'pool-turns.js', 'utf8').replace(/if\s*\(typeof module.*/, '') + ';return POOL_DATA')(), M = require(R20 + 'man2.js')(POOL, { own: /^(102_|[MF]\d_)/ });
    return async () => { const m = M.make({}); return { step(x, z) { M.step(m, { x, z }, DT); }, at: () => ({ x: m.x, z: m.z, mx: m.x, mz: m.z }), log: () => m.log }; }; }
  const { Sim } = require(GAME + '/sim/sim.js'), { ScriptedController, NEUTRAL } = require(GAME + '/sim/controllers.js');
  return async () => { const sim = await Sim.create({ seed: 1, log: false, settings: { rulesMode: 'off', manIn: +KIND, manNoBall: 1 } }); sim.run('defSetOn(false,true);mateSetOn(false,true)');
    let st = [0, 0]; sim.setController('you', new ScriptedController(sm => { const l = Math.hypot(...st); if (l < 1e-6) return NEUTRAL; const q = sm.stick(st[0], st[1]); return { ...NEUTRAL, x: q.x * l, y: q.y * l }; }));
    sim.run('playerBody.setTranslation({x:0,y:playerBody.translation().y,z:0},true)');
    const get = sim.run('()=>{const t=playerBody.translation(),m=CTX.att.man&&CTX.att.man.act&&CTX.att.man.m;return {x:t.x,z:t.z,mx:m?m.x:t.x,mz:m?m.z:t.z,k:P.plHeight/1.9}}'), log = sim.run('()=>CTX.att.man&&CTX.att.man.m?CTX.att.man.m.log:[]');
    return { step(x, z) { st = [x, z]; sim.step(1); }, at: () => { const a = get(); if (a.k !== 1) { a.mx *= a.k; a.mz *= a.k; } return a; }, log }; };
}
(async () => {
  const make = await maker(), out = { start15: [], start35: [], first: [], back15: [], back35: [], runson: [], stand: [], stopsin: [], side45: [], side80: [], fit80: [], fitq: [], gapStart: [], gap45: [], gapq: [] };
  const speed = (tr, i, ux, uz, w = 6) => { const a = tr[Math.max(0, i - w)], b = tr[i], h = (i - Math.max(0, i - w)) * DT || 1; return ux === undefined ? Math.hypot(b.mx - a.mx, b.mz - a.mz) / h : ((b.mx - a.mx) * ux + (b.mz - a.mz) * uz) / h; };
  const gaps = (tr, o) => { for (let i = 0; i < tr.length; i += 6) o.push(Math.hypot(tr[i].x - tr[i].mx, tr[i].z - tr[i].mz)); };
  for (let n = 0; n < +N; n++) {
    const a = rnd() * 2 * Math.PI, ux = Math.sin(a), uz = Math.cos(a), wait = 1 + rnd(), run = 1.2 + 0.4 * rnd(); let W;
    const go = (sec, x, z, tr) => { for (let i = 0, k = Math.round(sec / DT); i < k; i++) { W.step(x, z); if (tr) tr.push(W.at()); } };
    // start, thrown right back, let go
    W = await make(); go(wait, 0, 0); let tr = [W.at()]; go(run, ux, uz, tr); const f = v => { const i = tr.findIndex((_, i) => i > 5 && speed(tr, i, ux, uz) >= v); return i < 0 ? null : i * DT; };
    out.start15.push(f(1.5)); out.start35.push(f(3.5)); out.first.push((i => i < 0 ? null : i * DT)(tr.findIndex(p => Math.hypot(p.mx - tr[0].mx, p.mz - tr[0].mz) > 0.03))); gaps(tr, out.gapStart);
    tr = [W.at()]; go(1.6, -ux, -uz, tr); out.back15.push((i => i < 0 ? null : i * DT)(tr.findIndex((_, i) => i > 5 && speed(tr, i, -ux, -uz) >= 1.5))); out.back35.push((i => i < 0 ? null : i * DT)(tr.findIndex((_, i) => i > 5 && speed(tr, i, -ux, -uz) >= 3.5)));
    out.runson.push(Math.max(...tr.map(p => (p.mx - tr[0].mx) * ux + (p.mz - tr[0].mz) * uz)));
    tr = [W.at()]; go(2.5, 0, 0, tr); { let i = tr.length - 1; while (i > 0 && speed(tr, i) < 0.3) i--; out.stand.push(i * DT); out.stopsin.push(Math.hypot(tr.at(-1).mx - tr[0].mx, tr.at(-1).mz - tr[0].mz)); }
    // side to side: the first throw is left out; metres between the turning points along the line
    for (const [T, key, gk] of [[0.45, 'side45', 'gap45'], [0.8, 'side80', null]]) { W = await make(); go(wait, 0, 0); tr = [W.at()]; let sg = 1; const n0 = W.log().length; for (let k = 0; k < 9; k++) { go(T, ux * sg, uz * sg, tr); sg = -sg; }
      const q = tr.map(p => (p.mx - tr[0].mx) * ux + (p.mz - tr[0].mz) * uz), K = Math.round(T / DT); let sum = 0; for (let k = 2; k < 9; k++) { const w = q.slice(1 + (k - 1) * K, 1 + (k + 1) * K); sum += Math.max(...w) - Math.min(...w); } out[key].push(sum / 7);
      if (gk) gaps(tr, out[gk]); else out.fit80.push(...[...W.log()].slice(n0).map(e => e.fit).filter(Number.isFinite)); }
    // quick stick: a new way every 0.25 to 0.6 s, 6 s
    W = await make(); go(wait, 0, 0); tr = [W.at()]; { const n0 = W.log().length; let t = 0; while (t < 6) { const h = 0.25 + 0.35 * rnd(), b = rnd() * 6.283; go(h, Math.sin(b), Math.cos(b), tr); t += h; } gaps(tr, out.gapq); out.fitq.push(...[...W.log()].slice(n0).map(e => e.fit).filter(Number.isFinite)); }
  }
  console.log(JSON.stringify({ KIND, SEED, out }));
})();
