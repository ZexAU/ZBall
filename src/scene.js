// scene.js: Three.js renderer, lights, court floor texture and walls (walls facing the camera are hidden).
'use strict';

/* ============================================================
   RENDERING
   ============================================================ */
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#13262a');

const hemi = new THREE.HemisphereLight('#fff3df', '#2a2018', 1.4);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff6e8', 2.6);
sun.position.set(-6, 18, 9);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 12, bottom: -12, near: 1, far: 50 });
sun.shadow.bias = -0.0005;
sun.shadow.normalBias = 0.02;
scene.add(sun);

const COURT_X = 14, COURT_Z = 7.5;   // half lengths of a 28 x 15 m court
const WALL_X = 16, WALL_Z = 9.5;     // walls with a 2 m apron

function courtTexture() {
  const S = 64, W = WALL_X * 2 * S, H = WALL_Z * 2 * S;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const X = x => (x + WALL_X) * S, Z = z => (z + WALL_Z) * S;
  g.fillStyle = '#1f4a4a'; g.fillRect(0, 0, W, H);                 // apron
  // maple planks
  const px0 = X(-COURT_X), pz0 = Z(-COURT_Z), pw = COURT_X * 2 * S, ph = COURT_Z * 2 * S;
  g.fillStyle = '#d9a46a'; g.fillRect(px0, pz0, pw, ph);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const plank = 0.18 * S;
  for (let z = pz0, row = 0; z < pz0 + ph; z += plank, row++) {
    let x = px0 - rnd() * 3 * S;
    while (x < px0 + pw) {
      const len = (1.5 + rnd() * 2.5) * S, l = 62 + rnd() * 10;
      g.fillStyle = `hsl(30 ${55 + rnd() * 10}% ${l}%)`;
      g.fillRect(Math.max(x, px0), z, Math.min(len, px0 + pw - x), plank - 1);
      x += len;
    }
  }
  // painted areas
  const teal = '#127c74';
  for (const s of [-1, 1]) {
    g.fillStyle = teal;
    const kx0 = X(s > 0 ? COURT_X - 5.8 : -COURT_X);
    g.fillRect(kx0, Z(-2.45), 5.8 * S, 4.9 * S);
  }
  g.beginPath(); g.arc(X(0), Z(0), 1.8 * S, 0, Math.PI * 2); g.fillStyle = teal; g.fill();
  // lines
  g.strokeStyle = '#fbf7ef'; g.lineWidth = 0.05 * S;
  g.strokeRect(px0, pz0, pw, ph);
  g.beginPath(); g.moveTo(X(0), Z(-COURT_Z)); g.lineTo(X(0), Z(COURT_Z)); g.stroke();
  g.beginPath(); g.arc(X(0), Z(0), 1.8 * S, 0, Math.PI * 2); g.stroke();
  const t0 = Math.asin(6.6 / 6.75);
  for (const s of [-1, 1]) {
    const bx = s * (COURT_X - 1.575), ft = s * (COURT_X - 5.8);
    g.strokeRect(X(s > 0 ? ft : -COURT_X), Z(-2.45), 5.8 * S, 4.9 * S);
    g.beginPath(); g.arc(X(ft), Z(0), 1.8 * S, 0, Math.PI * 2); g.stroke();
    // three-point line
    const cx = s * (COURT_X - 1.575 - Math.sqrt(6.75 ** 2 - 6.6 ** 2));
    for (const zz of [-6.6, 6.6]) { g.beginPath(); g.moveTo(X(s * COURT_X), Z(zz)); g.lineTo(X(cx), Z(zz)); g.stroke(); }
    g.beginPath();
    if (s > 0) g.arc(X(bx), Z(0), 6.75 * S, Math.PI - t0, Math.PI + t0); else g.arc(X(bx), Z(0), 6.75 * S, -t0, t0);
    g.stroke();
    g.beginPath();
    if (s > 0) g.arc(X(bx), Z(0), 1.25 * S, Math.PI / 2, Math.PI * 1.5); else g.arc(X(bx), Z(0), 1.25 * S, -Math.PI / 2, Math.PI / 2);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}
const floor = new THREE.Mesh(new THREE.PlaneGeometry(WALL_X * 2, WALL_Z * 2),
  new THREE.MeshStandardMaterial({ map: courtTexture(), roughness: 0.5, metalness: 0 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

/* M114 (P.halfStripe): in a half-court game the far half of the floor (x < 0; play is at the east basket, src/rules.js) carries faint grey
   diagonal stripes. Drawing only, and part of the floor's own colour (no second surface that could flicker against it), so shadows, rings,
   marks and players lie over it. An edge is as soft as one pixel, and stripes too fine to see (far off, at a low angle) fade to their average. */
const halfStripeU = { value: 0 }, STRIPE = { every: 1, share: 0.4, turn: 67.5 * Math.PI / 180, col: '#6d757b' };   // m from stripe to stripe; the share of it that is grey; the angle to the sideline (at 45 the iso cameras see them level or upright, not diagonal)
floor.material.onBeforeCompile = sh => {
  sh.uniforms.uStripe = halfStripeU; sh.uniforms.uStripeCol = { value: new THREE.Color(STRIPE.col) };
  sh.vertexShader = 'varying vec2 vCourt;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vCourt = vec2(position.x, -position.y);');
  sh.fragmentShader = 'uniform float uStripe; uniform vec3 uStripeCol; varying vec2 vCourt;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  if (uStripe > 0.0) {
    float f = dot(vCourt, vec2(${(Math.sin(STRIPE.turn) / STRIPE.every).toFixed(5)}, ${(-Math.cos(STRIPE.turn) / STRIPE.every).toFixed(5)})), w = max(fwidth(f), 1e-5);
    float s = clamp((abs(fract(f) - 0.5) - ${(0.5 - STRIPE.share / 2).toFixed(4)}) * 2.0 / w + 0.5, 0.0, 1.0);
    s = mix(s, ${STRIPE.share.toFixed(4)}, smoothstep(0.25, 0.6, w));
    vec2 e = max(fwidth(vCourt), vec2(1e-5));
    s *= clamp((-0.025 - vCourt.x) / e.x, 0.0, 1.0) * clamp((vCourt.x + ${COURT_X.toFixed(2)}) / e.x, 0.0, 1.0) * clamp((${COURT_Z.toFixed(2)} - abs(vCourt.y)) / e.y, 0.0, 1.0);
    diffuseColor.rgb = mix(diffuseColor.rgb, uStripeCol, s * uStripe);
  }`);
};
// The court being played: a guest runs no rules of its own, so it goes by the host's settings (src/net.js).
floor.onBeforeRender = () => { halfStripeU.value = (netIsGuest() ? P.rulesMode : rules.mode) === 'half' ? P.halfStripe : 0; };

const WALL_T = 0.3, WALL_VIS_H = 0.9;
const wallMat = new THREE.MeshStandardMaterial({ color: '#e9e1d2', roughness: 0.8 });
const wallTrim = new THREE.MeshStandardMaterial({ color: '#ff7a2f', roughness: 0.6 });
const wallDefs = [
  [0, WALL_Z + WALL_T / 2, WALL_X + WALL_T, WALL_T / 2],
  [0, -WALL_Z - WALL_T / 2, WALL_X + WALL_T, WALL_T / 2],
  [WALL_X + WALL_T / 2, 0, WALL_T / 2, WALL_Z],
  [-WALL_X - WALL_T / 2, 0, WALL_T / 2, WALL_Z]
];
// Walls between the camera and the court are hidden (collision stays) so they never cover the play.
const wallVis = [];
for (const [x, z, hx, hz] of wallDefs) {
  const grp = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BoxGeometry(hx * 2, WALL_VIS_H, hz * 2), wallMat);
  m.position.set(x, WALL_VIS_H / 2, z); m.castShadow = m.receiveShadow = true; grp.add(m);
  const t = new THREE.Mesh(new THREE.BoxGeometry(hx * 2 + 0.02, 0.08, hz * 2 + 0.02), wallTrim);
  t.position.set(x, WALL_VIS_H - 0.03, z); grp.add(t); // sits slightly proud of the top: no flicker
  scene.add(grp);
  wallVis.push({ grp, nx: Math.sign(x), nz: Math.sign(z) });
}

function updateWallVisibility() {
  for (const w of wallVis) w.grp.visible = !viewHides(w.nx, w.nz);   // src/dircam.js: by the side the picture is seen from
}
