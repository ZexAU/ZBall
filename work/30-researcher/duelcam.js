// duelcam.js (lab, topic 30): THE CAMERA OF THE TRIAL PAGE. It turns and comes nearer only when he asks (duelCamAsk), and stands still while a round is played: it moves along only when a man or the ball would
// otherwise leave the free part of the picture (between the bars of text). Between two rounds it looks for the place where both men, the ball and the rim are seen. Only draws; the one thing the game reads of it is camYaw, as ever.
'use strict';
const DCAM = { yaw: -Math.PI / 2 - 0.7, zoom: 1, pitch: 15, T: new THREE.Vector3(0, 1, 0), D: 0, cut: true, look: 0, lens: new THREE.PerspectiveCamera(30, 1, 0.1, 200), free: () => ({ top: 0, bottom: 0 }), log: [] };
Object.freeze(DCAM.log);
function dcPlace(T, D) {
  const c = DCAM.lens, e = DCAM.pitch * Math.PI / 180; c.position.set(T.x + Math.sin(DCAM.yaw) * Math.cos(e) * D, T.y + Math.sin(e) * D, T.z + Math.cos(DCAM.yaw) * Math.cos(e) * D); c.lookAt(T); c.updateMatrixWorld(true);
}
// the free part of the picture in the lens's own numbers (-1 to 1), a margin inside it
function dcBox(m) { const f = DCAM.free(), h = innerHeight; return { l: -1 + m, r: 1 - m, t: 1 - 2 * f.top / h - m, b: -1 + 2 * f.bottom / h + m }; }
function dcSpan(pts) { const o = { l: 9, r: -9, t: -9, b: 9 }, q = new THREE.Vector3(); const c = DCAM.lens, k = 1 / Math.tan(c.fov * Math.PI / 360); c.matrixWorldInverse.copy(c.matrixWorld).invert(); for (const p of pts) { q.copy(p).applyMatrix4(c.matrixWorldInverse); const d = Math.max(1, -q.z), x = q.x * k / d / c.aspect, y = q.y * k / d; o.l = Math.min(o.l, x); o.r = Math.max(o.r, x); o.t = Math.max(o.t, y); o.b = Math.min(o.b, y); } return o; }
// he goes along over the floor: to the side, and into the picture instead of up, so that a man who runs at the lens does not grow
function dcGo(T, D, dx, dy) { const c = DCAM.lens, h = Math.tan(c.fov * Math.PI / 360) * D, l = v => Math.max(-0.5, Math.min(0.5, v)), a = l(dx) * h * c.aspect, b = l(dy) * h / Math.sin(DCAM.pitch * Math.PI / 180), s = Math.sin(DCAM.yaw), o = Math.cos(DCAM.yaw); T.x += o * a - s * b; T.z += -s * a - o * b; }
// moves T so that the picture slides by (dx, dy)
function dcShift(T, D, dx, dy) { const c = DCAM.lens, h = Math.tan(c.fov * Math.PI / 360) * D, X = new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 0), Y = new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 1); T.addScaledVector(X, dx * h * c.aspect).addScaledVector(Y, dy * h); }
function dcFit(pts, D, T, m = 0.035) {   // D given: the middle only. Returns { T, D }
  const own = !D; D = D || 14; T = T.clone(); const B = dcBox(m); for (let i = 0; i < 14; i++) { dcPlace(T, D); const s = dcSpan(pts); dcShift(T, D, (s.l + s.r - B.l - B.r) / 2, (s.t + s.b - B.t - B.b) / 2); if (own) D *= Math.max(0.6, Math.min(1.6, Math.max((s.r - s.l) / (B.r - B.l), (s.t - s.b) / (B.t - B.b)))); }
  return { T, D };
}
const dcMan = (x, z, y = 0) => { const o = [], c = 0.45; for (const [a, b] of [[c, 0], [-c, 0], [0, c], [0, -c]]) o.push(new THREE.Vector3(x + a, 0, z + b), new THREE.Vector3(x + a, y + 2.05, z + b)); return o; };
const dcRim = () => { const H = HOOPS[0]; return [new THREE.Vector3(H.x, 3.4, H.z - 0.4), new THREE.Vector3(H.x, 3.4, H.z + 0.4), new THREE.Vector3(H.x, 2.6, 0)]; };
// (nearer than the rim allows, both men are the middle)
function duelCam(dt, p, b) {
  if (window.duelFrame) window.duelFrame(dt);   // the page's own buttons, once a picture
  const t = defBody.translation(), men = [...dcMan(p.x, p.z, Math.max(0, p.y - PLFEET)), ...dcMan(t.x, t.z, Math.max(0, t.y - FEET)), b.clone()].map(q => (q.y = Math.min(q.y, 4.2), q)), ask = DCAM.look > 0, c = DCAM.lens; DCAM.look = Math.max(0, DCAM.look - dt); camYaw = isoYawTarget = DCAM.yaw;
  if (c.aspect !== innerWidth / innerHeight) { c.aspect = innerWidth / innerHeight; c.updateProjectionMatrix(); DCAM.look = 0.5; }
  if (DUEL.phase === 'ready' || ask || DCAM.cut) { const all = [...men, ...dcRim()], D1 = Math.max(5.5, dcFit(all, 0, DCAM.T).D * DCAM.zoom), g = dcFit(DCAM.zoom < 0.97 ? men : all, D1, DCAM.T), k = DCAM.cut ? 1 : 1 - Math.exp(-(ask ? 14 : 7) * dt); DCAM.T.lerp(g.T, k); DCAM.D += (D1 - DCAM.D) * k; DCAM.cut = false; }
  const D = DCAM.D;
  for (let i = 0; i < 2; i++) { dcPlace(DCAM.T, D); const B = dcBox(0.03), s = dcSpan(men), dx = s.r - s.l > B.r - B.l ? (s.l + s.r - B.l - B.r) / 2 : Math.max(0, s.r - B.r) + Math.min(0, s.l - B.l), dy = s.t - s.b > B.t - B.b ? (s.t + s.b - B.t - B.b) / 2 : Math.max(0, s.t - B.t) + Math.min(0, s.b - B.b); if (dx || dy) dcGo(DCAM.T, D, dx * Math.min(1, 9 * dt), dy * Math.min(1, 5 * dt)); }
  dcPlace(DCAM.T, D); camTarget.copy(DCAM.T); return DCAM.lens;
}
// turn: radians, near: e-folds nearer
function duelCamAsk(turn, near) { DCAM.yaw += turn; DCAM.zoom = Math.max(0.45, Math.min(1.7, DCAM.zoom * Math.exp(-near))); DCAM.look = 0.5; }
// what the page adds to a saved bug log: which guard it was, what was marked, the last rounds
function duelLog() { return { page: document.title, ways: window.__WAYS || null, now: window.__duelNow ? window.__duelNow() : null, way: DUEL.way, marks: (window.__duelMarks || []).slice(), rounds: DUEL.rows.map(r => ({ n: r.n, team: r.team, way: r.way, end: r.end, secs: r.secs, by: r.by, lost: r.lost || 0, shot: r.shot || null })), camera: { yaw: +DCAM.yaw.toFixed(3), zoom: +DCAM.zoom.toFixed(2) } }; }
