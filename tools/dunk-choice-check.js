// dunk-choice-check.js: T28 (mediator/TASKS-archive.md). R2 + the shot stick is a dunk only when the player's own body could dunk (the
// T13 take-off window exists; defenders never count). A body with no window gets what the shot stick gives without R2:
// a layup driving in, a jump shot otherwise. Over the T13 sweep of bodies (height 1.80 to 2.25 m, wingspan +0 to +0.25 m,
// vertical 40 to 99 capped by the height's ceiling, two sprint speeds) it presses R2 + the stick from several spots (a run
// in, pressed 1.2, 2.2 and 3.2 m out counting the gather's travel; standing 1.2 m out), once with no defender and once
// with a defender standing at the rim, and checks:
//   1 CHOICE  a body whose window it can reach from this spot starts a dunk (CJ: "if they could technically dunk"); any
//             other starts what the stick without R2 starts from the same spot (asked of the game with R2 let go on that step): 0 exceptions
//   2 DEF     the defender at the rim changes no choice: 0 differences
// A far press (6.5 m out) is printed for information: it is a jump shot unless the window's far edge is a run-in away.
// Headless, deterministic. Exit code 1 on any failure.   node tools/dunk-choice-check.js [--verbose]
'use strict';
const { createContext } = require('../sim/context');
// --set key=value (repeatable): tuning values for every run, as dunk-path-check (M56: npm run check runs it with dunkPhysics 0)
const sets = {}; process.argv.forEach((x, i) => { if (x === '--set') { const [k, v] = process.argv[i + 1].split('='); sets[k] = isNaN(+v) ? v : +v; } });
const verbose = process.argv.includes('--verbose');

const RUN = `(function (body, withDef) {
  Object.assign(P, PLAYER_PRESETS.balanced, { plHeight: body.h, plWingspan: body.ws });
  P.jumpSpeed = +(4.6 + (Math.min(body.vert, ratingCeiling('vertical', body.h)) - 75) / VERT_PTS).toFixed(3);
  P.sprintSpeed = body.sprint;
  setQuick(P.accel); applyPlayerSize(); defSetOn(false, true); mateSetOn(false);
  const Hf = HOOPS[0], out = [], dt = 1 / P.hz;
  const stickTo = (dx, dz) => { const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw), rx = -fz, rz = fx; let x = dx * rx + dz * rz, y = dx * fx + dz * fz; const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  const step = (x, y, sprint, edges) => { frameInput = { x, y, sprint, protect: false }; if (edges) Object.assign(handleInput, edges); stepPhysics(dt); };
  const cases = [['run', 1.2], ['run', 2.2], ['run', 3.2], ['stand', 1.2], ['far', 6.5]];
  for (const [mode, at] of cases) {
    const start = mode === 'stand' ? at : 12;
    if (typeof fatReset === 'function') fatReset();   // M77: every press on fresh legs, so the run before cannot tire this one
    defSetOn(false, true);
    playerBody.setTranslation({ x: Hf.x - Hf.s * start, y: PLFEET, z: Hf.z + 0.2 }, true); pl.vx = pl.vz = pl.vy = 0;
    setState('free', 'reset'); placeBall(1.0, 1.0); const p0 = playerBody.translation(); ballBody.setTranslation({ x: p0.x, y: 1.0, z: p0.z }, true);
    for (let i = 0; i < 240 && ctl.state === 'free'; i++) step(0, 0, false);
    if (ctl.state === 'free') { out.push({ mode, at, err: 'no ball' }); continue; }
    let rec = null;
    for (let i = 0; i < 900 && !rec; i++) {
      const p = playerBody.translation(), d = Math.hypot(Hf.x - p.x, Hf.z - p.z), s2 = stickTo(Hf.x - p.x, Hf.z - p.z), a = approach();
      const left = d - finishGatherTravel(a), ready = pl.grounded && ctl.state !== 'free' && !ctl.pending && !pl.finGather;
      if (ready && (mode === 'stand' ? i > 5 : left <= at)) {
        if (mode !== 'stand') { frameInput = { x: s2[0], y: s2[1], sprint: true, protect: false }; }
        else frameInput = { x: 0, y: 0, sprint: true, protect: false };
        // the defender steps in at the rim as the stick goes in (as tools/regression.js stages a contested dunk): earlier, he pokes the dribble away
        if (withDef) { defSetOn(true, true); const dp = { x: Hf.x - Hf.s * 0.4, y: 1.0, z: Hf.z }; defBody.setTranslation(dp, true); defBody.setNextKinematicTranslation(dp); }
        const w = dunkWindowFor(a);
        frameInput.sprint = false; const noR2 = finishFor(); frameInput.sprint = true;   // what the stick alone would give here
        const reads = w.ok && left - w.far <= Math.max(0, a.closing) * P.finRunIn + finStretch(a);
        stickShot.held = true; step(mode === 'stand' ? 0 : s2[0] * (mode === 'stand' ? 0 : 1), mode === 'stand' ? 0 : s2[1], true, { stickShot: true }); stickShot.held = false;
        const got = pl.finGather ? pl.finGather.kind : ctl.pending ? (ctl.pending.finish || ctl.pending.kind) : 'none';
        rec = { mode, at, pressD: d, left, ok: w.ok, reads, noR2: noR2 || 'shot', got, def: withDef };
        break;
      }
      step(mode === 'stand' ? 0 : s2[0], mode === 'stand' ? 0 : s2[1], true);
      if (d < 0.5) break;
    }
    for (let i = 0; i < 400 && (ctl.pending || pl.finGather || !pl.grounded); i++) step(0, 0, false);   // let the shot or finish play out before the next case
    out.push(rec || { mode, at, def: withDef, err: 'never pressed (' + ctl.state + ', pending ' + !!ctl.pending + ', gather ' + !!pl.finGather + ', grounded ' + pl.grounded + ', d ' + Math.hypot(Hf.x - playerBody.translation().x, Hf.z - playerBody.translation().z).toFixed(2) + ')' });
    defSetOn(false, true);
  }
  return JSON.stringify(out);
})`;

(async () => {
  const bodies = [];
  for (const h of [1.80, 1.90, 2.00, 2.10, 2.25]) for (const dws of [0, 0.1, 0.25]) for (const vert of [40, 75, 99]) for (const sprint of [6.5, 7.7])
    bodies.push({ h, ws: +(h + dws).toFixed(2), vert, sprint });
  const rows = [];
  for (const withDef of [false, true]) {
    const g = await createContext({ seed: 7, settings: { ...sets } });
    for (const b of bodies) for (const r of JSON.parse(g.run(RUN)(b, withDef))) rows.push(Object.assign({}, b, r));
  }
  const name = r => r.h + ' m, ws ' + r.ws + ', vert ' + r.vert + ', sprint ' + r.sprint + ', ' + r.mode + ' ' + r.at + ' m' + (r.def ? ', defender at the rim' : '');
  const fails = { '1 CHOICE window: dunk; no window: what the stick alone gives': [], '2 DEF a defender at the rim changes no choice': [] };
  const errs = rows.filter(r => r.err);
  const shotKind = k => (k === 'shot' ? 'shot' : k);
  for (const r of rows.filter(r => !r.err && r.mode !== 'far')) {
    const want = r.ok && r.reads ? 'dunk' : shotKind(r.noR2);   // 'a window': one this body can reach from this spot
    if (shotKind(r.got) !== want) fails['1 CHOICE window: dunk; no window: what the stick alone gives'].push(name(r) + ': window ' + r.ok + ', got ' + r.got + ', wanted ' + want);
  }
  const key = r => [r.h, r.ws, r.vert, r.sprint, r.mode, r.at].join('/'), off = {};
  for (const r of rows.filter(r => !r.err && !r.def)) off[key(r)] = r;
  for (const r of rows.filter(r => !r.err && r.def)) { const o = off[key(r)]; if (o && o.got !== r.got) fails['2 DEF a defender at the rim changes no choice'].push(name(r) + ': ' + o.got + ' without, ' + r.got + ' with'); }
  const tested = rows.filter(r => !r.err && r.mode !== 'far'), win = tested.filter(r => r.ok && r.reads).length;
  const tally = a => Object.entries(a.reduce((m, r) => (m[r.got] = (m[r.got] || 0) + 1, m), {})).map(([k, v]) => k + ' ' + v).join(', ');
  console.log('dunk choice: ' + tested.length + ' presses over ' + bodies.length + ' bodies, defender off and on (' + win + ' with a window: ' + tally(tested.filter(r => r.ok && r.reads)) + '; ' + (tested.length - win) + ' without: ' + tally(tested.filter(r => !(r.ok && r.reads))) + ')' + (errs.length ? '; ' + errs.length + ' not pressed' : ''));
  let bad = errs.length;
  for (const k in fails) { const f = fails[k]; bad += f.length; console.log((f.length ? 'FAIL ' : 'ok   ') + k + (f.length ? ': ' + f.length : '')); if (verbose || f.length) f.slice(0, verbose ? 99 : 6).forEach(s => console.log('       ' + s)); }
  if (errs.length) console.log('       not pressed with the defender off ' + errs.filter(r => !r.def).length + ', on ' + errs.filter(r => r.def).length);
  if (errs.length) errs.slice(0, 5).forEach(r => console.log('       not pressed: ' + name(r) + ': ' + r.err));
  const far = rows.filter(r => !r.err && r.mode === 'far');
  console.log('far press (6.5 m out, information): ' + tally(far));
  process.exit(bad ? 1 : 0);
})();
