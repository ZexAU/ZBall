// kit.js: What every player wears. One colour per team on the whole body; the player is told apart by a shade on the
// head only. This is the one place the look is assigned: when jerseys come, a kit (body, head and later number and trim)
// is looked up here and nothing else needs to know the colours. src/player.js, teammate.js, defender.js and skeleton.js
// draw whatever kit they are given; src/players.js hands each player theirs; src/net.js recolours the head for online play.
'use strict';

const TEAM_BODY = { home: '#2f5bd3', away: '#d8432e' };                         // blue team, red team
const HEAD_SHADE = { home: ['#1b3688', '#9fd3f5', '#4f7be8', '#0f1f4f', '#d8ecff'], away: ['#86241a', '#f6b392', '#e87a5f', '#4a120c', '#ffe0d2'] };   // slot 1 darker, slot 2 lighter; slots 3 to 5 for 5v5 (src/five.js)
const kitOf = (team, slot) => ({ colour: TEAM_BODY[team], head: HEAD_SHADE[team][slot - 1] });
// a head shade as a cap on a capsule body (the capsule's top, tinted); returns its material so it can be recoloured
function headCap(group, head) {
  const mat = new THREE.MeshStandardMaterial({ color: head, roughness: 0.55 });
  const cap = new THREE.Mesh(new THREE.SphereGeometry(PR * 1.02, 20, 8, 0, Math.PI * 2, 0, Math.PI * 0.36), mat);
  cap.position.y = PH; group.add(cap);
  group.userData.headMat = mat; group.userData.headCap = cap;
  return mat;
}
// the cap stays on top of a capsule stretched to a player's height: centreY is the capsule's centre in the group, sy its stretch
function headCapFit(group, centreY, sy) { const c = group.userData.headCap; if (c) { c.position.y = centreY + PH * sy; c.scale.y = sy; } }
