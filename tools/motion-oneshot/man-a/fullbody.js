// fullbody.js: the game's full body on the sandbox's man (M201), as the game draws `?man=new`: src/charrig.js and the proportions of src/sbody.js as they are (build-page.js puts them in front of this), and his joints hung on them as nmJoints does (src/newman/newman.js on main).
//   const B = FullBody(THREE, { H, color });  scene.add(B.mesh);  B.update(J)
const nmV = (a, b) => new THREE.Vector3(a.x - b.x, a.y - b.y, a.z - b.z);
function nmSide(J, s, D) { const d = new THREE.Vector3().crossVectors(nmV(J.el[s], J.sh[s]), nmV(J.wr[s], J.el[s])).negate(); J.side[s] = d.lengthSq() > 1e-6 * D.H * D.H ? d.normalize() : J.CL.clone(); }
function nmJoints(G, D) {
  const J = { hip: {}, knee: {}, ank: {}, heel: {}, ball: {}, toeA: {}, tip: {}, fl: {}, sh: {}, el: {}, wr: {}, hd: {}, side: {} }, X = q => new THREE.Vector3(1, 0, 0).applyQuaternion(q), Y = q => new THREE.Vector3(0, 1, 0).applyQuaternion(q);
  J.P0 = _SV(G.pelvis); const trunk = nmV(G.neck, G.pelvis), pq = sbFrame(nmV(G.hipL, G.hipR), nmV(G.spine, G.pelvis).normalize().multiplyScalar(0.5).add(trunk.normalize().multiplyScalar(0.5))), cq = sbFrame(nmV(G.shL, G.shR), nmV(G.neck, G.mid));
  J.PL = X(pq); J.PU = Y(pq); J.cq = cq; J.CL = X(cq); J.CU = Y(cq); const CF = new THREE.Vector3(0, 0, 1).applyQuaternion(cq); J.qL = pq.clone().slerp(cq, 0.5);
  J.sb = J.P0.clone().addScaledVector(J.PU, D.spineB);
  J.mid = _SV(G.shL).add(_SV(G.shR)).multiplyScalar(0.5).addScaledVector(J.CU, -D.shY).addScaledVector(CF, 0.01 * D.H); J.nb = J.mid.clone().addScaledVector(J.CU, D.thor);
  const hf = nmV(G.nose, G.head), hu = nmV(G.head, G.neck).normalize(); J.hq = sbFrame(new THREE.Vector3().crossVectors(hu, hf), hu);
  J.nt = J.nb.clone().add(new THREE.Vector3(0, D.neck, 0).applyQuaternion(J.hq)); J.head = J.nt.clone().add(new THREE.Vector3(0, D.headCY, D.headCZ).applyQuaternion(J.hq));
  for (const s of [1, -1]) {
    const n = s > 0 ? 'L' : 'R'; J.hip[s] = _SV(G['hip' + n]); J.knee[s] = _SV(G['knee' + n]); J.ank[s] = _SV(G['ankle' + n]); J.heel[s] = _SV(G['heel' + n]); J.ball[s] = _SV(G['toe' + n]); J.toeA[s] = J.ball[s].clone(); J.toeA[s].y -= 0.004 * D.H; J.tip[s] = _SV(G['tiptoe' + n]);
    J.fl[s] = new THREE.Vector3().crossVectors(_SUP, nmV(G['toe' + n], G['heel' + n]).setY(0)).normalize();
    J.sh[s] = _SV(G['sh' + n]); J.el[s] = _SV(G['elbow' + n]); J.wr[s] = _SV(G['wrist' + n]); J.hd[s] = _SV(G['tip' + n]); nmSide(J, s, D);
  }
  return J;
}
const D = sbDims(H, 1.06), body = CharacterRig.makeBody(D, { H, W: 98 * Math.pow(H / 1.98, 2), A: 1.06 }, 1, true, CharacterRig.STYLES.hybrid);
body.mesh.material.color.set(color);
return { mesh: body.mesh, update: J => body.update(nmJoints(J, D)) };
