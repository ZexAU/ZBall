// hoop.js: Both regulation hoops: rim, board, support and net visuals, the net and rim-flex animation, and their colliders.
'use strict';

// hoop visuals: one hoop at each end (s = +1 east, -1 west), everything mirrored by s
const HOOPS = [1, -1].map(s => ({ s, x: s * (COURT_X - 1.2 - 0.151 - 0.2255), y: 3.05, z: 0, R: 0.2345, tube: 0.009, boardX: s * (COURT_X - 1.2) }));
const rimMat = new THREE.MeshStandardMaterial({ color: '#ff5a1f', roughness: 0.4, metalness: 0.3 });
const NET = { strands: 14, rings: 5, depth: 0.42, rBottom: 0.15 };
const boardTex = (() => {
  const cv = document.createElement('canvas'); cv.width = 360; cv.height = 210; const g = cv.getContext('2d');
  g.fillStyle = 'rgba(235,245,250,0.55)'; g.fillRect(0, 0, 360, 210);
  g.strokeStyle = '#fbf7ef'; g.lineWidth = 10; g.strokeRect(5, 5, 350, 200);
  g.strokeStyle = '#ff5a1f'; g.lineWidth = 7; g.strokeRect(180 - 59, 210 - 30 - 90, 118, 90); // shooter's square 0.59 x 0.45
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; return tex;
})();
const steel = new THREE.MeshStandardMaterial({ color: '#2b3a3c', roughness: 0.6, metalness: 0.4 });
/* M115 (P.hoopBack): THE HOOP STANDS BACK, as an arena's does (CJ, 19 Dec: "model it so it falls back out of the way like the real ones do"). Distances d are from the
   board's face, away from the court; the end line is at d 1.2, the wall's face at 3.2 (WALL_X). The base, its weight and the mast stand behind the wall, in a gap in the stands, where
   nobody and no ball can get. Over the floor there is only the arm: from the plate behind the board (d 0.09, 3.50 m up) down to the elbow over the wall (d 3.35, 2.86 m), its padded
   underside never lower than 2.7 m: over the head of the tallest player there can be (2.25 m), within reach of a man or a ball in the air, so it has a collider. */
const HOOP_ARM = { d0: 0.09, y0: 3.50, d1: 3.35, y1: 2.86, r: 0.11 };   // a round tube: on a flat top a ball rolled down to the wall and stayed there (112 of 300 dropped on it)
HOOP_ARM.a = Math.atan2(HOOP_ARM.y0 - HOOP_ARM.y1, HOOP_ARM.d1 - HOOP_ARM.d0); HOOP_ARM.len = Math.hypot(HOOP_ARM.y0 - HOOP_ARM.y1, HOOP_ARM.d1 - HOOP_ARM.d0);
const HOOP_PLATE = { d0: 0.03, d1: 0.09, y0: 3.2, y1: 3.8, hz: 0.28 };   // behind the glass, not touching the board's own collider
function hoopBackMeshes(h) {
  const s = h.s, BX = h.boardX, G = h.backVis, A = HOOP_ARM;
  const mat = { metal: new THREE.MeshStandardMaterial({ color: '#7d8d92', roughness: 0.55, metalness: 0.25 }), pad: new THREE.MeshStandardMaterial({ color: '#127c74', roughness: 0.8 }), trim: new THREE.MeshStandardMaterial({ color: '#ff7a2f', roughness: 0.6 }) };
  const over = h.backMats = { metal: mat.metal.clone(), pad: mat.pad.clone() };   // M117: what hangs over the floor has materials of its own: only that fades
  // a bar between two points (d, y), w wide and t thick; off: moved across its own line (down is +), dz: sideways
  const bar = (d0, y0, d1, y1, w, t, m, off = 0, dz = 0) => {
    const a = Math.atan2(y1 - y0, d1 - d0), b = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(d1 - d0, y1 - y0), t, w), m);
    b.position.set(BX + s * ((d0 + d1) / 2 + Math.sin(a) * off), (y0 + y1) / 2 - Math.cos(a) * off, dz); b.rotation.z = s * a; b.castShadow = true; G.add(b); return b; };
  const box = (d0, d1, y0, y1, hz, m, dz = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(d1 - d0, y1 - y0, hz * 2), m); b.position.set(BX + s * (d0 + d1) / 2, (y0 + y1) / 2, dz); b.castShadow = b.receiveShadow = true; G.add(b); return b; };
  box(HOOP_PLATE.d0, HOOP_PLATE.d1, HOOP_PLATE.y0, HOOP_PLATE.y1, HOOP_PLATE.hz, over.metal);
  // the arm: a tube, steel on top, its underside padded; together exactly the collider. Cut where it crosses the wall line: over the floor it fades, behind it is solid, with a closed end
  const W = (WALL_X - Math.abs(BX));
  for (const [d0, d1, M, open] of [[A.d0, W, over, true], [W, A.d1, mat, false]]) for (const [m, from] of [[M.metal, Math.PI], [M.pad, 0]]) {
    const d = (d0 + d1) / 2, t = new THREE.Mesh(new THREE.CylinderGeometry(A.r, A.r, (d1 - d0) / Math.cos(A.a), 14, 1, open, from, Math.PI), m);
    t.position.set(BX + s * d, A.y0 - (d - A.d0) * Math.tan(A.a), 0); t.rotation.z = -s * A.a - Math.PI / 2; t.castShadow = true; G.add(t); }
  // behind the wall: the mast leaning forward from the base up to the elbow, a thinner strut each side of it, the elbow's pin
  bar(5.0, 0.8, A.d1, A.y1, 0.26, 0.3, mat.metal); bar(4.84, 1.0, 4.04, 2.0, 0.3, 0.07, mat.pad, -0.18);
  for (const z of [-0.24, 0.24]) bar(5.4, 0.95, 3.75, 2.36, 0.07, 0.09, mat.trim, 0, z);
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.34, 20), mat.metal); pin.rotation.x = Math.PI / 2; pin.position.set(BX + s * A.d1, A.y1, 0); pin.castShadow = true; G.add(pin);
  // the base: a low sled with its weight at the back and a padded front
  box(3.85, 5.75, 0.1, 0.5, 0.75, mat.metal); box(5.15, 5.75, 0.5, 1.05, 0.7, mat.metal); box(3.62, 3.85, 0.06, 1.0, 0.8, mat.pad); box(3.85, 5.15, 0.5, 0.58, 0.7, mat.trim);
}
for (const h of HOOPS) {
  const s = h.s, BX = h.boardX;
  h.rimGroup = new THREE.Group(); scene.add(h.rimGroup);
  const vis = new THREE.Group(); scene.add(vis);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(h.R, h.tube, 10, 48), rimMat);
  rim.rotation.x = Math.PI / 2; rim.position.set(h.x, h.y, 0); rim.castShadow = true; h.rimGroup.add(rim);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.03, 0.1), rimMat); neck.position.set(BX - s * 0.075, h.y, 0); h.rimGroup.add(neck);
  const glass = new THREE.MeshStandardMaterial({ color: '#dfe9ee', transparent: true, opacity: 0.5 }), face = new THREE.MeshStandardMaterial({ map: boardTex, transparent: true });
  const trim = new THREE.MeshStandardMaterial({ color: '#fbf7ef' });
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.05, 1.8), s > 0 ? [glass, face, trim, trim, trim, trim] : [face, glass, trim, trim, trim, trim]);
  board.position.set(BX + s * 0.015, 3.425, 0); board.castShadow = true; vis.add(board);
  // the support (M115, P.hoopBack): the old one (an arm, a pole and a padded base over the end line) and the one that stands behind the wall; one of them is shown (hoopSupport)
  h.oldVis = new THREE.Group(); h.backVis = new THREE.Group(); vis.add(h.oldVis, h.backVis);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 0.12), steel); arm.position.set(BX + s * 0.66, 3.55, 0); arm.castShadow = true; h.oldVis.add(arm);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 3.6, 16), steel); pole.position.set(BX + s * 1.3, 1.8, 0); pole.castShadow = true; h.oldVis.add(pole);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(1, 0.9, 1), new THREE.MeshStandardMaterial({ color: '#127c74', roughness: 0.8 })); pad.position.set(BX + s * 1.6, 0.45, 0); pad.castShadow = pad.receiveShadow = true; h.oldVis.add(pad);
  hoopBackMeshes(h);
  // net: strands and rings as line segments, each knot a little spring the ball can push
  h.netRest = []; h.netPos = []; h.netVel = [];
  for (let j = 0; j < NET.rings; j++) for (let i = 0; i < NET.strands; i++) {
    const f = j / (NET.rings - 1), a = (i + (j % 2) * 0.5) / NET.strands * Math.PI * 2, r = h.R + (NET.rBottom - h.R) * f;
    const v = new THREE.Vector3(h.x + Math.cos(a) * r, h.y - NET.depth * f, Math.sin(a) * r);
    h.netRest.push(v); h.netPos.push(v.clone()); h.netVel.push(new THREE.Vector3());
  }
  const netIdx = [];
  for (let j = 0; j < NET.rings - 1; j++) for (let i = 0; i < NET.strands; i++) {
    const a = j * NET.strands + i, b = (j + 1) * NET.strands + i, c = (j + 1) * NET.strands + (i + (j % 2 ? 1 : NET.strands - 1)) % NET.strands;
    netIdx.push(a, b, a, c);                             // diamond mesh
  }
  h.netGeo = new THREE.BufferGeometry(); h.netGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(h.netPos.length * 3), 3)); h.netGeo.setIndex(netIdx);
  scene.add(new THREE.LineSegments(h.netGeo, new THREE.LineBasicMaterial({ color: '#f4f1ea' })));
  h.flex = { y: 0, v: 0 };
}
function updateNet(dt, bp) {
  const r = P.ballRadius + 0.02;
  for (const h of HOOPS) {
    const arr = h.netGeo.attributes.position.array, fl = h.flex;
    const near = Math.abs(bp.x - h.x) < 1.5;
    for (let i = 0; i < h.netPos.length; i++) {
      const p0 = h.netPos[i], rest = h.netRest[i], v = h.netVel[i];
      // spring home (rim knots follow the rim's dip)
      const ry = rest.y + (i < NET.strands ? fl.y : fl.y * (1 - Math.floor(i / NET.strands) / NET.rings));
      v.x += ((rest.x - p0.x) * 120 - v.x * 9) * dt; v.y += ((ry - p0.y) * 120 - v.y * 9) * dt; v.z += ((rest.z - p0.z) * 120 - v.z * 9) * dt;
      p0.addScaledVector(v, dt);
      // the ball pushes knots out of its way
      if (near) {
        const dx = p0.x - bp.x, dy = p0.y - bp.y, dz = p0.z - bp.z, d = Math.hypot(dx, dy, dz);
        if (i >= NET.strands && d < r && d > 1e-4) { const k = (r - d) / d; p0.x += dx * k; p0.y += dy * k * 0.5; p0.z += dz * k; v.x += dx * k * 30; v.z += dz * k * 30; }
      }
      arr[i * 3] = p0.x; arr[i * 3 + 1] = p0.y; arr[i * 3 + 2] = p0.z;
    }
    h.netGeo.attributes.position.needsUpdate = true;
    // rim: damped spring dip after impacts
    fl.v += (-fl.y * 900 - fl.v * 25) * dt; fl.y += fl.v * dt;
    h.rimGroup.position.y = fl.y;
  }
}

/* ============================================================
   HOOP (regulation, FIBA): board face 1.2 m in from the baseline, 1.8 x 1.05 m,
   bottom edge 2.9 m. Rim 3.05 m high, 451 mm inside diameter (FIBA 450-459), 18 mm tube (16-20), 151 mm off the board.
   The rim is a ring of thin capsules so the ball can roll around it and rattle.
   ============================================================ */
const BOARD = { hw: 0.9, y0: 2.9, y1: 3.95, t: 0.03 };
const RIM = HOOPS[0];                    // kept for the test hooks: the east hoop
const hoopFor = x => x >= 0 ? HOOPS[0] : HOOPS[1];   // the basket on the half you're standing on
// The basket you attack: the one on your half in free play; with the rules on, always yours (src/rules.js), wherever you are.
// The basket the team with the ball attacks. rules.js loads later and sets goalRule; until then (and in free play) it
// is the basket on your half. A hook, not a typeof check on a later file's const: V8 caches that lookup in the
// compiled script, and the headless sim's second copy of the game in one process then read the wrong answer (#89).
let goalRule = null;
const goalFor = x => goalRule ? goalRule(x) : hoopFor(x);
for (const h of HOOPS) {
  const s = h.s, BX = h.boardX;
  h.rimCols = []; h.boardCols = [];
  const N = 28, q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
  for (let i = 0; i < N; i++) {
    const a0 = i / N * Math.PI * 2, a1 = (i + 1) / N * Math.PI * 2;
    const p0 = { x: h.x + Math.cos(a0) * h.R, z: h.z + Math.sin(a0) * h.R }, p1 = { x: h.x + Math.cos(a1) * h.R, z: h.z + Math.sin(a1) * h.R };
    d.set(p1.x - p0.x, 0, p1.z - p0.z); const len = d.length(); d.normalize(); q.setFromUnitVectors(up, d);
    h.rimCols.push(world.createCollider(RAPIER.ColliderDesc.capsule(len / 2, h.tube).setTranslation((p0.x + p1.x) / 2, h.y, (p0.z + p1.z) / 2)
      .setRotation({ x: q.x, y: q.y, z: q.z, w: q.w }).setCollisionGroups(groups(G_WORLD, 0xffff)), fixed));
  }
  // neck: rim back to board
  h.rimCols.push(world.createCollider(RAPIER.ColliderDesc.cuboid(0.075, 0.012, 0.05).setTranslation(BX - s * 0.075, h.y, 0).setCollisionGroups(groups(G_WORLD, 0xffff)), fixed));
  h.boardCols.push(world.createCollider(RAPIER.ColliderDesc.cuboid(BOARD.t / 2, (BOARD.y1 - BOARD.y0) / 2, BOARD.hw).setTranslation(BX + s * BOARD.t / 2, (BOARD.y0 + BOARD.y1) / 2, 0).setCollisionGroups(groups(G_WORLD, 0xffff)), fixed));
  // support: arm and padded pole behind the baseline
  hoopSupport(h);
}
// The support's colliders and what is drawn of it, as P.hoopBack has it now. Back: the arm and the plate behind the board; the base and the mast are behind the wall, whose collider is in front.
function hoopSupport(h) {
  const s = h.s, BX = h.boardX, A = HOOP_ARM, B = HOOP_PLATE, back = P.hoopBack > 0;
  for (const c of h.supCols || []) world.removeCollider(c, false);
  h.supBack = back; h.oldVis.visible = !back; h.backVis.visible = back;
  if (back) {
    const a = (-s * A.a - Math.PI / 2) / 2, part = (c, n) => { c.part = n; return c; };
    h.supCols = [
      part(worldCol(RAPIER.ColliderDesc.cylinder(A.len / 2, A.r).setTranslation(BX + s * (A.d0 + A.d1) / 2, (A.y0 + A.y1) / 2, 0).setRotation({ x: 0, y: 0, z: Math.sin(a), w: Math.cos(a) })), 'arm'),
      part(worldCol(RAPIER.ColliderDesc.cuboid((B.d1 - B.d0) / 2, (B.y1 - B.y0) / 2, B.hz).setTranslation(BX + s * (B.d0 + B.d1) / 2, (B.y0 + B.y1) / 2, 0)), 'arm')];
  } else h.supCols = [
    worldCol(RAPIER.ColliderDesc.cuboid(0.6, 0.06, 0.06).setTranslation(BX + s * 0.66, 3.55, 0)),
    worldCol(RAPIER.ColliderDesc.cylinder(1.8, 0.11).setTranslation(BX + s * 1.3, 1.8, 0)),
    worldCol(RAPIER.ColliderDesc.cuboid(0.5, 0.45, 0.5).setTranslation(BX + s * 1.6, 0.45, 0))];
}
// The switch moved during a game (the panel, or the host's settings online): the other support from now on.
function hoopSupportCheck() { for (const h of HOOPS) if (h.supBack !== P.hoopBack > 0) hoopSupport(h); }
// M115, M117: on the camera's side the arm over the floor fades (the base, the mast and all behind the wall never do) as the wall there hides (src/scene.js updateWallVisibility), so it never covers play.
function updateHoopVisibility(dt) {
  hoopSupportCheck();
  for (const h of HOOPS) {
    const want = viewHides(h.s, 0) ? 0.22 : 1, was = h.backFade ?? want, o = h.backFade = Math.abs(want - was) < 0.01 ? want : was + (want - was) * (1 - Math.exp(-10 * dt));
    if (h.backDrawn === o) continue; h.backDrawn = o;
    for (const m of Object.values(h.backMats)) { m.opacity = o; if (m.transparent !== o < 1) { m.transparent = o < 1; m.needsUpdate = true; } }
  }
}
// Would a ball at this point be in the board, the rim and net, or the arm? For a pass thrown in from behind the basket (src/intercept.js icPassSafety).
function hoopInWay(x, y, z, r = P.ballRadius) {
  const A = HOOP_ARM;
  return HOOPS.some(h => { const d = (x - h.boardX) * h.s;
    return (d > -r && d < BOARD.t + r && y > BOARD.y0 - r && y < BOARD.y1 + r && Math.abs(z) < BOARD.hw + r)
      || (d > 0 && d < A.d1 && Math.hypot(z, y - (A.y0 - (d - A.d0) * Math.tan(A.a))) < A.r + r)
      || (Math.hypot(x - h.x, z) < h.R + r && y > h.y - NET.depth - r && y < h.y + r); });
}
// M131 (P.boardSolid): does a ball (or an arm) of radius r going straight from a to b meet a board? null, or where it has to stay: at (the one coordinate the board holds, in the world),
// and speed(v), how fast v goes into that face. Started touching or inside (a catch against the glass), it is held to the nearest face.
function hoopBoardHit(a, b, r) {
  for (const h of HOOPS) {
    const s = h.s, A = [(a.x - h.boardX) * s, a.y, a.z], B = [(b.x - h.boardX) * s, b.y, b.z], lo = [-r, BOARD.y0 - r, -BOARD.hw - r], hi = [BOARD.t + r, BOARD.y1 + r, BOARD.hw + r];
    let t0 = 0, t1 = 1, ax = -1, sd = 0, miss = false;
    for (let i = 0; i < 3 && !miss; i++) {
      const d = B[i] - A[i];
      if (Math.abs(d) < 1e-9) { if (A[i] <= lo[i] || A[i] >= hi[i]) miss = true; continue; }
      const u = ((d > 0 ? lo[i] : hi[i]) - A[i]) / d, v = ((d > 0 ? hi[i] : lo[i]) - A[i]) / d;
      if (u > t0) { t0 = u; ax = i; sd = d > 0 ? -1 : 1; }
      t1 = Math.min(t1, v); if (t0 >= t1) miss = true;
    }
    if (miss) continue;
    if (ax < 0) { let best = 1e9; for (let i = 0; i < 3; i++) for (const [e, k] of [[A[i] - lo[i], -1], [hi[i] - A[i], 1]]) if (e < best) { best = e; ax = i; sd = k; } }   // it starts inside: out by the nearest face
    const e = (sd < 0 ? lo[ax] : hi[ax]) + sd * 1e-4, n = ax === 0 ? { x: sd * s, y: 0, z: 0 } : ax === 1 ? { x: 0, y: sd, z: 0 } : { x: 0, y: 0, z: sd };
    return { h, at: ax === 0 ? { x: h.boardX + s * e } : ax === 1 ? { y: e } : { z: e }, speed: v => Math.max(0, -(v.x * n.x + v.y * n.y + v.z * n.z)) };
  }
  return null;
}
function applyHoopMaterials() {
  for (const h of HOOPS) {
    // The ball's own friction combines by Min, so the rim uses Max to keep its grip when it is grippier than the
    // ball's floor grip (steel on rubber: about 1, see docs/ball-physics.md). Rapier picks the stronger rule.
    for (const c of h.rimCols) { c.setRestitution(P.rimBounce); c.setFriction(P.rimGrip); c.setFrictionCombineRule(RAPIER.CoefficientCombineRule.Max); }
    for (const c of h.boardCols) { c.setRestitution(P.boardBounce); c.setFriction(P.boardGrip); }
  }
}
applyHoopMaterials();
