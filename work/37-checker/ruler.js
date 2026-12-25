// ruler.js : the checker's own ruler. Only the three men come from the researcher (men37.js); running them, the angles, the floor and the slides are worked out here from the joints alone.
const { men } = require('../37-researcher/men37.js'), DT = 1 / 120, DEG = 180 / Math.PI, SIDES = ['L', 'R'];
function run(name, stick, secs, { ball = false, hand = -1, yaw = 0 } = {}) {
  const M = men[name], m = M.make({ x: 0, z: 0, yaw, ball: ball ? undefined : false, hand }); if (!ball) { m.ballOf = null; m.ball = 0; }
  const out = []; for (let i = 0; i < Math.round(secs / DT); i++) { const J = M.step(m, { x: 0, z: 0, low: false, fast: false, ...stick(i * DT) }, DT), P = {}; for (const k in J) if (J[k] && typeof J[k].y === 'number') P[k] = [J[k].x, J[k].y, J[k].z]; out.push({ t: i * DT, P, x: m.x, z: m.z, v: Math.hypot(m.vx, m.vz), gen: !!m.gen, piece: m.c && m.c.id, says: m.foot.map(f => f.down), ball: m.ballOf ? [m.ballOf.x, m.ballOf.y, m.ballOf.z] : null, state: m.ballOf && m.ballOf.state }); }
  return out;
}
const sub = (a, b) => a.map((v, i) => v - b[i]), len = a => Math.hypot(...a), dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), between = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b) / len(a) / len(b)))) * DEG;
// f = the way he runs, flat, length 1. thigh + ahead; knee 0 straight; foot 0 flat, 90 toes down, >90 toes back; ankle = shin to foot, 90 standing
function leg(P, s, f) { const th = sub(P['knee' + s], P['hip' + s]), sh = sub(P['ankle' + s], P['knee' + s]), ft = sub(P['tiptoe' + s], P['heel' + s]); let foot = Math.atan2(-ft[1], dot(ft, f)) * DEG; if (foot < -90) foot += 360;
  return { thigh: Math.atan2(dot(th, f), -th[1]) * DEG, knee: between(th, sh), foot, ankle: 180 - between(sh, sub(P['tiptoe' + s], P['ankle' + s])), ankleH: P['ankle' + s][1], low: Math.min(P['heel' + s][1], P['toe' + s][1], P['tiptoe' + s][1]) }; }
// on the floor: some point of the sole is under 3.5 cm and moves under 0.8 m/s over the floor
function floor(R, s) { return R.map((r, i) => { if (!i) return false; return ['heel', 'toe', 'tiptoe'].some(k => { const a = r.P[k + s], b = R[i - 1].P[k + s]; return a[1] < 0.035 && Math.hypot(a[0] - b[0], a[2] - b[2]) / DT < 0.8; }); }); }
const pct = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.round(p * (s.length - 1))]; }, mean = a => a.reduce((x, y) => x + y, 0) / a.length;
module.exports = { run, leg, floor, sub, len, between, pct, mean, DT, SIDES, men };
