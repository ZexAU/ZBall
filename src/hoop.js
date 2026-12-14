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
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 0.12), steel); arm.position.set(BX + s * 0.66, 3.55, 0); arm.castShadow = true; vis.add(arm);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 3.6, 16), steel); pole.position.set(BX + s * 1.3, 1.8, 0); pole.castShadow = true; vis.add(pole);
  const pad = new THREE.Mesh(new THREE.BoxGeometry(1, 0.9, 1), new THREE.MeshStandardMaterial({ color: '#127c74', roughness: 0.8 })); pad.position.set(BX + s * 1.6, 0.45, 0); pad.castShadow = pad.receiveShadow = true; vis.add(pad);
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
  worldCol(RAPIER.ColliderDesc.cuboid(0.6, 0.06, 0.06).setTranslation(BX + s * 0.66, 3.55, 0));
  worldCol(RAPIER.ColliderDesc.cylinder(1.8, 0.11).setTranslation(BX + s * 1.3, 1.8, 0));
  worldCol(RAPIER.ColliderDesc.cuboid(0.5, 0.45, 0.5).setTranslation(BX + s * 1.6, 0.45, 0));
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
