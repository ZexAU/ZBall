// rollback.js (N1): can the game go back and play the same steps again, the way rollback netcode needs?
//   node rollback.js [seed] [trials] [steps]
// A 2v2 of the game's own bots (Watch, full court, as tools/replay-check.js sets it up) is stepped with the game's own
// loop (window.__demo.play: controlFrame + stepPhysics). Each trial: bugCapture() (the bug log's whole-state save) ->
// play N steps -> positions A -> bugRestore() -> play N steps -> positions B. Same = bit for bit.
// Two runs: RNG as the game has it (the seeded Math.random of sim/context.js, whose position bugCapture does not save),
// and with a Math.random whose position this script saves and puts back with the capture.
// Also times: one step, bugCapture, bugRestore, and N steps played again.
'use strict';
const G = 'C:/Games/Claude/ZBallSwarm2/work/N1/game';
const { createContext } = require(G + '/sim/context');
const SEED = +(process.argv[2] || 1), TRIALS = +(process.argv[3] || 12), N = +(process.argv[4] || 24);
const ms = t0 => Number(process.hrtime.bigint() - t0) / 1e6;
const med = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
async function one(saveRng) {
  const g = await createContext({ seed: SEED, log: false, settings: { gameMinutes: 10 } });
  const run = c => g.run(c);
  run(`P.rulesMode = 'full'; teamSizeSet(2); if (!P.defOn) defSetOn(true, true); watchSet(true, true); rulesStart();`);
  if (saveRng) run(`(() => { let s = ${SEED * 7919 + 1}; Math.random = () => (s = s * 48271 % 2147483647) / 2147483647; globalThis.__rng = { get: () => s, set: v => { s = v; } }; })()`);
  const PAD = '{ x: 0, y: 0, sprint: false, protect: false, rs: { x: 0, y: 0, m: 0 } }';
  const play = n => run(`window.__demo.play(${n}, ${PAD})`);
  const POS = `JSON.stringify([ballBody.translation(), ...players.map(p => p.body ? p.body.translation() : null), simTime, ctl.state])`;
  play(120 * 3);
  // step time
  const st = []; for (let i = 0; i < 600; i++) { const t0 = process.hrtime.bigint(); play(1); st.push(ms(t0)); }
  const cap = [], res = [], rep = [], kb = []; let same = 0, diff = 0, maxDev = 0, firstDiff = [];
  for (let k = 0; k < TRIALS; k++) {
    play(120 * 2);
    let t0 = process.hrtime.bigint();
    const snap = run('JSON.stringify(bugCapture())'); cap.push(ms(t0)); kb.push(Buffer.byteLength(snap) / 1024);
    const r0 = saveRng ? run('__rng.get()') : 0;
    play(N); const a = run(POS);
    t0 = process.hrtime.bigint(); run('bugRestore(' + snap + ')'); if (saveRng) run('__rng.set(' + r0 + ')'); res.push(ms(t0));
    t0 = process.hrtime.bigint(); play(N); rep.push(ms(t0));
    const b = run(POS);
    if (a === b) same++; else {
      diff++;
      const A = JSON.parse(a), B = JSON.parse(b), d = (p, q) => p && q ? Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) : 0;
      maxDev = Math.max(maxDev, d(A[0], B[0]), ...A.slice(1, -2).map((p, i) => d(p, B[i + 1])));
      if (firstDiff.length < 2) firstDiff.push({ a: A[A.length - 1], b: B[B.length - 1] });
    }
  }
  return { saveRng, stepMs: { median: +med(st).toFixed(3), mean: +(st.reduce((x, y) => x + y, 0) / st.length).toFixed(3) }, captureMs: +med(cap).toFixed(1), captureKB: Math.round(med(kb)),
    restoreMs: +med(res).toFixed(1), replayNStepsMs: +med(rep).toFixed(1), N, same, different: diff, maxDeviationMetres: +maxDev.toFixed(4), ctlStateIfDifferent: firstDiff };
}
(async () => { console.log(JSON.stringify([await one(false), await one(true)], null, 1)); })().catch(e => { console.error(e); process.exit(1); });
