// mouse.js: Mouse test tools: drag and throw the ball, right-click flick, Shift+right-click test shot, wheel zoom, and the double-Square recall.
'use strict';

/* ============================================================
   MOUSE TESTING TOOL
   Left-drag the ball: carry it on a flat plane, wheel raises/lowers it, release throws it.
   Right-click the floor: flick the ball so it lands on that spot.
   Left-drag empty space in follow cam: orbit the camera.
   ============================================================ */

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const mouse = { drag: false, h: 1, target: null, hist: [], down: null };
let dragging = false, lastX = 0;
function rayFrom(e) {
  const rc = canvas.getBoundingClientRect();
  ndc.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
  ray.setFromCamera(ndc, activeCam);
  return ray.ray;
}
function hitsBall(e) {
  const r = rayFrom(e), b = ballBody.translation();
  return r.distanceSqToPoint(new THREE.Vector3(b.x, b.y, b.z)) < (P.ballRadius * 2.5 + 0.1) ** 2; // generous grab radius
}
function onPlane(e, y) {
  const r = rayFrom(e); if (Math.abs(r.direction.y) < 1e-4) return null;
  const t = (y - r.origin.y) / r.direction.y; if (t < 0) return null;
  const pt = r.origin.clone().addScaledVector(r.direction, t);
  pt.x = THREE.MathUtils.clamp(pt.x, -WALL_X + 0.2, WALL_X - 0.2); pt.z = THREE.MathUtils.clamp(pt.z, -WALL_Z + 0.2, WALL_Z - 0.2);
  return pt;
}
const flickMark = new THREE.Mesh(new THREE.RingGeometry(0.18, 0.26, 32), new THREE.MeshBasicMaterial({ color: '#3fe0ff', transparent: true, opacity: 0, depthWrite: false }));
flickMark.rotation.x = -Math.PI / 2; flickMark.renderOrder = 1; scene.add(flickMark);
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => {
  if (dirOn()) { canvas.setPointerCapture(e.pointerId); return dirMouse('down', e); }   // M110: watching bots, the mouse has the camera (src/dircam.js): no ball grabs, flicks or test shots
  if (typeof animView !== 'undefined' && animView.open) return;   // the animation viewer owns the mouse (right-drag orbits the camera): no ball grabs, flicks or test shots
  canvas.focus(); canvas.setPointerCapture(e.pointerId);
  if (netIsGuest()) return;                                       // online guest: no mouse throws or test shots (net.js)
  if (e.button === 2) {                                           // flick to point (Shift: test shot from there)
    const pt = onPlane(e, 0); if (!pt) return;
    if (e.shiftKey) { log('MOUSE', 'Test shot from ' + pt.x.toFixed(2) + ',' + pt.z.toFixed(2)); testShot(pt); flickMark.position.set(pt.x, 0.008, pt.z); flickMark.material.opacity = 1; return; }
    flickTo(pt, 'mouse flick');
    return;
  }
  if (e.button !== 0) return;
  if (hitsBall(e)) {
    if (ctl.state !== 'free') setState('free', 'mouse grab');
    mouse.drag = true; def.ghost = true; mouse.h = Math.max(ballBody.translation().y, P.ballRadius + 0.02); mouse.hist = [];
    mouse.target = onPlane(e, mouse.h);
    ballBody.setGravityScale(0, true);
    canvas.style.cursor = 'grabbing';
    log('MOUSE', 'Grabbed ball at height ' + mouse.h.toFixed(2) + ' m');
    return;
  }
  dragging = true; lastX = e.clientX;
});

function recallBall() {
  if (typeof animView !== 'undefined' && animView.open) return;   // not while the animation viewer is open
  if (ctl.state === 'held' || ctl.state === 'dribble') { if (!ctl.pending) return; }
  const p = playerBody.translation();
  mate.cooldown = 1; ctl.cooldown = 0; ctl.incoming = null;
  flickTo({ x: p.x + Math.sin(pl.yaw) * 0.3, z: p.z + Math.cos(pl.yaw) * 0.3 }, 'recall (double Square)');
  toast('Ball recalled');
}
// lob the ball so it lands on a floor point (mouse right-click, double-tap Square recall)
function flickTo(pt, why) {
  if (ctl.state !== 'free') setState('free', why);
  def.ghost = true;                               // admin throws pass through the defender
  const g = P.gravity, r = P.ballRadius, b = ballBody.translation();

  const dist = Math.hypot(pt.x - b.x, pt.z - b.z);
  const apex = Math.max(b.y + 0.3, 1.2 + dist * 0.12);
  const vy = Math.sqrt(2 * g * (apex - b.y));
  const t = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(0, b.y - r))) / g;
  ballBody.setGravityScale(1, true);
  ballBody.setLinvel({ x: (pt.x - b.x) / t, y: vy, z: (pt.z - b.z) / t }, true);
  ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
  Object.assign(ballState, { peak: null, bounces: 0, rising: false });
  flickMark.position.set(pt.x, 0.008, pt.z); flickMark.material.opacity = 1;
  log(why === 'mouse flick' ? 'MOUSE' : 'ADMIN', (why === 'mouse flick' ? 'Flick to ' : 'Recall to ') + pt.x.toFixed(2) + ',' + pt.z.toFixed(2) + ' (' + dist.toFixed(2) + ' m, flight ' + t.toFixed(2) + ' s)');
}
canvas.addEventListener('pointerup', e => {
  if (dirOn()) dirMouse('up', e);
  dragging = false;
  if (!mouse.drag) return;
  mouse.drag = false; canvas.style.cursor = '';
  ballBody.setGravityScale(1, true); setLoose('Mouse throw');
  // throw with the mouse's recent velocity (last ~100 ms)
  const h = mouse.hist, now = performance.now(), rec = h.filter(s => now - s.t < 120);
  let v = { x: 0, y: 0, z: 0 };
  if (rec.length >= 2) {
    const a = rec[0], b = rec[rec.length - 1], dt = Math.max(0.016, (b.t - a.t) / 1000);
    v = { x: (b.x - a.x) / dt, y: (b.y - a.y) / dt, z: (b.z - a.z) / dt };
    const sp = Math.hypot(v.x, v.y, v.z); if (sp > 20) { v.x *= 20 / sp; v.y *= 20 / sp; v.z *= 20 / sp; }
  }
  ballBody.setLinvel(v, true);
  ctl.cooldown = P.pickupCooldown;
  Object.assign(ballState, { peak: null, bounces: 0, rising: false });
  const sp = Math.hypot(v.x, v.y, v.z);
  log('MOUSE', sp > 0.3 ? 'Threw ball at ' + sp.toFixed(2) + ' m/s' : 'Dropped ball from ' + mouse.h.toFixed(2) + ' m');
});
canvas.addEventListener('pointermove', e => {
  if (mouse.drag) {
    const pt = onPlane(e, mouse.h); if (pt) { mouse.target = pt; mouse.hist.push({ t: performance.now(), x: pt.x, y: mouse.h, z: pt.z }); if (mouse.hist.length > 30) mouse.hist.shift(); }
    return;
  }
  if (dirOn()) { dragging = false; canvas.style.cursor = ''; return dirMouse('move', e); }
  if (!dragging) { canvas.style.cursor = hitsBall(e) ? 'grab' : ''; return; }
  if (camMode !== 'follow') return;
  camYaw -= (e.clientX - lastX) * 0.008; lastX = e.clientX;
});
function stepMouse() {
  if (!mouse.drag || !mouse.target) return;
  const b = ballBody.translation(), k = 30, t = mouse.target;
  ballBody.setLinvel({ x: (t.x - b.x) * k, y: (mouse.h - b.y) * k, z: (t.z - b.z) * k }, true);
  const w = ballBody.angvel(); ballBody.setAngvel({ x: w.x * 0.9, y: w.y * 0.9, z: w.z * 0.9 }, true);
}
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  if (mouse.drag) {                                               // while carrying: wheel = height
    mouse.h = THREE.MathUtils.clamp(mouse.h - e.deltaY * 0.002, P.ballRadius + 0.02, 4);
    return;
  }
  if (dirOn()) return dirMouse('wheel', e);
  const f = Math.exp(e.deltaY * 0.001);
  if (camMode === 'iso') P.isoZoom = THREE.MathUtils.clamp(camZoomNow() * f, 5, 40);
  else P.followDist = THREE.MathUtils.clamp(P.followDist * f, 3, 20);
  gui.controllersRecursive().forEach(c => c.updateDisplay());
}, { passive: false });
canvas.addEventListener('dblclick', e => { if (dirOn()) dirMouse('dbl', e); });
