// inpage.js: the half of tools/footskate.js that runs INSIDE the game page. It is evaluated once; tools/footskate.js then calls window.FS.run(...).
// Nothing here changes the game: it hooks skelDraw to read the DRAWN joints, and plays the animation viewer's scripted pad through the real frame loop.
(function () {
  const recs = {};                                         // the last pose drawn for each figure this frame, by player id (home1, away1, home2, away2)
  const origDraw = skelDraw;
  skelDraw = (rig, pose) => { const p = players.find(q => q.skel === rig); recs[p ? p.id : '?'] = pose; return origDraw(rig, pose); };
  let T = performance.now(); frame(T);
  window.PH = 'start';
  const heading = () => { const p = playerBody.translation(), H = HOOPS[0]; return botStick(H.x - p.x, H.z - p.z); };
  const rot = (d, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return { x: d.x * c - d.y * s, y: d.x * s + d.y * c, m: d.m }; };
  // a stick held for secs seconds, `deg` away from the starting heading, k = strength
  function* hold(d0, deg, secs, k, extra, ph) { window.PH = ph; const t1 = simTime + secs; const d = rot(d0, deg); while (simTime < t1) yield avPad(Object.assign({ x: d.x * k, y: d.y * k }, extra)); }
  const S = {
    // straight lines from a standing start, then let go of the stick: starts, cruising and stops
    'walk-line': function* () { yield* avStart(avSpot(13, 15)); const d = heading(); for (const [ph, s] of [['start', 0.5], ['cruise', 2.5]]) yield* hold(d, 0, s, 0.3, {}, ph); yield* hold(d, 0, 1.5, 0, {}, 'stop'); },
    'jog-line': function* () { yield* avStart(avSpot(13, 15)); const d = heading(); for (const [ph, s] of [['start', 0.5], ['cruise', 2.1]]) yield* hold(d, 0, s, 1, {}, ph); yield* hold({ x: 0, y: 0, m: 0 }, 0, 1.5, 0, {}, 'stop'); },
    'sprint-line': function* () { yield* avStart(avSpot(13.5, 15)); const d = heading(); for (const [ph, s] of [['start', 0.5], ['cruise', 1.5]]) yield* hold(d, 0, s, 1, { sprint: true }, ph); yield* hold({ x: 0, y: 0, m: 0 }, 0, 1.5, 0, {}, 'stop'); },
    // direction changes at speed: a sharp 90 degree cut, then a full reversal, then a stop
    'cut-sprint': function* () { yield* avStart(avSpot(13, 15)); const d = heading(); yield* hold(d, 0, 0.5, 1, { sprint: true }, 'start'); yield* hold(d, 0, 1.0, 1, { sprint: true }, 'cruise'); yield* hold(d, 90, 1.2, 1, { sprint: true }, 'turn90'); yield* hold(d, -90, 1.2, 1, { sprint: true }, 'turn180'); yield* hold({ x: 0, y: 0, m: 0 }, 0, 1.2, 0, {}, 'stop'); },
    'reverse-jog': function* () { yield* avStart(avSpot(12, 15)); const d = heading(); yield* hold(d, 0, 0.5, 1, {}, 'start'); yield* hold(d, 0, 1.3, 1, {}, 'cruise'); yield* hold(d, 180, 1.6, 1, {}, 'turn180'); yield* hold({ x: 0, y: 0, m: 0 }, 0, 1.2, 0, {}, 'stop'); },
    // guarded: the handler squares up to the defender and slides, the defender slides with them (both figures are recorded)
    'slide-guarded': function* () {
      yield* avStart(avSpot(8, 20), { def: true, rules: true }); yield avPad({ dribble: true }); yield* avWait(0.4);
      const d = heading();
      for (const [ph, deg, s] of [['slide', 90, 1.4], ['slide-rev', -90, 1.4], ['slide-rev', 90, 1.4], ['slide-rev', -90, 1.4]]) { window.PH = ph; const t1 = simTime + s, v = rot(d, deg); while (simTime < t1) yield avPad({ x: v.x, y: v.y, dribble: true }); }
      yield* hold({ x: 0, y: 0, m: 0 }, 0, 1, 0, {}, 'stop');
    },
    // the gather
    'dunk-sprint': function* () { window.PH = 'approach'; yield* avDrive(true, avSpot(9, 10), 2.2); },
    'layup-jog': function* () { window.PH = 'approach'; yield* avDrive(false, avSpot(9, 30), 2.4); },
    'layup-sprint': function* () {
      window.PH = 'approach'; yield* avStart(avSpot(9, 20), {}); yield* avWait(0.3); const H = HOOPS[0];
      for (;;) { const p = playerBody.translation(), dx = H.x - p.x, dz = H.z - p.z; if (Math.hypot(dx, dz) - finishGatherTravel(approach()) <= 3.2 || ctl.state === 'free') break; yield avPad(Object.assign(botStick(dx, dz), { sprint: true })); }
      const t1 = simTime + P.flickWindow + 0.05, p = playerBody.translation(), mv = botStick(H.x - p.x, H.z - p.z);
      while (simTime < t1) yield avPad({ rs: { x: 0, y: 1, m: 1 }, x: mv.x, y: mv.y, sprint: true }); const t2 = simTime + 3.5; while (simTime < t2) yield avPad({});
    },
    'layup-stand': function* () { window.PH = 'approach'; yield* avStart(avSpot(3.0, 15), {}); yield* avWait(0.3); const t1 = simTime + P.flickWindow + 0.05; while (simTime < t1) yield avPad({ rs: { x: 0, y: 1, m: 1 } }); const t2 = simTime + 3; while (simTime < t2) yield avPad({}); },
    'dunk-stand': function* () { window.PH = 'approach'; yield* avStart(avSpot(2.6, 10), {}); yield* avWait(0.3); const t1 = simTime + P.flickWindow + 0.05; while (simTime < t1) yield avPad({ rs: { x: 0, y: 1, m: 1 }, sprint: true }); const t2 = simTime + 3; while (simTime < t2) yield avPad({ sprint: true }); },
    'dunk-angle': function* () { window.PH = 'approach'; yield* avDrive(true, avSpot(9, 65), 2.2); },
    'layup-angle': function* () { window.PH = 'approach'; yield* avDrive(false, avSpot(9, -65), 2.4); },
  };
  // one recorded frame: for each figure drawn this frame, the DRAWN toes (world), the pelvis, the body's eased speed and the gait the animation named, plus the animation's own foot bookkeeping
  function sample(log, ph0) {
    for (const id of Object.keys(recs)) {
      let ph = ph0;
      const J = recs[id].J, p = players.find(q => q.id === id), A = p && p.anim;
      const r = log[id] || (log[id] = []);
      if (p && p.role !== 'att' && (ph === 'gather' || ph === 'run-in' || ph === 'air')) ph = 'defending';   // the gather belongs to the ball handler's body (pl)
      const row = { t: +simTime.toFixed(4), L: { x: J.toeL.x, y: J.toeL.y, z: J.toeL.z }, R: { x: J.toeR.x, y: J.toeR.y, z: J.toeR.z }, body: { x: J.pelvis.x, z: J.pelvis.z }, py: J.pelvis.y, ph };
      if (A) {
        row.sp = +A.sp.toFixed(3); row.role = p.role; row.tag = A.pose.gait; row.plant = A.plant ? 1 : 0; row.pv = A.pvOn ? 1 : 0; row.air = A.air ? 1 : 0;
        row.offL = A.offL ? +Math.hypot(A.offL.x, A.offL.z).toFixed(4) : 0; row.offR = A.offR ? +Math.hypot(A.offR.x, A.offR.z).toFixed(4) : 0;
        if (A.fw) row.fw = A.fw.map(F => ({ x: +F.w.x.toFixed(4), z: +F.w.z.toFixed(4), st: F.st === 'stance' ? 1 : 0 }));
      }
      if (id === 'home1' || (p && p.role === 'att')) { row.u = pl.finGather ? +(pl.finGather.t / pl.finGather.dur).toFixed(3) : null; row.vx = +pl.vx.toFixed(3); row.vz = +pl.vz.toFixed(3); row.yaw = +pl.yaw.toFixed(3); row.gr = pl.grounded ? 1 : 0; }
      r.push(row);
    }
  }
  const phase = () => { if (pl.finGather) return pl.finGather.t < 0 ? 'run-in' : 'gather'; return !pl.grounded && ctl.pending && ctl.pending.finish ? 'air' : window.PH; };
  window.FS = {
    scenarios: Object.keys(S),
    // play one scripted scenario at a build and a sprint speed; returns { figure: [frame rows] }
    run(name, h, sp, maxSec) {
      P.plHeight = h; P.plWingspan = h * 1.042; applyPlayerSize(); P.sprintSpeed = sp; P.jogSpeed = sp * 4.5 / 7.0;
      renderer.render = () => {};
      animViewOpen(); AV.loop = false; AV.speed = 1; AV.cp = null; AV.idx = animViewItems().findIndex(i => i.id === 'idle'); AV.gen = S[name](); AV.endAt = 0; window.PH = 'start';
      const log = {}; let n = 0;
      for (let f = 0; f < 60 * (maxSec || 14) && AV.gen; f++) {
        for (const k of Object.keys(recs)) delete recs[k];
        T += 1000 / 60; frame(T); n++;
        if (Object.keys(recs).length) sample(log, phase());
      }
      return { frames: n, log, finLog: window.__log.text ? window.__log.text().split('\n').filter(l => /FINISH/.test(l)).slice(-6) : [] };
    },
    // a watched bot game: every figure on the floor is a bot, the game's own frame loop. returns the same shape
    watch(size, sec, h) {
      renderer.render = () => {};
      if (size === 2) teamSizeSet(2); watchSet(true, true); P.rulesMode = 'half'; rulesStart();
      const log = {}; let n = 0;
      for (let f = 0; f < 60 * sec; f++) {
        for (const k of Object.keys(recs)) delete recs[k];
        T += 1000 / 60; frame(T); n++;
        if (Object.keys(recs).length) sample(log, pl.finGather ? (pl.finGather.t < 0 ? 'run-in' : 'gather') : 'play');
      }
      return { frames: n, log };
    },
  };

  // ---- contact sheets: the gather as a row of tiles from a fixed camera, with a ring left on the floor where each foot first came down ----
  const rings = {}; const ringMat = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.9, depthTest: false });
  for (const [side, col] of [['L', '#ff3b30'], ['R', '#0a84ff']]) { const m = new THREE.Mesh(new THREE.RingGeometry(0.13, 0.2, 24), ringMat(col)); m.rotation.x = -Math.PI / 2; m.renderOrder = 9; m.visible = false; scene.add(m); rings[side] = { m, planted: false }; }
  window.FS.sheet = function (name, camItem, h, sp, o) {
    P.plHeight = h; P.plWingspan = h * 1.042; applyPlayerSize(); P.sprintSpeed = sp; P.jogSpeed = sp * 4.5 / 7.0;
    const realRender = renderer.render.bind(renderer), noRender = () => {}, items = animViewItems();
    const play = (grab, F0) => {      // one run of the scenario; grab = frames (relative to the gather's start) to draw
      animViewOpen(); AV.loop = false; AV.speed = 1; AV.cp = null; AV.cam = camItem === 'follow' ? 'follow' : 'set'; AV.zoom = camItem === 'follow' ? 2.2 : 1.3; AV.elOff = camItem === 'follow' ? 8 : 12; AV.idx = items.findIndex(i => i.id === (camItem === 'follow' ? 'idle' : camItem)); AV.tries = 99; AV.gen = S[name](); AV.endAt = 0; window.PH = 'start';
      const log = {}, tiles = []; let f0 = null, box = null, floorY = { L: 0.0296 * h / 1.9, R: 0.0296 * h / 1.9 };
      for (const r of Object.values(rings)) { r.planted = false; r.m.visible = false; }
      for (let f = 0; f < 60 * 14 && AV.gen; f++) {
        for (const k of Object.keys(recs)) delete recs[k];
        const rel = F0 == null ? null : f - F0, want = !!grab && rel != null && grab.includes(rel);
        renderer.render = want ? realRender : noRender;
        T += 1000 / 60; frame(T);
        const ph = phase(); if (Object.keys(recs).length) sample(log, ph);
        if (f0 == null && pl.finGather && pl.finGather.t >= 0) f0 = f;
        // rings: a foot that has just come down (toe at the floor) leaves a ring where it landed; the ring stays while the foot stays down
        const J = recs.home1 && recs.home1.J;
        if (J) for (const side of ['L', 'R']) { const t = J['toe' + side], low = t.y <= 0.0296 * h / 1.9 + 0.003, r = rings[side]; if (low && !r.planted) { r.m.position.set(t.x, 0.015, t.z); r.m.visible = true; } if (!low) r.m.visible = false; r.planted = low; }
        if (want && o) {
          const cv = renderer.domElement, g = o.g;
          { const v = player.position.clone(); v.y += 0.0; v.project(activeCam); box = { x: (v.x + 1) / 2 * cv.width - o.W * 0.5, y: (1 - v.y) / 2 * cv.height - o.H * 0.72 }; box.x = Math.max(0, Math.min(cv.width - o.W, box.x)); box.y = Math.max(0, Math.min(cv.height - o.H, box.y)); }
          const n = tiles.length, col = n % o.cols, row = Math.floor(n / o.cols);
          g.drawImage(cv, box.x, box.y, o.W, o.H, col * o.W, row * o.H, o.W, o.H);
          tiles.push({ f, n, col, row, li: log.home1.length - 1 });

        }
      }
      for (const r of Object.values(rings)) r.m.visible = false;
      const fy = { L: Math.min(...log.home1.map(r => r.L.y)), R: Math.min(...log.home1.map(r => r.R.y)) };
      if (o && grab) for (const tl of tiles) {       // labels last, relative to THIS run's own gather start (two runs can differ by a frame)
        const g = o.g, rel = tl.f - f0, A = log.home1[tl.li], Pv = log.home1[tl.li - 1] || A, v = s => (Math.hypot(A[s].x - Pv[s].x, A[s].z - Pv[s].z) * 60), dn = s => A[s].y <= fy[s] + 0.003;
        const bv = Math.hypot(A.body.x - Pv.body.x, A.body.z - Pv.body.z) * 60;
        g.fillStyle = 'rgba(0,0,0,.72)'; g.fillRect(tl.col * o.W, tl.row * o.H, o.W, 30);
        g.fillStyle = '#fff'; g.font = '12px sans-serif'; g.fillText((rel >= 0 ? '+' : '') + rel + ' f  ' + (A.u != null ? (A.u < 0 ? 'run-in' : 'gather u=' + A.u.toFixed(2)) : A.gr ? 'run' : 'air') + '  body ' + bv.toFixed(1) + ' m/s', tl.col * o.W + 4, tl.row * o.H + 12);
        g.fillStyle = dn('L') && v('L') > 0.5 ? '#ff6b60' : '#ccc'; g.fillText('L ' + (dn('L') ? 'down, ' + v('L').toFixed(1) + ' m/s' : 'swing'), tl.col * o.W + 4, tl.row * o.H + 26);
        g.fillStyle = dn('R') && v('R') > 0.5 ? '#5ab0ff' : '#ccc'; g.fillText('R ' + (dn('R') ? 'down, ' + v('R').toFixed(1) + ' m/s' : 'swing'), tl.col * o.W + 150, tl.row * o.H + 26);
      }
      return { log, f0, tiles: tiles.map(t => t.f) };
    };
    renderer.render = noRender;
    const p1 = play(null);
    const cv = document.createElement('canvas'); cv.width = o.cols * o.W; cv.height = Math.ceil(o.picks.length / o.cols) * o.H; const g = cv.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, cv.width, cv.height);
    o.g = g; const p2 = play(o.picks, p1.f0); renderer.render = noRender;   // (the camera is fixed, so the crop box is the same in both)
    return { png: cv.toDataURL('image/png').split(',')[1], f0a: p1.f0, f0b: p2.f0, log: p2.log, tiles: p2.tiles };
  };
})();
