// traj-check.js (npm run check:traj): plays the jump shot on a short, a standard and a tall build and compares the WHOLE movement, every frame,
// to the reference trajectories in data/reference/ (see data/reference/README.md), in all three planes, plus two generic rules every move gets:
//   curve    every channel of a reference file: the drawn value stays inside the band at every sample where the file makes a claim
//   speed    no joint angle turns faster than SPEED deg/s, no palm moves faster than HAND m/s against the body (a snap or a throw-in)
//   range    every joint stays inside what a person can do (elbow, knee, hip, shoulder), at every frame
// It prints the worst miss per channel with its phase, so a failure says what is off and when. To find out WHY, run tools/traj-why.js.
//   node tools/traj-check.js [--verbose] [--build 1.9]
const T = require('./traj'), R = require('./ref');
const BUILDS = [['short 1.75 m', 1.75], ['standard 1.90 m', 1.9], ['tall 2.08 m', 2.08]];
const ENTRY = { jumpshot: 'jumper' };
// generic rules. Not published numbers: a snap limit (lab elbow extension peaks near 900 deg/s, the wrist faster) and human range of motion.
const SLACK = 2;   // samples (0.02 of the phase, about one frame at 60 Hz)
const SPEED = { 'angle.wristShoot': 3000, default: 1800 }, HAND = 14;   // deg/s, m/s
const RANGE = { 'angle.elbowShoot': [20, 185], 'angle.elbowGuide': [20, 185], 'angle.knee': [40, 185], 'angle.hip': [40, 185], 'angle.shoulderShoot': [0, 190], 'angle.shoulderGuide': [0, 190] };
const args = process.argv.slice(2), verbose = args.includes('--verbose'), only = args.includes('--build') ? +args[args.indexOf('--build') + 1] : null;

(async () => {
  const fails = [], lines = [], browser = await T.launch();
  for (const [name, H] of BUILDS) {
    if (only && only !== H) continue;
    const { rec, errors } = await T.record(browser, H);
    if (errors.some(e => !/Failed to load resource/.test(e))) fails.push(name + ': page errors ' + errors.join(' | '));
    if (!rec.frames.length) { fails.push(name + ': nothing recorded'); continue; }
    for (const file of R.files()) {
      const ref = R.load(file), N = ref.samples || 101;
      if ((ref.entry || ENTRY[ref.move]) !== 'jumper') continue;
      const { curves } = T.curves(rec, ref.marks, N);
      for (const [ch, def] of Object.entries(ref.channels)) {
        const cv = curves[ch];
        if (!cv) { fails.push(name + ' ' + file + ' ' + ch + ': the recorder has no such measure'); continue; }
        let worst = null, n = 0, miss = 0;
        for (let i = 0; i < N; i++) {
          const b = R.band(def, i, ref.z || 2); if (!b || cv[i] == null) continue; n++;
          // a fast channel (the elbow at the release turns 4000 deg/s) can sit one frame to either side of the mark: look SLACK samples around it
          let dev = 1e9; for (let j = Math.max(0, i - SLACK); j <= Math.min(N - 1, i + SLACK); j++) if (cv[j] != null) dev = Math.min(dev, Math.max(b[0] - cv[j], cv[j] - b[1], 0));
          if (dev > 0) { miss++; if (!worst || dev > worst.dev) worst = { dev, i, v: cv[i], b }; }
        }
        const unit = def.unit === 'deg' ? ' deg' : ' H';
        if (worst) { const msg = name + ' ' + file + ' ' + ch + ' (' + def.plane + '): ' + miss + '/' + n + ' samples out, worst at phase ' + (worst.i / (N - 1)).toFixed(2) + ': ' + worst.v.toFixed(2) + unit + ' vs ' + worst.b[0].toFixed(2) + ' to ' + worst.b[1].toFixed(2) + ' [' + def.source + ']'; fails.push(msg); }
        else if (verbose) lines.push('ok   ' + name.padEnd(16) + file + ' ' + ch + ' (' + n + ' samples)');
      }
    }
    // generic rules on the raw frames
    const F = rec.frames, M = F.map(T.measures);
    for (const k of Object.keys(M[0])) {
      if (k.startsWith('angle.') && k !== 'angle.trunkTilt') {
        const lim = SPEED[k] || SPEED.default; let mx = 0, at = 0;
        for (let i = 1; i < F.length; i++) { const r = Math.abs(M[i][k] - M[i - 1][k]) / (F[i].t - F[i - 1].t); if (r > mx) { mx = r; at = i; } }
        if (mx > lim) fails.push(name + ' speed ' + k + ': ' + mx.toFixed(0) + ' deg/s at t+' + (F[at].t - rec.t0).toFixed(2) + ' s, limit ' + lim);
        const rg = RANGE[k]; if (rg) for (let i = 0; i < F.length; i++) if (M[i][k] < rg[0] || M[i][k] > rg[1]) { fails.push(name + ' range ' + k + ': ' + M[i][k].toFixed(0) + ' deg at t+' + (F[i].t - rec.t0).toFixed(2) + ' s, human range ' + rg.join(' to ')); break; }
      }
    }
    for (const hand of ['shootHand', 'guideHand']) {
      let mx = 0, at = 0;
      for (let i = 1; i < F.length; i++) { const dt = F[i].t - F[i - 1].t; const a = ['x', 'y', 'z'].map(c => (M[i]['pos.' + hand + '.' + c] - M[i - 1]['pos.' + hand + '.' + c]) * F[i].H / dt); const r = Math.hypot(...a); if (r > mx) { mx = r; at = i; } }
      if (mx > HAND) fails.push(name + ' speed ' + hand + ': ' + mx.toFixed(1) + ' m/s against the body at t+' + (F[at].t - rec.t0).toFixed(2) + ' s, limit ' + HAND);
      else if (verbose) lines.push('ok   ' + name.padEnd(16) + hand + ' peak speed ' + mx.toFixed(1) + ' m/s');
    }
  }
  await browser.close();
  for (const l of lines) console.log(l);
  for (const f of fails) console.log('FAIL ' + f);
  console.log(fails.length ? 'trajectory check FAILED: ' + fails.length + ' (run node tools/traj-why.js to explain a channel)' : 'trajectory check passed');
  process.exit(fails.length ? 1 : 0);
})();
