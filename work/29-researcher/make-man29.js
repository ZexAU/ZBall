// make-man29.js GAME : man-sprint29.js = Trial A6's man (tools/motion-oneshot/man-a/man.js) with topic 27's sprint (L: way 'a') and, where asked for, topic 29's. ManOf('a') is L; ManOf('a', { start, lean, arms, top, out }) has those parts of the new one
'use strict';
const fs = require('fs'), path = require('path'), D = __dirname + '/', G = path.resolve(process.argv[2]) + '/tools/motion-oneshot/man-a/', R = f => fs.readFileSync(D + f, 'utf8'); let s = fs.readFileSync(G + 'man.js', 'utf8'), src = fs.readFileSync(D + '../27-researcher/make-man.js', 'utf8');
const put = (a, b) => { if (s.split(a).length !== 2) throw Error(s.split(a).length - 1 + ' times: ' + a.slice(0, 70)); s = s.replace(a, () => b); };
// the stride with the new one inside it
let st = R('stride.js').replace(/if \(typeof module[^\n]*\n/, ''); { const a = '  return { pose, N, S, setFoot };'; if (st.split(a).length !== 2) throw Error('stride.js'); st = st.replace(a, () => R('stride29.js') + '  return { pose, poseN, Q: Object.assign({ QW }, Q), N, S, A: A29, setFoot };'); }
let sp = R('sprint-l.js').replace('/*STRIDE*/', () => st) + '\n' + R('sprint29.js'); const putS = (a, b) => { if (sp.split(a).length !== 2) throw Error(sp.split(a).length - 1 + ' times: ' + a.slice(0, 70)); sp = sp.replace(a, () => b); };
// topic 27's loop drives both: what is written ahead comes from the one or the other
const LATER = [];
putS('g.top = SP.top; anew(m, g); } else if (m.i > SP.keep) anew(m, g);', 'g.top = SP.top; (FL ? anew9 : anew)(m, g); } else if (m.i > SP.keep) (FL ? anew9 : anew)(m, g);');
putS("v <= (g.last === 'ease' ? SP.easeOut : SP.out)", "v <= (g.last === 'ease' ? SP.easeOut : FL && FL.out ? X9.out : SP.out) && !(FL && g.last === 'ease' && v < 1)");
// a foot that leaves the floor out of a written stride already starts from rest there: nothing to make up for
put('o.vy = clamp(-F[e + 1], -4, 4); };   // it stood still', 'o.vy = clamp(-F[e + 1], -4, 4); if (m.gen && FL) o.vx = o.vz = o.vy = 0; };   // it stood still');
// for the ball: where a bend will take him, as far as the stick asks and no farther
LATER.push(['if (m.gen && m.tr) { const w = m.tr * u,', 'if (m.gen && (m.tr || FL)) { const w = FL ? bend9(m, u) : m.tr * u,']);
putS("want = 3.4; why = 'stop'", "want = FL && FL.out ? 2 : 3.4; why = 'stop'");
// topic 27's own changes, as they are there
const lines = src.split('\n').filter(l => /^put\(/.test(l) || /^for \(const f of/.test(l)); const fn = new Function('put', 'fs', '__dirname', 'S_', 'G', lines.map(l => l.startsWith('for (const f of') ? '' : l).join('\n')); const fakeFs = { readFileSync: f => /sprint\.js$/.test(f) ? sp : '' }; fn(put, fakeFs, '', null, G);
for (const f of ['pool.js', 'pool-ball.js', 'arms.js']) s = s.replace(`require('./${f}')`, `require(process.env.GAME + '/tools/motion-oneshot/man-a/${f}')`);
for (const [a, b] of LATER) put(a, b);
put('const ManOf = WAY => {', 'const ManOf = (WAY, FL) => {'); put('const J = sprint(m, stick, dt); return bank(m, J, dt); }', 'sync(m); const J = (FL ? sprint9 : sprint)(m, stick, dt); if (!!m.gen !== !!m.GA) sync(m); return bank(m, J, dt); }');
put('return { SP, Str', 'return { FL, X9, sync: m => WAY && sync(m), rowNow: m => m.gen && FL ? { q: Q9(), r: row(Math.floor(m.i)) } : null, SP, Str');
fs.writeFileSync(D + 'man-sprint29.js', '// made by make-man29.js: change it there\n' + s); console.log('man-sprint29.js', (s.length / 1e3).toFixed(0) + ' kB');
