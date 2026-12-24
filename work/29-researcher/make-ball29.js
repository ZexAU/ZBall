// make-ball29.js GAME : ball-sprint29.js = Trial A6's ball with topic 27's three changes (L) and topic 29's ball at speed (ball29.js). BallOf(Man) is L's; BallOf(Man, true) has the new one
'use strict';
const fs = require('fs'), path = require('path'), D = __dirname + '/', G = path.resolve(process.argv[2]) + '/tools/motion-oneshot/man-a/ball.js'; let s = fs.readFileSync(G, 'utf8');
{ const src = fs.readFileSync(D + '../27-researcher/make-ball.js', 'utf8').split('\n').filter(l => !/^'use strict'|writeFileSync|^\/\//.test(l)).join('\n').replace(/^const fs=.*$/m, '').replace(/'use strict';/, ''); s = new Function('s', src.replace(/const put=.*;\};?$/m, m => m) + '\nreturn s;')(s); }
const put = (a, b, n = 1) => { const k = s.split(a).length - 1; if (k !== n) throw Error(k + ' times: ' + a.slice(0, 80)); s = s.split(a).join(b); };
put('const BallOf = Man => {', 'const BallOf = (Man, FB) => {');
put('  /* ONE STEP: the stick', fs.readFileSync(D + 'ball29.js', 'utf8') + '  /* ONE STEP: the stick');
// the flight: the floor grips a ball that was pushed like that, once
put('function fly(b, t) { let y = b.y, v = b.vy, s = 0, n = 0;', 'function fly(b, t) { let y = b.y, v = b.vy, s = 0, n = 0, k = 1, x0 = 0; const hz = u => x0 + k * u;');
put('if (s + td > t) break; s += td;', 'if (s + td > t) break; s += td; if (b.fast && b.n + n === 0) { x0 = s - S9.grip * s; k = S9.grip; }');
put('return { x: b.x + b.vx * t, y: S.r, z: b.z + b.vz * t, vy: 0, n }; }', 'return { x: b.x + b.vx * hz(t), y: S.r, z: b.z + b.vz * hz(t), vx: b.vx * k, vz: b.vz * k, vy: 0, n }; }');
put('return { x: b.x + b.vx * t, y: y + v * u - 0.5 * S.g * u * u, z: b.z + b.vz * t, vy: v - S.g * u, n }; }', 'return { x: b.x + b.vx * hz(t), y: y + v * u - 0.5 * S.g * u * u, z: b.z + b.vz * hz(t), vx: b.vx * k, vz: b.vz * k, vy: v - S.g * u, n }; }');
put('u = face(m, A.yaw, to, b.vx - (A2.x - A.x) / h, b.vz - (A2.z - A.z) / h)', 'u = face(m, A.yaw, to, f.vx - (A2.x - A.x) / h, f.vz - (A2.z - A.z) / h)');
put('rx = b.vx - (A2.x - A.x) / h, rz = b.vz - (A2.z - A.z) / h, sv', 'rx = f.vx - (A2.x - A.x) / h, rz = f.vz - (A2.z - A.z) / h, sv');
put('for (const o of [b, b.free]) { o.vy -= S.g * dt;', 'for (const o of [b, b.free]) { const n0 = o === b ? b.n : b.free.n || 0; o.vy -= S.g * dt;');
put('o.vy = -vi * S.e; if (o === b) {', 'o.vy = -vi * S.e; if (b.fast && !n0) { o.vx *= S9.grip; o.vz *= S9.grip; } if (o !== b) o.n = n0 + 1; if (o === b) {');
// in the hand
put('b.plan = plan(b, m); b.look = 0.05;', 'b.plan = sprints(m, b) && planFast(b, m) || plan(b, m); b.look = 0.05;');
put('const h3 = p.T + tl, i3 = Math.max(1e-5, (h3 ** 3 - p.T ** 3) / 3)', 'const pT = p.fast ? p.Th : p.T, h3 = pT + tl, i3 = Math.max(1e-5, (h3 ** 3 - pT ** 3) / 3)');
put('rest = b.vy > 0 ? face(m, m.yaw, h, b.vx - m.vx, b.vz - m.vz)', 'rest = p.fast ? face9(m, m.yaw, h) : b.vy > 0 ? face(m, m.yaw, h, b.vx - m.vx, b.vz - m.vz)');
put("b.goHand = b.hand; b.state = I.state = 'air';", "b.goHand = b.hand; b.fast = own && !!p.fast; b.due = p.T; b.state = I.state = 'air';");
put('b.vz + q.z), dt, S.armAcc * 1.6); }', 'b.vz + q.z), dt, S.armAcc * (b.plan && b.plan.fast ? 5 : 1.6), b.plan && b.plan.fast ? 120 : 60); if (b.plan && b.plan.fast) { const d = sub(b.p, V(b.x, b.y, b.z)), l = len(d); if (l < S.r) b.p = add(b.p, unit(d), S.r - l); } }'); put('-Math.min(2.5, fm / 5)', '-(p.fast ? Math.min(0.8, fm / 40) : Math.min(2.5, fm / 5))'); put('b.u = toward(b.u, t, S.round * dt);', 'b.u = toward(b.u, t, (p.fast ? 9 : S.round) * dt);'); put('function track(b, p, v, dt, most) { const w = 60,', 'function track(b, p, v, dt, most, w = 60) { const');
put('const e = 1 - Math.pow(0.5, dt / S.ease);', 'const e = 1 - Math.pow(0.5, dt / (p.fast ? 0.006 : S.ease));'); put('if (b.vy < 0 && (b.y <= p.yr + 0.002 || b.y < 0.2)', 'const late = p.fast && b.y > 0.62 && b.apart < 0.02 && Math.hypot((p.ct.x - b.x) / p.Th - b.vx, (p.ct.z - b.z) / p.Th - b.vz) > 0.35;\n      if (b.vy < 0 && !late && (b.y <= p.yr + 0.002 || b.y < 0.2)');
// in the air
put('b.m = meet(b, m); b.look = 0.03;', 'b.m = b.fast && meetFast(b, m) || meet(b, m); b.look = 0.03;'); put('if (b.m) b.m.t -= dt;', 'if (b.m) b.m.t -= dt; b.due -= dt;');
put('else if (b.m && (b.n || b.t > 0.05)) {', 'else if (b.own = !!(b.fast && b.t > 0.06 && (!b.m || b.m.t > S9.reach))) { const q = palmAt(J, n2), o = b.ownP && m.t - b.ownP.t < dt * 1.5 ? b.ownP.p : q; b.ownP = { p: q, t: m.t }; track(b, q, mul(sub(q, o), 1 / dt), dt, S.armAcc * 0.8); }\n    else if (b.m && (b.n || b.t > 0.05)) {');
put('armTo(K, J, n, E, b.u, m, h, b, dt); return K;', "armTo(K, J, n, E, b.own && b.state === 'air' ? null : b.u, m, h, b, dt); return K;");
put('Math.abs(b.m.f.y - b.y) < 0.12', 'Math.abs(b.m.f.y - b.y) < (b.fast ? 0.03 : 0.12)');
// the stick while it is out there. wait9: the ball is in front of the other side of him, so he does not throw himself round into the sprint yet
put("say(b, m, st, dt); let J = Man.step(m, { x: s.x, z: s.z, low: st.low, fast: st.fast }, dt);", "say(b, m, st, dt); let J = Man.step(m, { x: s.x, z: s.z, low: s === st || s.low === undefined ? st.low : s.low, fast: s.fast === undefined ? st.fast : s.fast, wait9: FB && !m.gen && Math.hypot(m.vx, m.vz) > 1.5 && (g => ((b.x - m.x) * Math.cos(g) - (b.z - m.z) * Math.sin(g)) * (b.state === 'air' ? b.to : b.hand) < -0.08)(s.x || s.z ? Math.atan2(s.x, s.z) : Math.atan2(m.vx, m.vz)) }, dt);");
put('    const l = Math.hypot(st.x, st.z), g = Math.hypot(b.st.x, b.st.z), hard', `    if (FB) { const l = Math.hypot(st.x, st.z); b.sprint = !!b.held9 || !!st.fast && !st.low && l > 0.7; const out = b.fast && b.state === 'air' || pd && pd.fast && b.vy < -1.5 || b.state === 'hand' && b.plan && b.plan.fast && (b.t > 0.06 || (b.vx - m.vx) * Math.sin(m.yaw) + (b.vz - m.vz) * Math.cos(m.yaw) > 1), z = m.gen && !m.gen.last;
      if (out && z && !b.held9 && (!st.fast || st.low || Math.hypot(st.x - b.st.x, st.z - b.st.z) > 0.15)) { b.held9 = { x: b.st.x, z: b.st.z, t: 0 }; b.sprint = true; }
      if (b.held9) { b.held9.t += dt; b.held = null; if (out && b.held9.t < S9.wait) { b.waits = true; m.ballIn = b.m ? b.m.t : 0.3; return { x: b.held9.x, z: b.held9.z, low: false, fast: true }; } b.waited = b.held9.t; b.held9 = null; b.sprint = !!st.fast && !st.low && l > 0.7; b.st = { x: st.x, z: st.z }; b.hardT = 0; }
      // off from a stand: he waits until he has it, then throws it ahead and goes after it
      if (st.fast && !st.low && l > 0.7 && !m.gen && Math.hypot(m.vx, m.vz) < 1.2 && (b.go9 || 0) < S9.waitGo && (b.state === 'air' || b.vy < -0.6)) { b.go9 = (b.go9 || 0) + dt; b.waits = true; return { x: 0, z: 0, low: false, fast: false }; } if (l < 0.3 || m.gen) b.go9 = 0; }
    const l = Math.hypot(st.x, st.z), g = Math.hypot(b.st.x, b.st.z), hard`);
// the free arm of a sprinter goes farther back than a jogger's
put('fw = least(ahead(v), -S.behind, 0.09)', 'q9 = b.q9 = (b.q9 || 0) + ((FB && m.gen ? 1 : 0) - (b.q9 || 0)) * (1 - Math.pow(0.5, dt / 0.08)), fw = least(ahead(v), -S.behind - (S9.behind - S.behind) * q9, 0.09)');
put('far * (least(out(v), S.side, 0.06) - out(v))', 'far * (least(out(v), S.side + (S9.side - S.side) * q9, 0.06) - out(v))');
put('swap, take, S, fly, palmAt', 'swap, take, S, S9, fly, palmAt');
fs.writeFileSync(D + 'ball-sprint29.js', '// made by make-ball29.js: change it there\n' + s); console.log('ball-sprint29.js', (s.length / 1e3).toFixed(0) + ' kB');
