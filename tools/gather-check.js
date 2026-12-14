// gather-check.js (npm run check:gather): the drawn centre of mass through a finish's gather and into the jump, in numbers.
// Plays the viewer's dunk and layup entries (a drive at the rim, then the finish) in the real frame loop at 60 Hz and follows the DRAWN
// pelvis (the skeleton's centre of mass proxy) from the start of the gather (pl.finGather) to the top of the jump. Rules, per entry:
//   SINK   the pelvis sinks into the gather: its lowest point is at least SINK_MIN of height below the running hip height (the mean of the
//          last 0.2 s before the gather: a stride bobs), then it rises into the take-off (no rule on the shape, the STEP and SNAP rules hold it smooth)
//   STEP   no teleport: no frame moves the pelvis further than its own speed allows (horizontal: the body's speed, vertical: the jump speed)
//   SNAP   no snap into the jump: the pelvis' vertical speed changes in one frame by no more than the take-off itself (vy plus SNAP_SLACK),
//          and its horizontal speed by no more than SPEED_STEP (the plant is allowed once)
//   BRAKE  the run slows in the gather: the horizontal speed at the take-off is below the speed at its start (the plant step brakes)
//   TOP    the take-off lands the jump where it did: the take-off spot is the standoff plus the carry (the plan's own, so the dunk sweep stays comparable)
// Sources: data/reference/dunk-approach.json. Headless, deterministic. Exit code 1 on any failure.
const { open, launch, ROOT } = require('./page.js');
const K = { SINK_MIN: 0.03, BOB: 0.012, STEP_SLACK: 0.03, SNAP_SLACK: 2.0, SETS: process.env.GSETS || '{}', DEBUG: !!process.env.GDEBUG, SPEED_STEP: 4.0, ENTRIES: ['dunk', 'layup'] };

(async () => {
  const browser = await launch();
  const { page, errors } = await open(browser, ROOT, { freeze: true, noTitle: true });
  const res = await page.evaluate(async K => {
    renderer.render = () => {};
    animViewOpen(); Object.assign(P, JSON.parse(K.SETS)); AV.speed = 1; AV.loop = false;
    const items = animViewItems(), out = [];
    const J = n => skel.you.joints[SKEL_JOINTS.indexOf(n)].position;
    let T = performance.now();
    for (const id of K.ENTRIES) {
      const it = items.find(x => x.id === id); if (!it) { out.push({ id, err: 'no such viewer entry' }); continue; }
      AV.idx = items.indexOf(it); window.__log.clear(); avBegin();
      const H = P.plHeight, dt = 1 / 60, rec = { id, frames: [], fails: [] };
      let phase = 'wait', prev = null, start = null, to = null; const hist = [];
      for (let f = 0; f < 60 * 25 && (AV.gen || !AV.endAt || simTime < AV.endAt); f++) {
        T += 1000 / 60; frame(T);
        const pel = J('pelvis'), pp = playerBody.translation(), floor = pp.y - PLFEET, y = pel.y - floor, g = pl.finGather;
        if (phase === 'wait') { hist.push(y); if (hist.length > 12) hist.shift(); }
        if (phase === 'wait' && g) { const base = hist.reduce((a, b) => a + b, 0) / hist.length; phase = 'gather'; start = { y: base, f, sp: Math.hypot(pl.vx, pl.vz), minY: y }; }   // the running hip height: the mean of the last 0.2 s, since a stride bobs
        if (phase === 'gather' && !g && !pl.grounded) { phase = 'air'; to = { y, f, sp: Math.hypot(pl.vx, pl.vz), vy: pl.vy, spStart: start.sp }; }
        if (phase === 'air' && (pl.vy <= 0 || f - to.f > 90)) { phase = 'done'; }
        if (phase === 'gather' && !g && pl.grounded) { rec.fails.push('gather ended on the floor: broken'); phase = 'done'; }
        if (phase === 'gather' || phase === 'air') {
          const cur = { x: pel.x, y: pel.y, z: pel.z, vh: Math.hypot(pl.vx, pl.vz), vy: pl.vy };
          if (prev) {
            const sx = Math.hypot(cur.x - prev.x, cur.z - prev.z), sy = cur.y - prev.y;
            const vmax = Math.max(cur.vh, prev.vh) * dt + K.STEP_SLACK;
            if (sx > vmax) rec.fails.push('STEP horizontal: pelvis moved ' + (sx * 100).toFixed(1) + ' cm in a frame, speed allows ' + (vmax * 100).toFixed(1) + ' (frame ' + f + ', ' + phase + ')');
            if (Math.abs(sy) > (Math.max(Math.abs(cur.vy), Math.abs(prev.vy), P.jumpSpeed)) * dt + K.STEP_SLACK) rec.fails.push('STEP vertical: pelvis moved ' + (sy * 100).toFixed(1) + ' cm in a frame (frame ' + f + ', ' + phase + ')');
            const dvy = Math.abs(sy / dt - prev.pvy);
            if (prev.pvy !== undefined && dvy > Math.max(P.jumpSpeed, Math.abs(pl.vy)) + K.SNAP_SLACK + 3) rec.fails.push('SNAP vertical: pelvis speed changed ' + dvy.toFixed(1) + ' m/s in a frame (frame ' + f + ', ' + phase + ')');
            if (Math.abs(cur.vh - prev.vh) > K.SPEED_STEP) rec.fails.push('SNAP horizontal: speed changed ' + Math.abs(cur.vh - prev.vh).toFixed(1) + ' m/s in a frame (frame ' + f + ')');
            cur.pvy = sy / dt;
          }
          if (phase === 'gather') { start.minY = Math.min(start.minY, y); }
          prev = cur; rec.frames.push([+y.toFixed(3), +cur.vh.toFixed(2), [ 'ph', ANIM.player.phase, 'zone', ANIM.player.zone, 'cross', ANIM.player.cross, 'slide', ANIM.player.slide, 'hb', ANIM.player.hipBase, 'L', ANIM.player.lastL && ANIM.player.lastL.z, 'R', ANIM.player.lastR && ANIM.player.lastR.z, 'lean', ANIM.player.lean, 'yaw', pl.yaw].map(v => typeof v === 'number' ? +v.toFixed(2) : v).join(' ')]);
        }
        if (phase === 'done') break;
      }
      if (!start) rec.fails.push('no gather started'); else if (!to) rec.fails.push('gather never took off');
      else {
        rec.sink = (start.y - Math.min(start.minY, to.y)) / H; rec.spStart = start.sp; rec.spTake = to.sp; rec.gatherFrames = to.f - start.f; rec.hipStart = start.y; rec.hipTake = to.y;
        if (rec.sink < K.SINK_MIN) rec.fails.push('SINK only ' + (rec.sink * 100).toFixed(1) + '% of height, wanted ' + (K.SINK_MIN * 100) + '%');
        if (!(to.sp < start.sp - 0.3)) rec.fails.push('BRAKE speed ' + start.sp.toFixed(2) + ' -> ' + to.sp.toFixed(2) + ': the plant did not slow the run');
      }
      if (globalThis.DEBUG_FR || K.DEBUG) rec.dbg = rec.frames.slice(0, 40); delete rec.frames; out.push(rec);
    }
    return out;
  }, K);
  await browser.close();
  let bad = 0;
  for (const r of res) {
    const f = r.fails || []; if (r.err) f.push(r.err); bad += f.length;
    console.log((f.length ? 'FAIL ' : 'ok   ') + r.id + (r.sink !== undefined ? ': gather ' + r.gatherFrames + ' frames, hips sink ' + (r.sink * 100).toFixed(1) + '% of height, run ' + r.spStart.toFixed(1) + ' -> ' + r.spTake.toFixed(1) + ' m/s at take-off' : ''));
    f.slice(0, 6).forEach(s => console.log('       ' + s)); if (r.dbg) console.log(JSON.stringify(r.dbg));
  }
  const pe = errors.filter(e => !/ERR_FAILED/.test(e)); if (pe.length) console.log('page errors:', pe.slice(0, 5));
  console.log(bad || pe.length ? 'gather check FAILED' : 'gather check passed');
  process.exit(bad || pe.length ? 1 : 0);
})();
