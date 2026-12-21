// measure.js (N1): what goes over the wire today, and what rollback would cost, measured in the headless game.
//   node measure.js [size 1|2] [seed] [minutes]
// 1. Snapshot: built exactly as netHostTick builds it (the same trick as tools/snapshot-check.js), JSON like the wire,
//    every 4th physics step (120 Hz / 4 = 30 a second, the host's rate). Size in bytes (UTF-8 JSON) per snapshot.
// 2. Guest input message: the shape netGuestFrame sends, JSON.
// 3. Rollback costs: ms per physics step (bots on both sides), bugCapture() time and size, bugRestore() time,
//    and whether capture -> step N -> restore -> step N again lands on the same positions (bit for bit).
'use strict';
const G = 'C:/Games/Claude/ZBallSwarm2/work/N1/game';
const { Sim } = require(G + '/sim/sim');
const { BotController } = require(G + '/sim/controllers');
const SIZE = +(process.argv[2] || 2), SEED = +(process.argv[3] || 1), MIN = +(process.argv[4] || 2);
const SNAP = '(() => { let o; net.role = "host"; net.link = { send: s => { o = JSON.stringify(s); } }; net.snapT = 1; netHostTick(1); net.link = null; net.role = "off"; return o; })()';
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const sum = a => a.reduce((x, y) => x + y, 0);
(async () => {
  const S = { rulesMode: SIZE === 2 ? 'full' : 'half', gameMinutes: 10, mateOn: SIZE === 2, teamSize: SIZE };
  const sim = await Sim.create({ seed: SEED, settings: S, log: false });
  if (SIZE === 2) sim.run ? sim.run('teamSizeSet(2)') : sim.g.run('teamSizeSet(2)');
  const run = c => sim.g.run(c);
  run('rulesStart()');
  sim.setController('home', new BotController({ name: 'Home bot' })); sim.setController('away', new BotController({ name: 'Away bot' }));
  sim.step(120 * 3);
  const sizes = [], full = [], keys = {}; let stepMs = [];
  const steps = MIN * 60 * 120;
  for (let i = 0; i < steps; i++) {
    const t0 = process.hrtime.bigint(); sim.step(1); stepMs.push(Number(process.hrtime.bigint() - t0) / 1e6);
    if (i % 4) continue;
    const s = run(SNAP); if (!s) continue;
    const b = Buffer.byteLength(s); sizes.push(b);
    const o = JSON.parse(s);
    if (o.P) full.push(b);
    for (const k in o) keys[k] = (keys[k] || 0) + Buffer.byteLength(JSON.stringify(o[k]));
    if (o.o) for (const k in o.o) keys['o.' + k] = (keys['o.' + k] || 0) + Buffer.byteLength(JSON.stringify(o.o[k]));
  }
  const n = sizes.length, mean = sum(sizes) / n;
  const out = { size: SIZE, seed: SEED, simMinutes: MIN, snapshots: n,
    snapBytes: { mean: Math.round(mean), median: pct(sizes, 0.5), p95: pct(sizes, 0.95), max: Math.max(...sizes), min: Math.min(...sizes) },
    withSettings: { count: full.length, mean: full.length ? Math.round(sum(full) / full.length) : 0 },
    kbitPerSecPerGuest_at30Hz: Math.round(mean * 30 * 8 / 1000),
    shareByPart: Object.fromEntries(Object.entries(keys).sort((a, b) => b[1] - a[1]).slice(0, 18).map(([k, v]) => [k, Math.round(v / n)])),
    stepMs: { mean: +(sum(stepMs) / stepMs.length).toFixed(3), p95: +pct(stepMs, 0.95).toFixed(3), p99: +pct(stepMs, 0.99).toFixed(3), max: +Math.max(...stepMs).toFixed(2) } };
  // guest input message, as netGuestFrame builds it (counters grown to typical size)
  const inMsg = { k: 'in', x: 0.7071, z: -0.7071, m: 1, sprint: true, protect: false, rs: { x: 0.12, y: -0.98, m: 0.99 }, rh: 412, rhOk: true, pass: 37, jump: 12, lob: 3, bounce: 4, shoot: 25, reset: 0, dribble: 9 };
  out.inputBytes = Buffer.byteLength(JSON.stringify(inMsg));
  out.inputKbitAt60 = +(out.inputBytes * 60 * 8 / 1000).toFixed(1);
  // rollback costs
  const cap = [], res = [], capBytes = []; let same = 0, diff = 0, maxDev = 0;
  const POS = '(() => JSON.stringify([ballBody.translation(), ...players.map(p => p.body ? p.body.translation() : null), simTime, score]))()';
  for (let k = 0; k < 10; k++) {
    sim.step(120 * 2);
    let t0 = process.hrtime.bigint();
    const snap = run('JSON.stringify(bugCapture())');
    cap.push(Number(process.hrtime.bigint() - t0) / 1e6); capBytes.push(Buffer.byteLength(snap));
    const ctrlState = JSON.stringify([sim.controllers.home, sim.controllers.away].map(c => c && c.bot ? 1 : 0));
    sim.step(24); const a = run(POS);
    t0 = process.hrtime.bigint();
    run('bugRestore(' + snap + ')');
    res.push(Number(process.hrtime.bigint() - t0) / 1e6);
    sim.step(24); const b = run(POS);
    if (a === b) same++; else {
      diff++;
      const A = JSON.parse(a), B = JSON.parse(b);
      const d = (p, q) => p && q ? Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) : 0;
      maxDev = Math.max(maxDev, d(A[0], B[0]), ...A.slice(1, -2).map((p, i) => d(p, B[i + 1])));
    }
  }
  out.rollback = { captureMs: { median: +pct(cap, 0.5).toFixed(1), max: +Math.max(...cap).toFixed(1) }, captureKB: Math.round(pct(capBytes, 0.5) / 1024),
    restoreMs: { median: +pct(res, 0.5).toFixed(1), max: +Math.max(...res).toFixed(1) },
    replay24stepsSame: same, replay24stepsDifferent: diff, maxDeviationMetres: +maxDev.toFixed(4) };
  console.log(JSON.stringify(out, null, 1));
})().catch(e => { console.error(e); process.exit(1); });
