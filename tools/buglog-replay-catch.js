// Replays the pad sticks of every catch in a bug log (or several) through the current code: node tools/buglog-replay-catch.js FILE.json...  (gunzip first)
const fs=require('fs'); const { createContext } = require('../sim/context');
(async () => {
  const spans=[]; const T=0.5;
  for (const f of process.argv.slice(2)) {
    const d=JSON.parse(fs.readFileSync(f)); const C=d.cols, ix=n=>C.indexOf(n); const seen=new Set();
    for (const seg of d.segments) { let prev=null, cur=null;
      for (const r of seg.rows) { if (seen.has(r[0])) { prev=r[ix('ball')]; continue; } seen.add(r[0]);
        const mine=r[ix('ball')]==='held'&&r[ix('h1.ctrl')]==='pad'&&r[ix('h1.role')]!=='dfn'&&r[ix('poss')]==='home';
        const pad=[r[ix('padX')],r[ix('padY')],(r[ix('padR2')]>0.5||r[ix('h1.inR2')]>0.5)?1:0, r[0]];
        if (mine&&!cur) cur={f:f.split('/').pop().slice(3,11),t0:r[0],caught:prev!=='dribble',rows:[]};
        if (mine&&cur) cur.rows.push(pad);
        if (!mine&&cur){ if(cur.caught&&cur.rows.some(p=>Math.hypot(p[0],p[1])>=T||(Math.hypot(p[0],p[1])>0.2&&p[2]))) spans.push(cur); cur=null; }
        prev=r[ix('ball')]; } } }
  const g = await createContext({ seed: 5, log: false, settings: { rulesMode: 'half', mateOn: true, teamSize: 2 } });
  const out = JSON.parse(g.run(`(function () {
    teamSizeSet(2); const D = window.__demo, res = [];
    const pad = o => Object.assign({ x: 0, y: 0, sprint: false, protect: false, jump: false, shoot: false, pass: false, lob: false, bounce: false, reset: false, dribble: false, rs: { x: 0, y: 0, m: 0 } }, o);
    const spans = ${JSON.stringify(spans)};
    for (const sp of spans) {
      D.mateSetOn(true, true); D.defSetOn(true, true); P.defSpeed = 0; P.defJumps = 'never'; P.defPokeReach = 0; P.oppBot = false; P.closeGuard = 0; P.pickupCrowd = -0.01; P.rulesMode = 'half'; P.gameMinutes = 4; D.rulesStart(); for (let i = 0; i < 20; i++) D.play(1, pad({}));
      let firstPush = -1, dribbledAt = -1;
      for (let k = 0; k < sp.rows.length; k++) {
        const [x, y, r2] = sp.rows[k], m = Math.hypot(x, y);
        if (firstPush < 0 && (m >= 0.5 || (m > 0.2 && r2))) firstPush = k;
        controlFrame(pad({ x, y, sprint: !!r2 }), simTime * 1000);
        stepPhysics(1 / P.hz); readCur(); stepPhysics(1 / P.hz); readCur();
        if (dribbledAt < 0 && ctl.state === 'dribble') { dribbledAt = k; break; }
        if (ctl.state !== 'held') break;
      }
      res.push({ f: sp.f, t0: sp.t0, rows: sp.rows.length, firstPush, dribbledAt, state: ctl.state });
    }
    return JSON.stringify(res);
  })()`));
  const bad = out.filter(o => !(o.dribbledAt >= 0 && o.dribbledAt <= o.firstPush + 1));
  console.log('spans replayed:', out.length, '| dribble started within 1 row of the first push:', out.length - bad.length, '| not:', bad.length);
  if (bad.length) console.log(JSON.stringify(bad.slice(0, 8)));
})();
