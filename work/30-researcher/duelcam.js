// duelcam.js (lab, topic 30): THE CAMERA OF THE TRIAL PAGE, two views, one press apart (duelCamView).
//   'iso': the game's own isometric view (camera.js: orthographic, P.isoPitch, the diagonals, going along with the man on the ball and the ball by P.ballBias and P.camSmooth), but in the free part of the picture, between the bars of text;
//          and no man (nor the rim, as long as there is room for all) is let out of that part. Turned a quarter at a press.
//   'near': from lower and nearer. It stands still while a round is played, and moves along only when a man or the ball would leave the free part; between two rounds it takes its middle again.
// How near he wants each of them is his own number, in metres (iso: m of court from top to bottom; near: how far off), within what can be shown; it stays till he changes it. Only draws; the one thing the game reads of it is camYaw, as ever.
'use strict';
const DCAM = { view: 'iso', isoYaw: -3 * Math.PI / 4, size: { iso: 12.5, near: 10.5 }, now: { iso: 12.5, near: 10.5 }, least: { iso: 6.5, near: 6 }, most: { iso: 26, near: 26 }, yaw: -Math.PI / 2 - 0.7, pitch: 15, T: new THREE.Vector3(0, 1, 0), cut: true, look: 0, lens: new THREE.PerspectiveCamera(30, 1, 0.1, 200), free: () => ({ top: 0, bottom: 0 }) };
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
const dcMen = (p, b) => { const t = defBody.translation(); return [...dcMan(p.x, p.z, Math.max(0, p.y - PLFEET)), ...dcMan(t.x, t.z, Math.max(0, t.y - FEET)), b.clone()].map(q => (q.y = Math.min(q.y, 4.2), q)); };
function duelCam(dt, p, b) {
  if (window.duelFrame) window.duelFrame(dt);   // the page's own buttons, once a picture
  for (const v of ['iso', 'near']) DCAM.now[v] += (DCAM.size[v] - DCAM.now[v]) * (1 - Math.exp(-18 * dt));
  const cut = DCAM.cut; DCAM.cut = false; const cam = DCAM.view === 'iso' ? dcIso(dt, p, b, cut) : dcNear(dt, p, b, cut); DCAM.look = Math.max(0, DCAM.look - dt); return cam;
}
function dcIso(dt, p, b, cut) {
  isoYawTarget = DCAM.isoYaw; const turn = Math.atan2(Math.sin(isoYawTarget - camYaw), Math.cos(isoYawTarget - camYaw)); camYaw += turn * (cut ? 1 : 1 - Math.exp(-10 * dt));
  const e = THREE.MathUtils.degToRad(P.isoPitch), sn = Math.sin(camYaw), cs = Math.cos(camYaw), hh = DCAM.now.iso / 2, hw = hh * innerWidth / innerHeight, B = dcBox(0.03), mid = (B.t + B.b) / 2 * hh, goal = p.clone().lerp(b, P.ballBias); goal.y = 0.8;
  const span = pts => { const o = { l: 1e9, r: -1e9, t: -1e9, b: 1e9 }; for (const q of pts) { const x = ((q.x - goal.x) * cs - (q.z - goal.z) * sn) / hw, y = ((q.y - goal.y) * Math.cos(e) - ((q.x - goal.x) * sn + (q.z - goal.z) * cs) * Math.sin(e) + mid) / hh; o.l = Math.min(o.l, x); o.r = Math.max(o.r, x); o.t = Math.max(o.t, y); o.b = Math.min(o.b, y); } return o; };
  const men = dcMen(p, b), w = B.r - B.l, h = B.t - B.b; let s = span([...men, ...dcRim()]); if (s.r - s.l > w || s.t - s.b > h) s = span(men);
  const dx = (s.r - s.l > w ? (s.l + s.r - B.l - B.r) / 2 : Math.max(0, s.r - B.r) + Math.min(0, s.l - B.l)) * hw, dy = (s.t - s.b > h ? (s.t + s.b - B.t - B.b) / 2 : Math.max(0, s.t - B.t) + Math.min(0, s.b - B.b)) * hh / Math.sin(e);   // along the floor
  goal.x += dx * cs - dy * sn; goal.z += -dx * sn - dy * cs; camTarget.lerp(goal, cut ? 1 : 1 - Math.exp(-P.camSmooth * dt)); const D = 60;
  ortho.position.set(camTarget.x + sn * Math.cos(e) * D, camTarget.y + Math.sin(e) * D, camTarget.z + cs * Math.cos(e) * D); Object.assign(ortho, { left: -hw, right: hw, top: hh - mid, bottom: -hh - mid }); ortho.updateProjectionMatrix(); ortho.lookAt(camTarget); return ortho;
}
function dcNear(dt, p, b, cut) {
  const c = DCAM.lens, D = DCAM.now.near, men = dcMen(p, b); camYaw = isoYawTarget = DCAM.yaw; if (c.aspect !== innerWidth / innerHeight) { c.aspect = innerWidth / innerHeight; c.updateProjectionMatrix(); DCAM.look = 0.5; }
  if (DUEL.phase === 'ready' || DCAM.look > 0 || cut) { const B = dcBox(0.035), all = [...men, ...dcRim()]; let g = dcFit(all, D, DCAM.T); dcPlace(g.T, D); const s = dcSpan(all); if (s.r - s.l > (B.r - B.l) * 1.03 || s.t - s.b > (B.t - B.b) * 1.03) g = dcFit(men, D, DCAM.T); DCAM.T.lerp(g.T, cut ? 1 : 1 - Math.exp(-(DCAM.look > 0 ? 14 : 7) * dt)); }
  for (let i = 0; i < 2; i++) { dcPlace(DCAM.T, D); const B = dcBox(0.03), s = dcSpan(men), dx = s.r - s.l > B.r - B.l ? (s.l + s.r - B.l - B.r) / 2 : Math.max(0, s.r - B.r) + Math.min(0, s.l - B.l), dy = s.t - s.b > B.t - B.b ? (s.t + s.b - B.t - B.b) / 2 : Math.max(0, s.t - B.t) + Math.min(0, s.b - B.b); if (dx || dy) dcGo(DCAM.T, D, dx * Math.min(1, 9 * dt), dy * Math.min(1, 5 * dt)); }
  dcPlace(DCAM.T, D); camTarget.copy(DCAM.T); return c;
}
// what he asks for. turn: -1, 0, 1; near: -1, 0, 1; first: the press itself, else it is held. Returns 'nearest' or 'farthest' when there is no more to show
function duelCamAsk(dt, turn, near, first) {
  const v = DCAM.view; if (turn) { if (v === 'iso') { if (first) DCAM.isoYaw += turn * Math.PI / 2; } else { DCAM.yaw += turn * (first ? 0.06 : 1.3 * dt); DCAM.look = 0.5; } }
  if (!near) return ''; const q = DCAM.size[v] * Math.exp(-near * (first ? 0.12 : 1.1 * dt)), k = Math.max(DCAM.least[v], Math.min(DCAM.most[v], q)); DCAM.size[v] = k; if (v === 'near') DCAM.look = 0.5; return k === q ? '' : near > 0 ? 'nearest' : 'farthest';
}
function duelCamView(v) { DCAM.view = v || (DCAM.view === 'iso' ? 'near' : 'iso'); DCAM.cut = true; }
// what the page adds to a saved bug log: which guard it was, what was marked, the last rounds
function duelLog() { return { page: document.title, ways: window.__WAYS || null, now: window.__duelNow ? window.__duelNow() : null, way: DUEL.way, marks: (window.__duelMarks || []).slice(), rounds: DUEL.rows.map(r => ({ n: r.n, team: r.team, way: r.way, end: r.end, secs: r.secs, by: r.by, lost: r.lost || 0, shot: r.shot || null })), camera: { view: DCAM.view, yaw: +camYaw.toFixed(3), size: +DCAM.size[DCAM.view].toFixed(2) } }; }
