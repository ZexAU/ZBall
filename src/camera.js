// camera.js: Isometric and follow cameras, resizing, and activeCam.
'use strict';

/* ============================================================
   CAMERAS
   ============================================================ */
const persp = new THREE.PerspectiveCamera(50, 1, 0.1, 200);
const ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
let camMode = 'iso';
let isoYawTarget = Math.PI / 4;
// Switch between the isometric and follow cameras (C key and the game menu).
function setCamMode(mode) {
  if (mode === camMode) return;
  camMode = mode;
  if (camMode === 'iso') isoYawTarget = Math.round((camYaw - Math.PI / 4) / (Math.PI / 2)) * (Math.PI / 2) + Math.PI / 4;
  toast(camMode === 'iso' ? 'Isometric camera' : 'Follow camera'); log('CAM', 'Switched to ' + camMode);
}
const camTarget = new THREE.Vector3(-3, 0, 2);
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  persp.aspect = w / h; persp.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();
const camShown = { hh: 0 };   // half of what the isometric camera shows top to bottom while it finds the zoom by itself (M202, the visit ?man=new only); 0: P.isoZoom has it
const camZoomNow = () => camShown.hh > 0 ? camShown.hh * 2 : P.isoZoom;   // what a turn of the wheel starts from
function updateCamera(dt, playerPos, ballPos) {
  const goal = playerPos.clone().lerp(ballPos, P.ballBias); goal.y = NM !== null ? 0.8 : 0;   // M178: so near, the picture is centred on the man and not on the floor under him, as on the trial page
  const near = NM !== null ? nmFrame(playerPos, goal, dt) : null;     // M202: he and the hoop, as near as that allows (src/newman/newman.js); null: zoomed by hand, or not his court
  if (near) camTarget.copy(goal); else camTarget.lerp(goal, 1 - Math.exp(-P.camSmooth * dt)); camShown.hh = near || 0;   // M205: his camera speeds up and slows down by itself (nmFrame)
  if (camMode === 'iso') {
    let d = isoYawTarget - camYaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    camYaw += d * (1 - Math.exp(-10 * dt));
    const pitch = THREE.MathUtils.degToRad(P.isoPitch), dist = 60;
    ortho.position.set(camTarget.x + Math.sin(camYaw) * Math.cos(pitch) * dist, camTarget.y + Math.sin(pitch) * dist, camTarget.z + Math.cos(camYaw) * Math.cos(pitch) * dist);
    const hh = (typeof five === 'function' && five() ? P.fiveZoom : camZoomNow()) / 2, hw = hh * innerWidth / innerHeight;
    Object.assign(ortho, { left: -hw, right: hw, top: hh, bottom: -hh });
    ortho.updateProjectionMatrix();
    ortho.lookAt(camTarget);
    return ortho;
  }
  persp.position.set(camTarget.x + Math.sin(camYaw) * P.followDist, P.followHeight, camTarget.z + Math.cos(camYaw) * P.followDist);
  persp.lookAt(camTarget.x, 1, camTarget.z);
  return persp;
}

let activeCam = ortho;
