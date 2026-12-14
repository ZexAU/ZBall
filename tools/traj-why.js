// traj-why.js: explains WHY a channel misses its reference. Use after traj-check.js reports a miss (or to ask about a body part).
//   node tools/traj-why.js [channel ...] [--build 1.9]
//   default channels: rel.guideBelowShoot.y (the guide hand rising to the shooting hand's height) and pos.guideHand.y
// For each channel it prints the curve against the reference band, finds the stretches where it is out, and for each stretch answers three questions:
//   1. FOLLOWS    which other drawn signal does this channel track in that stretch (the ball, the shooting hand, a constant...)? A channel that
//                 rides the ball with a fixed offset is not being animated, it is being attached; one that sits flat has been latched.
//   2. TARGET     did the animation layer ask for this place (its hand target), and did the skeleton reach it? If target and drawn agree, the cause
//                 is in the target rules (src/anim.js), not in the IK or the skeleton.
//   3. REFERENCE  what the reference does instead in that stretch.
const T = require('./traj'), R = require('./ref');
const args = process.argv.slice(2), H = args.includes('--build') ? +args[args.indexOf('--build') + 1] : 1.9;
const chans = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--build'), WANT = chans.length ? chans : ['rel.guideBelowShoot.y', 'pos.guideHand.y'];
const sd = a => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) * (y - m), 0) / a.length); };

const PARTS = { 'guideBelowShoot.y': ['pos.guideHand.y', 'pos.shootHand.y'], 'guideBelowShoot.x': ['pos.guideHand.x', 'pos.shootHand.x'], 'guideBelowShoot.z': ['pos.guideHand.z', 'pos.shootHand.z'] };
// the points that are the same body part as a channel's own point (so a channel is not "explained" by itself): the same limb, both names
const LIMB = { guideHand: ['palmL', 'tipL', 'wristL', 'elbowL', 'guideHand'], shootHand: ['palmR', 'tipR', 'wristR', 'elbowR', 'shootHand'] };
// 1. FOLLOWS (by stretch), 2. TARGET, for one channel over samples a..b
function explain(ch, a, b, curves, names, per, rec, marks, N) {
  const cv = curves[ch], axis = ch.slice(ch.lastIndexOf('.')), me = ch.split('.')[1], own = LIMB[me] || [me];
  const cands = names.filter(n => n !== ch && n.startsWith('pos.') && n.endsWith(axis) && !own.includes(n.split('.')[1]) && ['ball', 'guideHand', 'shootHand', 'pelvis', 'head'].includes(n.split('.')[1]));   // ball first: on a tie the ball wins
  const W = 7, labels = [];
  for (let i = a; i + W <= b + 1; i++) {
    const idx = []; for (let k = i; k < i + W; k++) if (cv[k] != null) idx.push(k); if (idx.length < W) { labels.push(null); continue; }
    const mean = x => x.reduce((p, q) => p + q, 0) / x.length, own = sd(idx.map(k => cv[k]));
    let best = { n: 'flat (held at one value)', off: mean(idx.map(k => cv[k])), s: own };
    const ballD = curves['pos.ball' + axis] ? idx.map(k => cv[k] - curves['pos.ball' + axis][k]) : null;
    if (ballD && sd(ballD) < 0.002 && me !== 'ball') best = { n: 'pos.ball' + axis, off: mean(ballD), s: sd(ballD) };   // riding the ball outranks "flat" when the ball pauses
    else if (own > 0.012) for (const n of cands) { const d = idx.map(k => cv[k] - curves[n][k]), s = sd(d); if (s < best.s - 0.0005) best = { n, off: mean(d), s }; }
    labels.push(best.s < 0.015 || own <= 0.012 || best.n.startsWith('pos.ball') ? { n: best.n, off: best.off, s: best.s } : { n: 'moves on its own (no single signal explains it)', off: 0, s: best.s });
  }
  console.log('\n  ' + ch + ' (stature units, from the lowest ankle where a height):');
  let i = 0;
  while (i < labels.length) {
    let j = i; while (j + 1 < labels.length && labels[j + 1] && labels[i] && labels[j + 1].n === labels[i].n) j++;
    const l = labels[i], p0 = (a + i) / (N - 1), p1 = (a + j + W - 1) / (N - 1);
    if (l) console.log('    phase ' + p0.toFixed(2) + ' to ' + p1.toFixed(2) + ': drawn ' + cv[a + i].toFixed(2) + ' to ' + cv[Math.min(N - 1, a + j + W - 1)].toFixed(2) + ', ' + (/^moves/.test(l.n) ? l.n : /^flat/.test(l.n) ? l.n : 'attached to ' + l.n + ' at offset ' + l.off.toFixed(3) + ' (sd ' + l.s.toFixed(3) + ')'));
    i = j + 1;
  }
  // 2. TARGET: the animation layer's own hand target against the drawn palm (the shooting side is called R)
  const side = me === 'guideHand' ? (rec.frames[0].arm === 'R' ? 'L' : 'R') : me === 'shootHand' ? rec.frames[0].arm : null;
  if (side && axis === '.y') {
    const pa = a / (N - 1), pb = b / (N - 1), e = [];
    for (const x of per) if (x.p >= pa && x.p <= pb) { const f = x.f, t = f.tgt[side], base = Math.min(f.J.ankleL.y, f.J.ankleR.y) - 0.08; if (t) e.push(((f.J['palm' + side].y - base) - t.y) / f.H); }
    if (e.length) { const mean = e.reduce((p, q) => p + q, 0) / e.length; console.log('    target: drawn palm height minus the animation layer\'s hand-target height: mean ' + mean.toFixed(3) + ' H, worst ' + Math.max(...e.map(Math.abs)).toFixed(3) + ' H' + (Math.abs(mean) < 0.04 ? ' => the skeleton reaches what it is asked for: the height comes from the hand TARGET rule in src/anim.js, not the IK.' : ' => the skeleton does not reach its target here (IK or a reach limit).')); }
  }
}

(async () => {
  const browser = await T.launch(), { rec } = await T.record(browser, H); await browser.close();
  const files = R.files().map(f => [f, R.load(f)]).filter(([, r]) => (r.entry || 'jumper') === 'jumper');
  const marks = (files.find(([, r]) => r.marks.apex) || files[0])[1].marks, N = 101;
  const { curves, per } = T.curves(rec, marks, N), ph = i => i / (N - 1);
  const names = Object.keys(curves);
  const E = T.eventTimes(rec), phaseT = T.phaseOf(rec, marks);
  console.log('jump shot, ' + H.toFixed(2) + ' m build. Marks (phase): ' + Object.entries(marks).map(([k, v]) => k + ' ' + v).join(', '));
  for (const ch of WANT) {
    const cv = curves[ch]; if (!cv) { console.log('\n' + ch + ': the recorder has no such measure'); continue; }
    const refs = files.filter(([, r]) => r.channels[ch]);
    const bandAt = i => { for (const [, r] of refs) { const b = R.band(r.channels[ch], i, r.z || 2); if (b) return [b, r.channels[ch]]; } return null; };
    console.log('\n=== ' + ch + (refs.length ? '' : '   (no reference band for this channel: showing the whole move)'));
    // the curve against the band every 0.05
    console.log('phase   drawn   reference band');
    for (let i = 0; i < N; i += 5) { const b = bandAt(i); console.log(ph(i).toFixed(2).padStart(5) + (cv[i] == null ? '       -' : cv[i].toFixed(2).padStart(8)) + '   ' + (b ? b[0][0].toFixed(2) + ' to ' + b[0][1].toFixed(2) + '  [' + b[1].source + ']' : '')); }
    // stretches out of band; with no reference the whole move is explained
    const out = []; let cur = null;
    for (let i = 0; i < N; i++) { const b = bandAt(i), bad = b && cv[i] != null && (cv[i] < b[0][0] || cv[i] > b[0][1]); if (bad) { if (!cur) out.push(cur = { a: i, b: i }); else cur.b = i; } else if (b) cur = null; }
    const wins = refs.length ? out : [{ a: 0, b: N - 1 }];
    if (!wins.length) { console.log('inside its band everywhere the reference makes a claim.'); continue; }
    // an unclaimed gap between two bad samples of the same stretch belongs to it: the explanation covers the span from just before the first miss
    for (const w of wins) {
      const a0 = Math.max(0, w.a - 2), b0 = Math.min(N - 1, Math.max(w.b, w.a) + 2);
      console.log('\n' + (refs.length ? 'OUT OF BAND at phase ' + ph(w.a).toFixed(2) + (w.b > w.a ? ' to ' + ph(w.b).toFixed(2) : '') : 'whole move') + (refs.length ? '   (explained over phase ' + ph(a0).toFixed(2) + ' to ' + ph(b0).toFixed(2) + ' and the time before: what the channel was doing leading in)' : ''));
      const from = refs.length ? Math.max(0, w.a - 25) : 0;
      for (const sub of /^rel\./.test(ch) ? PARTS[ch.replace(/^rel\.(\w+)\.(\w)$/, '$1.$2')] || [ch] : [ch]) explain(sub, from, Math.min(N - 1, b0 + 5), curves, names, per, rec, marks, N);
      const bb = bandAt(w.a); if (bb) console.log('  reference: ' + bb[0][0].toFixed(2) + ' to ' + bb[0][1].toFixed(2) + ' at phase ' + ph(w.a).toFixed(2) + ' [' + bb[1].source + ']; drawn ' + cv[w.a].toFixed(2) + '.  ' + bb[1].note);
    }
  }
})();
