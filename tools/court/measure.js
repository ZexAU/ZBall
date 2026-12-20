// measure.js (M118): the real game's odds, read off recorded games: what happens to a pass, a shot, a dribble and a loose ball, given where everybody stands.
//
//   node tools/court/measure.js <folder> [<folder> ...] [--seeds 1-1600] [--jobs 2] [--out tools/court/numbers.json]
//   node tools/court/measure.js <folder> ... --into tools/court/numbers.json [--only jump,layup,body]   put only these tables (and body) into a file there is, the rest of it as it was (M135)
//       [--level jump,kind]   for few games: these tables keep the shape they have in the file (from many games), and each outcome is made commoner or rarer, by one number for the whole table, until it comes as often as in these games
//   node tools/court/measure.js <folder> ... --judge tools/court/numbers.json [--seeds 1601-2000]   judge a finished file on games it was not made from
//
// The folders hold a run of tools/stall-hunt.cmd: game-5v5-<seed>.tsv(.gz) (the track: where everybody and the ball was, five times a second) and
// game-5v5-<seed>.txt(.gz) (the text log), in the same folder or in others given beside it; a game needs both. Nothing of the game's code is used.
// Writes numbers.json: what is in it stands in its own "about". Prints the judge: tables made from 70% of the games, judged on the other 30% (split by game).
// --judge exits 1 when a line fails. Same games in, same bytes out (no clock, no Math.random).
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), WT = require('worker_threads'), HIGH = require('./height.js');

// ---- the tables: facts only as axes. edges: k + 1 for k cells, lowest first; a value beyond an end belongs to the end cell. pool: the axes in the order
// in which a cell with too few cases is joined to a neighbour (first the axis that can be given up first). ----
const ax = (name, unit, edges) => ({ name, unit, edges });
const FACTS = {
  passDist: 'from the passer to the point he aims at, at the release', laneOpp: 'the nearest opponent to that line (a straight line on the floor, its two ends included), at the release', catcherOpp: 'the nearest opponent to the receiver, at the release',
  midOpp: 'the nearest to that line of the opponents really in its way: past the passer (by 0.35 m along it or more) and 1 m or more short of the point aimed at; nobody there counts as 8',
  rimDist: 'from the man to the rim: at the release (jump, layup, dunk, rimTime and all of a miss), at the start of the shot or the gather (kind, and how long it takes and where it ends)', rimAngle: 'degrees off straight in front of the board, 90 and more as 90',
  rimSpeed: 'his speed towards the rim, when the shot or the gather starts', defDist: 'the nearest opponent to the shooter, any of the five', defFront: '1 when that opponent is within 60 degrees of the line from the shooter to the rim, else 0',
  oppDist: 'the nearest opponent to the man with the ball', speed: 'his own speed', closing: 'how fast he and that opponent come together, under 0 when apart', ballDist: 'one man to the ball (reboundMan: to where it comes down)', nearer: 'how many men are nearer to it than he is', timeLeft: 'until it comes down',
  ownDist: 'the nearest man of the side that had it (a miss: the shooting side) to it', otherDist: 'the nearest man of the other side to it' };
const passAxes = () => [ax('passDist', 'm', [0, 3, 5, 7, 9, 12, 16]), ax('laneOpp', 'm', [0, 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4]), ax('catcherOpp', 'm', [0, 0.75, 1.25, 2, 3, 5, 8])], DEFR = e => [ax('defDist', 'm', e), ax('defFront', '1 = in front', [0, 0.5, 1])];
const DIST = [0, 1.5, 3, 4.5, 6, 6.75, 7.5, 8.5, 10, 13, 20], G6 = [0, 0.5, 1, 1.5, 2, 3, 5, 8], MISS = 'a miss that was not blocked, from any kind of shot: ';
const num = (unit, edges) => ({ outcomes: edges.slice(1).map((b, i) => `${edges[i]}-${b} ${unit}`), outcomeEdges: edges });
// hz: chances a second, read from fifths of a second (the first outcome counts them, the others are what ended one)
const TIMES = [0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.3], ENDS = [-0.8, -0.4, -0.2, 0, 0.3, 0.6, 0.8, 1, 1.3, 1.7, 2.5], FALLS = [0, 0.05, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.2];
const DEF = {
  pass: { outcomes: ['caught', 'stolen', 'loose', 'out'], axes: passAxes(), pool: [2, 0, 1], of: 'a pass in play. stolen: an opponent has it before it touches the floor; loose: it touched the floor uncaught; out: out of bounds before anybody has it' },
  passMid: { outcomes: ['caught', 'stolen', 'loose', 'out'], axes: [passAxes()[0], ax('midOpp', 'm', [0, 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 8]), passAxes()[2]], pool: [2, 0, 1], of: 'the same passes as in pass, told apart better. laneOpp also counts a man beside the passer or at the receiver\'s elbow, who is close to the line and not in its way, so pass makes a throw straight through a man look safe' },
  throwin: { outcomes: ['caught', 'stolen', 'loose', 'out'], axes: passAxes(), pool: [2, 0, 1], of: 'a throw-in pass, the same way' },
  kind: { outcomes: ['jump', 'layup', 'dunk'], axes: [ax('rimDist', 'm', [0, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 20]), ax('rimSpeed', 'm/s', [-7, 0, 1, 2, 3, 4, 5, 7]), ax('defDist', 'm', [0, 1, 1.75, 3, 8])], pool: [1, 2, 0], of: 'which shot it was, of all shots taken from there (M138: and with a man so near: a layup where a dunk would be stopped)' },
  jump: { outcomes: ['in', 'blocked', 'missed'], axes: [ax('rimDist', 'm', DIST), ax('rimAngle', 'deg', [0, 30, 60, 90]), ...DEFR([0, 0.75, 1.25, 2, 3, 5, 8])], pool: [1, 3, 2, 0], of: 'a jump shot' },
  layup: { outcomes: ['in', 'blocked', 'missed'], axes: [ax('rimDist', 'm', [0, 0.6, 0.85, 1, 1.5, 4]), ...DEFR([0, 0.5, 0.75, 1, 1.5, 2.5, 5])], pool: [2, 0, 1], of: 'a layup, judged by where everybody is when the ball leaves his hand (M135; until then: when the gather starts)' },
  dunk: { outcomes: ['in', 'blocked', 'missed'], axes: [ax('rimDist', 'm', [0, 0.5, 1, 1.5, 4]), ...DEFR([0, 0.5, 0.75, 1, 1.5, 2.5, 5])], pool: [2, 0, 1], of: 'a dunk, the same way' },
  jumpTime: { ...num('s', TIMES), axes: [], pool: [], of: 'a jump shot: from its start until the ball leaves his hand (he goes on as he was going)' },
  layupTime: { ...num('s', TIMES), axes: [ax('rimDist', 'm', [0, 1.5, 2, 2.5, 3, 5])], pool: [0], of: 'a layup: from the start of the gather until the ball leaves his hand' },
  dunkTime: { ...num('s', TIMES), axes: [ax('rimDist', 'm', [0, 2, 2.5, 3, 3.5, 5])], pool: [0], of: 'a dunk, the same way' },
  layupEnd: { ...num('m', ENDS), axes: [ax('rimDist', 'm', [0, 1.5, 2, 2.5, 3, 5])], pool: [0], of: 'a layup: how far before the rim he is when the ball leaves his hand, along the line from where the gather started to the rim; under 0: past it' },
  dunkEnd: { ...num('m', ENDS), axes: [ax('rimDist', 'm', [0, 2, 2.5, 3, 3.5, 5])], pool: [0], of: 'a dunk, the same way' },
  ...Object.fromEntries(['jump', 'layup', 'dunk'].map(k => [k + 'Ends', { outcomes: ['shoots', 'passes', 'loses it'], axes: [ax('rimDist', 'm', [0, 1.5, 3, 5, 6.75, 8.5, 20]), ax('defDist', 'm', [0, 0.75, 1.25, 2, 3, 8])], pool: [0, 1], of: 'M150: what became of a ' + (k === 'jump' ? 'jump shot' : k) + ' once begun, by where everybody was at its start: it left his hand as a shot; he passed out of it (M130); it was poked away as he began' }])),
  missFall: { ...num('s', FALLS), axes: [], pool: [], of: MISS + 'from when it has come down to 2.6 m until it would be on the floor (from its height and speed there, so also of those that are caught first)' },
  outFall: { ...num('s', FALLS), axes: [], pool: [], of: 'a loose ball as it crosses a line: until it would be on the floor (the same way). The game whistles it there, not at the line' },
  rimTime: { ...num('s', [0, 0.1, 0.3, 0.5, 0.7, 0.9, 1.1, 1.3, 1.5, 1.8, 2.5]), axes: [ax('rimDist', 'm', DIST)], pool: [0], of: 'from the release to the basket, or to the first touch of rim or board; every kind of shot, blocked ones left out' },
  jumpRim: { ...num('s', [0, 0.1, 0.3, 0.5, 0.7, 0.9, 1.1, 1.3, 1.5, 1.8, 2.5]), axes: [ax('rimDist', 'm', DIST)], pool: [0], of: 'the same of a jump shot alone' },
  layupRim: { ...num('s', [0, 0.02, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.9, 1.5]), axes: [ax('rimDist', 'm', [0, 0.6, 0.85, 1, 1.5, 4])], pool: [0], of: 'the same of a layup' },
  dunkRim: { ...num('s', [0, 0.02, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.9, 1.5]), axes: [], pool: [], of: 'the same of a dunk' },
  missTime: { ...num('s', [0, 0.2, 0.4, 0.6, 0.8, 1, 1.3, 2]), axes: [ax('rimDist', 'm', DIST)], pool: [0], of: MISS + 'from the rim until it has come down to 2.6 m, a raised hand, or is caught above that' },
  missDist: { ...num('m', [0, 0.5, 1, 1.5, 2, 2.5, 3, 4, 6, 10]), axes: [ax('rimDist', 'm', DIST)], pool: [0], of: MISS + 'how far from the rim that is' },
  missAngle: { ...num('deg', [0, 30, 60, 90, 120, 150, 180]), axes: [ax('rimDist', 'm', DIST)], pool: [0], of: MISS + 'to which side, off the line from the rim back to the shooter: 0 back towards him, 180 the far side, left and right alike' },
  dribble: { outcomes: ['kept', 'stolen', 'loose'], per: 1, hz: 1, axes: [ax('oppDist', 'm', [0, 0.6, 0.8, 1, 1.25, 1.5, 2, 3, 5, 8]), ax('closing', 'm/s', [-12, 0.5, 2, 4, 12]), ax('speed', 'm/s', [0, 2, 4, 5.5, 7]), ax('defFront', '1 = in front', [0, 0.5, 1])], pool: [2, 3, 1, 0], of: 'a second of dribbling in play. loose: an opponent pokes it away. stolen is never: in ZBall a poked ball is always loose first, then anybody\'s (take). Other steps: 1 - (1 - p) ^ seconds' },
  pickup: { outcomes: ['dribbles on', 'has to pick it up'], per: 1, hz: 1, axes: [ax('oppDist', 'm', [0, 0.6, 0.8, 1, 1.25, 1.5, 2, 3, 5, 8]), ax('closing', 'm/s', [-12, 0.5, 2, 4, 12]), ax('speed', 'm/s', [0, 2, 4, 5.5, 7]), ax('defFront', '1 = in front', [0, 0.5, 1])], pool: [2, 3, 1, 0], of: 'a second of dribbling in play: the bounce gets away from him and he must take the ball in both hands; he may not dribble again' },
  take: { outcomes: ['no', 'yes'], per: 0.1, axes: [ax('ballDist', 'm', [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 5])], pool: [0], of: 'one man in one tenth of a second while the ball is there to be had: a loose ball, or a miss or a blocked shot once it has come down to 2.6 m' },
  waitBasket: { ...num('s', [0, 0.5, 1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 6]), axes: [], pool: [], of: 'from the basket until the throw-in pass leaves the thrower\'s hands' },
  waitOut: { ...num('s', [0, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 7]), axes: [], pool: [], of: 'from the ball going out (or another whistle) until the throw-in pass leaves the thrower\'s hands' },
  reboundSide: { outcomes: ['the shooting side', 'the other side', 'out'], axes: [ax('ownDist', 'm', [0, 0.75, 1.5, 2.5, 4, 8]), ax('otherDist', 'm', [0, 0.75, 1.5, 2.5, 4, 8])], pool: [0, 1], of: MISS + 'who has it first, by how near each side is to where it comes down, as it comes off the rim' },
  reboundMan: { outcomes: ['has it not', 'has it'], axes: [ax('ballDist', 'm', [0, 0.5, 1, 1.5, 2, 3, 4, 6, 8]), ax('timeLeft', 's', [0, 0.3, 0.5, 0.7, 1, 2]), ax('nearer', 'men', [0, 1, 2, 3, 9])], pool: [1, 0, 2], of: 'one man at such a miss, as it comes off the rim (ten cases a miss)' },
  blockSide: { outcomes: ['the shooting side', 'the other side', 'out'], axes: [ax('rimDist', 'm', [0, 1.5, 3, 20])], pool: [0], of: 'a blocked shot: who has it first' },
  looseSide: { outcomes: ['the side that had it', 'the other side', 'out'], axes: [ax('ownDist', 'm', G6), ax('otherDist', 'm', G6)], pool: [0, 1], of: 'a ball poked away, or a pass that touched the floor uncaught, as it comes loose: who has it first' },
  looseMan: { outcomes: ['has it not', 'has it'], axes: [ax('ballDist', 'm', G6), ax('nearer', 'men', [0, 1, 2, 3, 9])], pool: [0, 1], of: 'one man at such a ball (ten cases a ball)' },
  looseTime: { ...num('s', [0, 0.25, 0.5, 0.75, 1, 1.5, 2, 4]), axes: [ax('ballDist', 'm', [0, 0.5, 1, 1.5, 2, 3, 5])], pool: [0], of: 'such a ball: how long until somebody has it or it is out; ballDist: the nearest man of all ten' },
};
const MIN = 100, NAMES = Object.keys(DEF);
for (const k of NAMES) { const T = DEF[k]; T.dims = T.axes.map(a => a.edges.length - 1); T.cells = T.dims.reduce((a, b) => a * b, 1); T.k = T.outcomes.length; }
const outBin = (k, v) => bin(DEF[k].outcomeEdges, v);
const bin = (e, v) => { let i = 0; while (i < e.length - 2 && v >= e[i + 1]) i++; return i; };
const cellOf = (T, f) => { let c = 0; for (let i = 0; i < T.axes.length; i++) c = c * T.dims[i] + bin(T.axes[i].edges, f[i]); return c; };

// ---- one game: its track and its log, read into counts ----
const readZ = f => { const b = fs.readFileSync(f); return (/\.gz$/.test(f) ? zlib.gunzipSync(b) : b).toString('utf8'); };
const RIM = 12.42, BOARD = 12.8, HAND = 2.6;   // the rim's centre and the board's face from mid-court, and how high a raised hand is (standing reach 2.64 m)
function track(txt) {
  const H = {}, P = [], R = []; let G = null;
  for (const l of txt.split('\n')) { if (!l) continue; const c = l.split('\t');
    if (c[0] === 'H') H[c[1]] = c.slice(2); else if (c[0] === 'R') R.push(c); else { const o = {}; H[c[0]].forEach((h, i) => o[h] = c[i + 1]); if (c[0] === 'G') G = o; else if (c[0] === 'P') P.push(o); } }
  const ix = Object.fromEntries(H.R.map((h, i) => [h, i + 1])), seats = G.seats.split(','), n = R.length, col = k => { const i = ix[k], a = new Float64Array(n); for (let r = 0; r < n; r++) a[r] = +R[r][i]; return a; }, str = k => R.map(r => r[ix[k]]);
  return { G, P, n, seats, t: col('t'), game: col('game'), shot: col('shot'), b: [col('bx'), col('by'), col('bz')], bstate: str('bstate'), phase: str('phase'), inb: str('inbound'), has: str('has').map(s => seats.indexOf(s)), team: str('team'),
    M: seats.map(s => ({ x: col(s + '_x'), z: col(s + '_z'), vx: col(s + '_vx'), vz: col(s + '_vz'), feet: col(s + '_feet') })) };
}
const OLD = ['away1', 'away2', 'away3', 'away4', 'away5', 'home1', 'home2', 'home3', 'home4', 'home5'], SEATS = [...OLD.slice(5), ...OLD.slice(0, 5)];
// the track with its finer rows put in between, in the form track() gives (only what events(), the mirror and the fine measurements need)
function full(txt) {
  const H = {}, R = []; let G = null, last = null;
  for (const l of txt.split('\n')) { if (!l) continue; const c = l.split('\t'), k = c[0];
    if (k === 'H') { H[c[1]] = Object.fromEntries(c.slice(2).map((h, i) => [h, i + 1])); continue; }
    if (k === 'G') { G = Object.fromEntries(Object.entries(H.G).map(([h, i]) => [h, c[i]])); continue; }
    if (k === 'R') { const h = H.R, g = n => +c[h[n]]; R.push({ step: g('step'), t: g('t'), st: c[h.bstate], has: c[h.has], b: [g('bx'), g('by'), g('bz')], phase: c[h.phase], inb: c[h.inbound], m: SEATS.map(s => [g(s + '_x'), g(s + '_z'), g(s + '_vx'), g(s + '_vz'), g(s + '_feet')]) }); continue; }
    if (k === 'F' || k === 'f') { const a = c.map((v, i) => i < 4 ? v : k === 'f' ? +v + last[i] : +v); last = a; const h = H.F, g = n => a[h[n]] / 100;
      R.push({ step: +a[h.step], t: null, st: a[h.bstate], has: a[h.has], b: [g('bx'), g('by'), g('bz')], phase: null, inb: null, m: SEATS.map(s => [g(s + '_x'), g(s + '_z'), g(s + '_vx'), g(s + '_vz'), g(s + '_feet')]) }); } }
  R.sort((a, b) => a.step - b.step); let p = null; const hz = +G.hz, off = R.find(r => r.t !== null), t0 = off.t - off.step / hz;
  for (const r of R) { if (r.t === null) { r.t = t0 + r.step / hz; r.phase = p ? p.phase : 'live'; r.inb = p ? p.inb : '-'; } else p = r; }
  return { G, hz, R, n: R.length, t: R.map(r => r.t), has: R.map(r => SEATS.indexOf(r.has)), seats: SEATS, fine: +G.fine || 0 };
}
const SEAT = { you: 'home1', teammate: 'home2', 'your teammate': 'home2', 'the teammate': 'home2', defender: 'away1', 'the defender': 'away1', 'defender 2': 'away2' };
const seatName = s => { s = s.toLowerCase(); const m = /^(red|blue) (\d)$/.exec(s); return m ? (m[1] === 'red' ? 'away' : 'home') + m[2] : SEAT[s] || null; };
const NAME = '((?:red|blue) \\d|defender 2|the defender|defender|the teammate|your teammate|teammate|you)';
const reCaught = new RegExp('^free -> held \\(' + NAME + ' (caught|took) it', 'i');

// where a pass was aimed (M150): on the line the ball really left along, as far from the passer as the log says the two meet. Not "the way he was running": since M146 a receiver mostly
// turns to meet the ball, and read that way the point was off by more than a metre in a fifth of all passes. Read from 0.045 s on: in the
// step of the release the ball is still put into his hands. Where it was had at once there is no line, and the old way is kept.
function aimed(e, from, R, ball) {
  if (e.meet) { const a = ball(e.t + 0.045), b = ball(e.t + (e.meet.T > 0.2 ? 0.145 : 0.085)), l = Math.hypot(b.x - a.x, b.z - a.z);
    if (l > (e.meet.T > 0.2 ? 1 : 0.4) && l < 2) { const ux = (b.x - a.x) / l, uz = (b.z - a.z) / l, hx = a.x - from.x, hz = a.z - from.z, k = hx * ux + hz * uz, q = k * k - hx * hx - hz * hz + e.meet.d * e.meet.d; if (q > 0) { const u = Math.sqrt(q) - k; if (u > 0) return { x: a.x + ux * u, z: a.z + uz * u }; } } }
  const v = Math.hypot(R.vx, R.vz), mv = e.meet && v > 0.1 ? e.meet.move / v : 0; return { x: R.x + R.vx * mv, z: R.z + R.vz * mv };
}
// the log, read into events: who has it, when it left whom, and how (also read by tools/court/mirror.js, M137). h: the caller's own ways to count and to look a man up
function events(K, logTxt, { q, bad, row, ball, all, gap }) {
  const n = K.n;
  const EV = []; let m, aimFor = null, meet = null, finish = null;
  for (const l of logTxt.split('\n')) { m = /^ *([\d.]+)s (\w+) +(.*)$/.exec(l); if (!m) continue; const t = +m[1], tag = m[2], s = m[3]; let x;
    if (tag === 'HANDLE') {
      if ((x = /^\w+ -> (held|dribble|free) \((.*)\)$/.exec(s))) { const e = { t, k: x[1], from: s.slice(0, s.indexOf(' ')), why: x[2] };
        if (e.k === 'held') { const c = reCaught.exec(s), f = /([\d.]+) m from body/.exec(s); if (c && f) q('a pass caught or stolen: the ball from his middle (m)', +f[1]); e.who = c ? K.seats.indexOf(seatName(c[1])) : -1; }
        if (/^(chest|bounce) pass$/.test(e.why)) { e.aim = aimFor && t - aimFor.t < 1 ? aimFor : null; e.meet = meet && t - meet.t < 0.3 ? meet : null; aimFor = meet = null; }
        if (e.why === 'shot') { e.finish = finish && t - finish.t < 1 ? finish : null; }   // a dunk can let go up to half a second after its release line
        if (e.k !== 'held' || e.from === 'free') finish = null;
        EV.push(e); }
      else bad('HANDLE line not read');
    } else if (tag === 'PASS') {
      if ((x = /^\w+ pass from ([\d.]+) m high: ([\d.]+) m\/s/.exec(s))) { const f = EV[EV.length - 1]; if (f && f.t === t && / pass$/.test(f.why || '')) { f.y = +x[1]; f.v = +x[2]; } }   // from how high and how fast it left (M150)
      if ((x = /the (pass|throw-in)(?: \([\w ]+\))? is for (\w+)$/.exec(s))) aimFor = { t, to: K.seats.indexOf(x[2]), thr: x[1] === 'throw-in' };
      else if ((x = /they move ([\d.]+) m during the ([\d.]+) s flight, meeting point ([\d.]+) m away/.exec(s))) meet = { t, move: +x[1], T: +x[2], d: +x[3] };
      else if (/^(Chest|Bounce) pass first hit the floor/.test(s)) EV.push({ t, k: 'floor' });
    } else if (tag === 'FINISH') {
      if ((x = /^Gather for a (layup|dunk): (\d+) ms \(after (\d+) ms of running in\) at ([\d.]+) m\/s, ([\d.]+) m from the rim/.exec(s))) EV.push({ t, k: 'gather', kind: x[1], ms: +x[2], run: +x[3], v: +x[4], d: +x[5] });
      else if ((x = /^(Layup|Dunk) .*take-off ([\d.]+) m from the rim at ([\d.]+) m\/s/.exec(s))) EV.push({ t, k: 'takeoff', kind: x[1].toLowerCase(), d: +x[2], v: +x[3] });
      else if ((x = /^(Layup chance|Dunk release)/.exec(s))) finish = { t, kind: x[1].slice(0, x[1].indexOf(' ')).toLowerCase() };
    } else if (tag === 'SHOT') { if (/shot starts \d+ ms after the tilt/.test(s)) EV.push({ t, k: 'start' }); else if (/not counted$/.test(s)) EV.push({ t, k: 'result', r: 2, odd: 1 });
    } else if (tag === 'MAKE') EV.push({ t, k: 'result', r: 0 });
    else if (tag === 'MISS') EV.push({ t, k: 'result', r: /\(blocked\)/.test(s) ? 1 : 2 });
    else if (tag === 'RIM' || tag === 'BOARD') EV.push({ t, k: 'touch' });
    else if (tag === 'RULES') {
      if (/^Ball out of bounds|stepped out of bounds with the ball|violation/.test(s)) EV.push({ t, k: 'out' });
      else if (/^After the made basket/.test(s)) EV.push({ t, k: 'dead', how: 'basket' });
      else if (/^Throw-in for/.test(s)) EV.push({ t, k: 'dead', how: 'out of bounds' });
      else if ((x = /^Throw-in pass, ([\d.]+) s after/.exec(s))) EV.push({ t, k: 'tpass', s: +x[1] });
      else if ((x = /^Throw-in touched in by .*, ([\d.]+) s after/.exec(s))) EV.push({ t, k: 'touched', s: +x[1] }); }
  }
  // who holds it: the name in the log at a catch; else the track's next row that names one. (Not the log's "... secured the loose ball": after a rebound or
  // a steal it says "You" or "Defender" whoever of that side took it.)
  let holder = -1;
  EV.forEach((e, i) => { if (e.k === 'held' && e.from === 'free') { let h = -1; for (let r = row(e.t), stop = Math.min(n, r + 3); r < stop && h < 0; r++) if (K.t[r] >= e.t - 1e-6) h = K.has[r];
      const nx = EV.slice(i + 1, i + 9).find(f => f.k === 'free'); if (!nx || nx.t > e.t + 0.25) { if (e.who >= 0 && h >= 0 && h !== e.who) bad('holder: the log and the track differ'); else if (e.who >= 0 && h >= 0) bad('holder: the log and the track agree'); }
      if (e.who < 0) e.who = h; if (e.who < 0) { const b = ball(e.t), A = all(e.t); let d = 1e9; A.forEach((p, j) => { const g = gap(p, b); if (g < d) { d = g; e.who = j; } }); bad('holder: taken as the nearest man'); } holder = e.who; }
    else if (e.k === 'free') e.by = holder; else if (e.k === 'gather' || e.k === 'start') e.by = holder; });
  const next = (i, f) => { for (let j = i + 1; j < EV.length; j++) if (f(EV[j])) return EV[j]; return null; };
  const settled = i => next(i, e => (e.k === 'held' && e.from === 'free') || e.k === 'out' || e.k === 'dead' || (e.k === 'free' && e.from !== 'free'));   // the next man who has it, or out
  return { EV, next, settled };
}

function game(trackTxt, logTxt) {
  const K = track(trackTxt), n = K.n, side = K.seats.map(s => s.startsWith('home') ? 0 : 1), rimX = i => side[i] === 0 ? RIM : -RIM;
  const out = { seed: +K.G.seed, commit: K.G.commit, explore: +K.G.explore, min: 0, poss: K.P.length, pts: +K.G.home + +K.G.away, shots: 0, c: {}, q: {}, left: {}, starts: [], bad: {} };
  out.min = Math.round(K.game[0] + K.t[0] - K.game[n - 1]) / 60;
  const tally = {}; for (const k of NAMES) tally[k] = new Map();
  const add = (k, f, o, w = 1) => { const T = DEF[k], i = cellOf(T, f) * T.k + o; tally[k].set(i, (tally[k].get(i) || 0) + w); };
  const q = (k, v) => { if (isFinite(v)) (out.q[k] = out.q[k] || []).push(Math.round(v * 100) / 100); }, left = (k, w = 1) => { out.left[k] = (out.left[k] || 0) + w; }, bad = k => { out.bad[k] = (out.bad[k] || 0) + 1; };
  // where everybody was at time t: between the two rows around it
  const row = t => Math.max(0, Math.min(n - 1, Math.floor((t - K.t[0]) * 5 + 1e-6)));
  const at = (a, t) => { const i = row(t), j = Math.min(n - 1, i + 1), d = K.t[j] - K.t[i], u = d > 0 ? Math.max(0, Math.min(1, (t - K.t[i]) / d)) : 0; return a[i] + (a[j] - a[i]) * u; };
  const man = (i, t) => ({ x: at(K.M[i].x, t), z: at(K.M[i].z, t), vx: at(K.M[i].vx, t), vz: at(K.M[i].vz, t) });
  const all = t => K.seats.map((_, i) => man(i, t)), hyp = Math.hypot, gap = (a, b) => hyp(a.x - b.x, a.z - b.z), ball = t => ({ x: at(K.b[0], t), y: at(K.b[1], t), z: at(K.b[2], t) });
  const guard = (A, i) => { let d = 1e9, w = -1; for (let j = 0; j < 10; j++) if (side[j] !== side[i]) { const e = gap(A[i], A[j]); if (e < d) { d = e; w = j; } }   // the nearest opponent, and whether he is between the man and the rim
    const rx = rimX(i) - A[i].x, rz = -A[i].z, ox = A[w].x - A[i].x, oz = A[w].z - A[i].z; return { d, w, front: (rx * ox + rz * oz) / Math.max(1e-6, hyp(rx, rz) * hyp(ox, oz)) >= 0.5 ? 1 : 0 }; };
  const segd = (p, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, L = dx * dx + dz * dz, u = L > 0 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / L)) : 0; return hyp(p.x - a.x - u * dx, p.z - a.z - u * dz); };

  const { EV, next, settled } = events(K, logTxt, { q, bad, row, ball, all, gap });   // the log, read into events

  let thrower = false, dead = null;
  EV.forEach((e, i) => {
    if (e.k === 'dead') { dead = e; return; }
    if (e.k === 'tpass') { if (dead) { const w = dead.how === 'basket' ? 'waitBasket' : 'waitOut'; add(w, [], outBin(w, e.s)); q('time from ' + dead.how + ' to the throw-in pass (s)', e.s); } const a = EV.slice(Math.max(0, i - 3), i + 1).reverse().find(f => f.k === 'free'); if (a && a.by >= 0 && dead) { const p = man(a.by, e.t), s = rimX(a.by) > 0 ? -1 : 1; q('throw-in after ' + dead.how + ': how far up the court he stands (m, 0 his own end line, 28 the other)', 14 - p.x * s); q('throw-in after ' + dead.how + ': how far across (m, 0 the middle)', Math.abs(p.z)); } return; }
    if (e.k === 'touched') { if (dead) q('time from ' + dead.how + ' to the first touch inside (s)', e.s); return; }
    if (e.k === 'free' && /pass$/.test(e.why)) {
      if (e.by < 0 || !e.aim || e.aim.to < 0) { left('pass: no receiver named'); return; }
      const A = all(e.t), from = A[e.by], R = A[e.aim.to], to = aimed(e, from, R, ball), d = e.meet ? e.meet.d : gap(from, to);
      const L = gap(from, to) || 1e-6; let lane = 1e9, near = 1e9, mid = 8; for (let j = 0; j < 10; j++) if (side[j] !== side[e.by]) { const g = segd(A[j], from, to), u = ((A[j].x - from.x) * (to.x - from.x) + (A[j].z - from.z) * (to.z - from.z)) / L; lane = Math.min(lane, g); if (u >= 0.35 && u <= L - 1) mid = Math.min(mid, g); near = Math.min(near, gap(A[j], R)); }
      const s = settled(i); if (!s) { left('pass: the game ended'); return; }
      const fl = next(i, f => f.k === 'floor'), floor = fl && fl.t <= s.t && e.why === 'chest pass' ? fl : null, air = s.k === 'held' && (e.why === 'chest pass' ? !floor : /caught|took|steal/.test(s.why)), o = s.k !== 'held' ? 3 : !air ? 2 : side[s.who] === side[e.by] ? 0 : 1;
      if (e.meet) { const g = gap(from, to); q('check: the point aimed at, log against track (m)', Math.abs(g - e.meet.d)); if (e.meet.T > 0.05 && d > 2) q((e.why === 'chest pass' ? 'chest' : 'bounce') + ' pass: speed over the floor (m/s)', d / e.meet.T); }
      add(e.aim.thr ? 'throwin' : 'pass', [d, lane, near], o); if (!e.aim.thr) add('passMid', [d, mid, near], o); if (o === 0) q('pass caught: how far it was aimed (m)', d);
      if (o === 2 && !e.aim.thr) loose(i, floor ? floor.t : Math.min(s.t, e.t + (e.meet ? e.meet.T : 0.5)), e.by);
      return; }
    if (e.k === 'free' && e.why.startsWith('knocked loose')) { if (e.by >= 0) { loose(i, e.t, e.by); const r = row(e.t) + 1; if (r + 1 < n && K.bstate[r] === 'free' && K.bstate[r + 1] === 'free') q('ball poked away: its speed over the floor, the next fifth of a second (m/s)', hyp(K.b[0][r + 1] - K.b[0][r], K.b[2][r + 1] - K.b[2][r]) * 5);
        if (r + 5 < n && [0, 1, 2, 3, 4, 5].every(k => K.bstate[r + k] === 'free' && K.phase[r + k] === 'live' && K.inb[r + k] === '-')) { const u = k => hyp(K.b[0][r + k + 1] - K.b[0][r + k], K.b[2][r + k + 1] - K.b[2][r + k]) * 5; q('ball poked away and still loose 1.2 s on: speed lost a second (m/s each s)', (u(0) - u(4)) / 0.8); } } return; }
    if (e.k === 'gather') { if (e.by < 0) return; const A = all(e.t), g = guard(A, e.by), f = next(i, x => x.k === 'free' || x.k === 'gather' || x.k === 'dead' || x.k === 'out');
      if (beyond(A[e.by], e.by)) { left('shot from behind the board (M111)'); e.skip = 1; return; }
      const shot = f && f.k === 'free' && f.why === 'shot', r = shot ? next(EV.indexOf(f), x => x.k === 'result' || (x.k === 'free' && x.why === 'shot')) : null, o = r && r.k === 'result' ? r.r : 2;
      if (!shot) left(e.kind + ': no shot came of the gather'); else { f.came = e.kind; const B = all(f.t), h = guard(B, e.by); add(e.kind, [gap(B[e.by], { x: rimX(e.by), z: 0 }), h.d, h.front], o); } add('kind', [e.d, toRim(A, e.by), g.d], e.kind === 'layup' ? 1 : 2);
      q(e.kind + ': distance when the gather starts (m)', e.d); q(e.kind + ': speed when the gather starts (m/s)', e.v); q(e.kind + ': running in before it (s)', e.run / 1000); if (shot) q(e.kind + ': gather to release (s)', f.t - e.t);
      const tk = next(i, x => x.k === 'takeoff' || x.k === 'gather'); if (tk && tk.k === 'takeoff') { q(e.kind + ': take-off distance (m)', tk.d); q(e.kind + ': take-off speed (m/s)', tk.v); } return; }
    if (e.k === 'start' && e.by >= 0) { const A = all(e.t), f = next(i, x => x.k === 'free' || x.k === 'gather' || x.k === 'start' || x.k === 'dead' || x.k === 'out'); if (beyond(A[e.by], e.by) || !f || f.k === 'gather' || f.k === 'start') return; const k = f.why === 'shot' && f.finish ? f.finish.kind : 'jump'; add('kind', [gap(A[e.by], { x: rimX(e.by), z: 0 }), toRim(A, e.by), guard(A, e.by).d], ['jump', 'layup', 'dunk'].indexOf(k)); return; }   // M150: of all begun, let go or not
    if (e.k === 'free' && e.why === 'shot') {
      out.shots++; if (e.by < 0) { left('shot: no shooter'); return; }
      const A = all(e.t), p = A[e.by], rim = { x: rimX(e.by), z: 0 }, d = gap(p, rim), r = next(i, x => x.k === 'result' || (x.k === 'free' && x.why === 'shot'));
      if (!r || r.k !== 'result') { left('shot: no result in the log'); return; } if (r.odd) left('shot caught near the rim, not counted by the game: here a miss');
      const fin = e.finish ? e.finish.kind : e.came; if (beyond(p, e.by)) { if (!fin) left('shot from behind the board (M111)'); return; }
      if (!fin) { const g = guard(A, e.by), ang = Math.abs(Math.atan2(p.z, Math.abs(p.x - rim.x))) * 180 / Math.PI; add('jump', [d, (p.x - rim.x) * Math.sign(rim.x) > 0 ? 90 : ang, g.d, g.front], r.r);
        let st = null; for (let j = i - 1; j >= 0 && e.t - EV[j].t < 2; j--) if (EV[j].k === 'start') { st = EV[j]; break; } if (st) { const B = all(st.t); q('jump shot: start to release (s)', e.t - st.t); } else { add('kind', [d, toRim(A, e.by), g.d], 0); } }
      const off = next(i, x => (x.k === 'touch' && x.t >= e.t) || x === r), tr = r.r === 0 ? r.t : off && off.k === 'touch' ? off.t : null; if (r.r !== 1 && tr !== null) { add('rimTime', [d], outBin('rimTime', tr - e.t)); const k = (fin || 'jump') + 'Rim'; add(k, [d], outBin(k, tr - e.t)); }
      if (r.r === 0) { q('a shot that goes in: release to basket (s), from ' + (fin ? 'a layup or dunk' : d < 4.5 ? 'under 4.5 m' : d < 7.5 ? '4.5 to 7.5 m' : '7.5 m or more'), r.t - e.t); return; }
      const s = settled(i); if (!s || s.k === 'free') { left('miss: nobody had it before the next thing'); return; }
      const o = s.k !== 'held' ? 2 : side[s.who] === side[e.by] ? 0 : 1;
      if (r.r === 1) { add('blockSide', [d], o); taking(i, s, e.t + 0.2); q('blocked shot: release until somebody has it (s)', s.t - e.t); return; }
      let t0 = tr !== null && tr <= s.t ? tr : null; if (t0 === null) { t0 = e.t; for (let t = e.t; t < s.t; t += 0.05) if (gap(ball(t), rim) < 0.6) { t0 = t; break; } }   // off the rim or board; an airball: when it passes the rim
      let t1 = s.t; for (let t = Math.max(t0, e.t + 0.1); t < s.t; t += 0.05) if (ball(t).y < HAND && ball(t + 0.05).y <= ball(t).y) { t1 = t; break; }
      const b = ball(t1), w = gap(b, rim); if (w > 1e-6) { let a = Math.abs(Math.atan2(b.z - rim.z, b.x - rim.x) - Math.atan2(p.z - rim.z, p.x - rim.x)) * 180 / Math.PI; if (a > 180) a = 360 - a; add('missAngle', [d], outBin('missAngle', a)); }
      add('missDist', [d], outBin('missDist', w)); add('missTime', [d], outBin('missTime', t1 - t0)); taking(i, s, t1); q('miss: from the rim until it comes down to a hand (s)', t1 - t0); q('miss: from coming down until somebody has it (s)', s.t - t1);
      const B = all(t0), D = B.map(x => gap(x, b)), own = Math.min(...D.filter((_, j) => side[j] === side[e.by])), opp = Math.min(...D.filter((_, j) => side[j] !== side[e.by]));
      add('reboundSide', [own, opp], o); D.forEach((x, j) => add('reboundMan', [x, t1 - t0, D.filter(y => y < x).length], s.k === 'held' && s.who === j ? 1 : 0)); }
  });
  function beyond(p, i) { return p.x * Math.sign(rimX(i)) > BOARD; }
  function toRim(A, i) { const dx = rimX(i) - A[i].x, dz = -A[i].z, L = hyp(dx, dz) || 1; return (A[i].vx * dx + A[i].vz * dz) / L; }
  // a ball there to be had from time t until it is settled, in tenths of a second: each man's chance to take it, by his distance in that tenth
  function taking(i, s, t) { const N = Math.max(1, Math.ceil((s.t - t) / 0.1 - 1e-6)); for (let k = 1; k <= N; k++) { const u = k === N ? s.t : t + k * 0.1, b = ball(u), A = all(u); for (let j = 0; j < 10; j++) add('take', [gap(A[j], b)], k === N && s.k === 'held' && s.who === j ? 1 : 0); } if (s.k === 'held') q('a loose ball or a rebound taken: the ball from his middle (m)', gap(man(s.who, s.t), ball(s.t))); }
  function loose(i, t, by) { const s = settled(i); if (!s || s.k === 'free') { left('loose ball: nobody had it before the next thing'); return; } const b = ball(t), D = all(t).map(x => gap(x, b)), own = Math.min(...D.filter((_, j) => side[j] === side[by])), opp = Math.min(...D.filter((_, j) => side[j] !== side[by])), dt = Math.max(0, s.t - t);
    add('looseSide', [own, opp], s.k !== 'held' ? 2 : side[s.who] === side[by] ? 0 : 1); D.forEach((x, j) => add('looseMan', [x, D.filter(y => y < x).length], s.k === 'held' && s.who === j ? 1 : 0));
    add('looseTime', [Math.min(own, opp)], outBin('looseTime', dt)); taking(i, s, t); if (s.k === 'held') q('loose ball: how far from where it came loose somebody has it (m)', gap(ball(s.t), b)); }

  // the dribble: every row of it is a fifth of a second of exposure; the ball lost or picked up is an event at the last row before it
  const drib = r => K.phase[r] === 'live' && K.bstate[r] === 'dribble' && K.inb[r] === '-' && K.has[r] >= 0;
  const dribAt = t => { const r = row(t), tt = drib(r) ? K.t[r] : t, i = drib(r) ? K.has[r] : -1; return { tt, i }; };
  const feat = (t, i) => { const A = all(t), g = guard(A, i); const o = A[g.w]; return [g.d, ((A[i].vx - o.vx) * (o.x - A[i].x) + (A[i].vz - o.vz) * (o.z - A[i].z)) / Math.max(g.d, 1e-6), hyp(A[i].vx, A[i].vz), g.front]; };   // closing, and in front or not (M135): running into a man costs the ball far more often than a man at his back
  for (let r = 0; r < n; r++) if (drib(r)) { const f = feat(K.t[r], K.has[r]); add('dribble', f, 0); add('pickup', f, 0); }
  EV.forEach(e => { const o = e.k === 'free' && e.why.startsWith('knocked loose') ? 'dribble' : e.k === 'held' && e.from === 'dribble' && e.why.startsWith('forced pick-up') ? 'pickup' : null; if (!o) return; const a = dribAt(e.t); let i = a.i; if (i < 0) { for (let j = EV.indexOf(e); j >= 0; j--) if (EV[j].k === 'held' && EV[j].from === 'free') { i = EV[j].who; break; } } if (i < 0) { left('dribble lost: no handler'); return; } add(o, feat(a.tt, i), o === 'dribble' ? 2 : 1); });

  // bodies: from the rows alone, both feet on the floor, in play
  for (let j = 0; j < 10; j++) { const M = K.M[j], sp = r => hyp(M.vx[r], M.vz[r]), ok = r => r < n && K.phase[r] === 'live' && M.feet[r] < 0.02;
    for (let r = 0; r + 3 < n; r++) { if (!ok(r) || !ok(r + 1)) continue; const w = K.has[r] === j && K.bstate[r] === 'dribble' ? 'with the ball' : K.has[r] === j ? null : 'without it'; if (!w || (K.has[r + 1] === j) !== (K.has[r] === j)) continue;
      const a = sp(r), b = sp(r + 1), turn = Math.acos(Math.max(-1, Math.min(1, (M.vx[r] * M.vx[r + 1] + M.vz[r] * M.vz[r + 1]) / Math.max(1e-6, a * b)))) * 180 / Math.PI;
      hist('speed', w, 0, a); if (a < 0.3 || b < 0.3 || turn < 20) { if (b > a + 0.05) hist('gain', w, Math.min(6, Math.floor(a)), (b - a) / 0.2); else if (b < a - 0.05) hist('brake', w, Math.min(6, Math.floor(a)), (a - b) / 0.2); }
      if (a >= 2 && ok(r + 2) && ok(r + 3)) { const c = sp(r + 3), th = c < 0.5 ? null : Math.acos(Math.max(-1, Math.min(1, (M.vx[r] * M.vx[r + 3] + M.vz[r] * M.vz[r + 3]) / (a * c)))) * 180 / Math.PI; if (th !== null) hist('turn', w, Math.min(4, Math.floor(a) - 2) * 6 + bin([0, 20, 45, 70, 110, 150, 180], th), Math.min(a, b, sp(r + 2), c) / a); }
      if (a >= 4 && b > 1 && turn < 60) hist('bend', w, 0, Math.abs(M.vx[r] * M.vz[r + 1] - M.vz[r] * M.vx[r + 1]) / a / 0.2);
      if (a < 0.3 && b > 0.5) for (let k = 1; k <= 6 && ok(r + k); k++) hist('start', w, k, sp(r + k));
      if (a >= 5.5 && b < a - 0.5 && turn < 20) for (let k = 1; k <= 7 && ok(r + k); k++) { if (sp(r + k) > sp(r + k - 1) + 0.05) break; hist('stop', w, k, a - sp(r + k)); } } }
  for (let r = 0; r < n; r += 5) if (K.phase[r] === 'live') { let d = 1e9; for (let i = 0; i < 10; i++) for (let j = i + 1; j < 10; j++) d = Math.min(d, hyp(K.M[i].x[r] - K.M[j].x[r], K.M[i].z[r] - K.M[j].z[r])); q('the two nearest men on the floor, middle to middle (m)', d); }
  function hist(k, w, c, v) { const H = out.h = out.h || {}, K2 = k + '|' + w + '|' + c, b = Math.min(1999, Math.round(v * 20)); (H[K2] = H[K2] || {})[b] = (H[K2][b] || 0) + 1; }

  // where a possession really starts: the first row after it begins at which his side has the ball in play
  const HOW = { 'the made basket': 'after a basket', 'out of bounds': 'after out of bounds', 'a defensive rebound': 'a rebound', 'a steal': 'a steal', 'the opening possession': 'the opening' }, how = s => HOW[s] || 'after another whistle';
  for (const p of K.P) { const tm = p.team === 'home' ? 0 : 1; for (let r = row(+p.t0); r < n && K.t[r] <= +p.t1; r++) { if (K.t[r] < +p.t0 || K.phase[r] !== 'live' || K.inb[r] !== '-' || K.has[r] < 0 || side[K.has[r]] !== tm) continue;
      if (K.game[r] > 24) out.starts.push({ team: p.team, has: K.seats[K.has[r]], shot: K.shot[r], ball: [K.b[0][r], K.b[2][r]], men: ['home', 'away'].flatMap(s => [1, 2, 3, 4, 5].map(i => K.M[K.seats.indexOf(s + i)])).map(M => [M.x[r], M.z[r], M.vx[r], M.vz[r]]), how: how(p.start), dribbling: K.bstate[r] === 'dribble', seed: out.seed, t: K.t[r] }); q('possession starts (' + (how(p.start)) + '): time from the end of the last one (s)', K.t[r] - +p.t0); break; } }
  if (FINE_OF(trackTxt)) fine(trackTxt, logTxt, { add, q, hist, way: (k, a) => ((out.way = out.way || {})[k] = out.way[k] || []).push(a), high: x => { out.high = x; out.kit = JSON.parse(K.G.kits)[0].kit; } }); else left('no finer rows: how long a shot takes, braking, a ball on its way to the floor');
  for (const k of NAMES) out.c[k] = [...tally[k]].sort((a, b) => a[0] - b[0]); return out;
}

// what only the finer rows show (M135): a shot from its start to the release, what legs can do in a tenth of a second, a ball on its way to the floor
const FINE_OF = txt => { const i = txt.indexOf('\nG\t'), h = txt.slice(0, i).split('\n').find(l => l.startsWith('H\tG\t')); return h ? +txt.slice(i + 1, txt.indexOf('\n', i + 1)).split('\t')[h.split('\t').indexOf('fine') - 1] || 0 : 0; };
const SPEEDS = [0, 1, 2, 3, 4, 5, 6, 9], AIR = 0.02, NEAR = 1, G0 = 9.81, BALL_R = 0.12;
function fine(trackTxt, logTxt, { add, hist, way, high }) {
  const K = full(trackTxt), { R, n } = K, hyp = Math.hypot, gap = (a, b) => hyp(a.x - b.x, a.z - b.z), rimX = i => i < 5 ? RIM : -RIM;
  const row = t => { let a = 0, b = n - 1; while (a < b) { const m = (a + b + 1) >> 1; if (R[m].t <= t + 1e-6) a = m; else b = m - 1; } return a; };
  const mix = (t, f) => { const i = row(t), j = Math.min(n - 1, i + 1), d = R[j].t - R[i].t, u = d > 0 ? Math.max(0, Math.min(1, (t - R[i].t) / d)) : 0, a = f(R[i]), b = f(R[j]); return a.map((x, k) => x + (b[k] - x) * u); };
  const all = t => SEATS.map((_, i) => { const [x, z, vx, vz, feet] = mix(t, r => r.m[i]); return { x, z, vx, vz, feet }; }), ball = t => { const [x, y, z] = mix(t, r => r.b); return { x, y, z }; };
  const { EV, next, settled } = events(K, logTxt, { q() {}, bad() {}, row, ball, all, gap }), fall = (y, vy) => { const h = Math.max(0, y - BALL_R); return (vy + Math.sqrt(vy * vy + 2 * G0 * h)) / G0; };
  high(HIGH.collect({ K, EV, next, settled, all, ball, gap, logTxt, RIM }));   // M138
  EV.forEach((e, i) => {
    if (e.k === 'gather' || e.k === 'start') { const f = next(i, x => x.k === 'free' || x.k === 'gather' || x.k === 'start' || x.k === 'dead' || x.k === 'out'); if (e.by < 0 || !f || f.k !== 'free') return;
      const way_ = f.why === 'shot' ? 0 : / pass$/.test(f.why) ? 1 : f.why.startsWith('knocked loose') ? 2 : -1; if (way_ < 0) return;
      { const A = all(e.t), p = A[e.by], r = { x: rimX(e.by), z: 0 }; if (p.x * Math.sign(r.x) <= BOARD) add((e.k === 'start' ? (f.finish && !way_ ? f.finish.kind : 'jump') : e.kind) + 'Ends', [gap(p, r), Math.min(...A.filter((_, j) => (j < 5) !== (e.by < 5)).map(a => gap(a, p)))], way_); } if (way_) return;
      const rim = { x: rimX(e.by), z: 0 }, a = all(e.t)[e.by], b = all(f.t)[e.by], kind = e.k === 'start' ? 'jump' : e.kind, d = gap(a, rim), T = f.t - e.t; if (a.x * Math.sign(rim.x) > BOARD) return; add(kind + 'Time', [d], outBin(kind + 'Time', T)); if (kind === 'jump') return;
      const ux = (rim.x - a.x) / d, uz = -a.z / d, dx = b.x - a.x, dz = b.z - a.z, L = dx * dx + dz * dz; add(kind + 'End', [d], outBin(kind + 'End', d - dx * ux - dz * uz)); if (L > 1) way(kind, Array.from({ length: 11 }, (_, u) => { const p = all(e.t + T * u / 10)[e.by]; return Math.round(((p.x - a.x) * dx + (p.z - a.z) * dz) / L * 1000) / 1000; })); return; }
    if (e.k === 'free' && e.why === 'shot' && e.by >= 0) {   // a miss: down to a raised hand at t1, as game() has it
      const r = next(i, x => x.k === 'result' || (x.k === 'free' && x.why === 'shot')), s = settled(i); if (!r || r.k !== 'result' || r.r !== 2 || !s || s.k === 'free') return; const off = next(i, x => x.k === 'touch' && x.t >= e.t); if (!off || off.t > s.t) return;
      for (let t = Math.max(off.t, e.t + 0.1); t < s.t; t += 0.0334) { const a = ball(t), b = ball(t + 0.05); if (a.y < HAND && b.y <= a.y) { add('missFall', [], outBin('missFall', fall(a.y, (b.y - a.y) / 0.05))); break; } } } });
  const out = b => Math.abs(b[0]) > 14 || Math.abs(b[2]) > 7.5, live = r => r.phase === 'live' && r.inb === '-';
  for (let r = 1; r + 1 < n; r++) { const A = R[r]; if (!live(A)) continue;
    if (A.st === 'free' && R[r - 1].st === 'free' && out(A.b) && !out(R[r - 1].b) && R[r + 1].t - R[r - 1].t < 0.1) add('outFall', [], outBin('outFall', A.b[1] < BALL_R + 0.03 ? 0 : fall(A.b[1], (R[r + 1].b[1] - R[r - 1].b[1]) / (R[r + 1].t - R[r - 1].t))));
    let u = r + 1; while (u < n && R[u].t < A.t + 0.0999) u++; if (u >= n || R[u].t - A.t > 0.112 || u - r < 3) continue; const B = R[u];   // a tenth of a second, the court's step, inside the finer rows
    for (let j = 0; j < 10; j++) { const a = A.m[j], b = B.m[j]; if (a[4] > AIR || b[4] > AIR) continue; const v = hyp(a[2], a[3]), dt = B.t - A.t; if (v < 0.3) continue; const mine = K.has[r] === j, w = mine !== (K.has[u] === j) ? null : !mine ? 'free' : A.st === 'dribble' && B.st === 'dribble' ? 'ball' : A.st === 'held' && B.st === 'held' ? 'held' : null; if (!w) continue;
      if (w !== 'held') { let near = 9; for (let k = 0; k < 10; k++) if (k !== j) near = Math.min(near, hyp(A.m[k][0] - a[0], A.m[k][1] - a[1]), hyp(B.m[k][0] - b[0], B.m[k][1] - b[1])); if (near < NEAR) continue; }   // nobody else has a hand in it
      const loss = (v - (a[2] * b[2] + a[3] * b[3]) / v) / dt, side = Math.abs(a[2] * b[3] - a[3] * b[2]) / v / dt, c = bin(SPEEDS, v); if (loss > 0) { let k = r; while (k + 1 < n && R[k + 1].t <= A.t + 0.4 && hyp(R[k].m[j][2], R[k].m[j][3]) > v / 2) k++; if (hyp(R[k].m[j][2], R[k].m[j][3]) <= v / 2) hist('can brake', w, c, loss); }   // he is stopping, not only easing off
      if (loss < 1) hist('can bend', w, c, side); } }
}

// ---- adding games up, and the odds from counts ----
const sumC = (G, k) => { const a = new Float64Array(DEF[k].cells * DEF[k].k); for (const g of G) for (const [i, w] of g.c[k]) a[i] += w; return a; };
const cases = (k, N, c) => { const T = DEF[k]; if (T.hz) return N[c * T.k]; let s = 0; for (let o = 0; o < T.k; o++) s += N[c * T.k + o]; return s; };
// groups of cells: a group under MIN cases is joined to the neighbouring group with the fewest cases along the first axis of `pool` that has one
function poolCells(k, N) {
  const T = DEF[k], id = Int32Array.from({ length: T.cells }, (_, i) => i), size = Float64Array.from({ length: T.cells }, (_, c) => cases(k, N, c)), stride = T.dims.map((_, i) => T.dims.slice(i + 1).reduce((a, b) => a * b, 1));
  for (;;) { let g = -1; for (let c = 0; c < T.cells; c++) if (id[c] === c && size[c] < MIN && (g < 0 || size[c] < size[g])) g = c; if (g < 0) break;
    let to = -1; for (const a of T.pool) { for (let c = 0; c < T.cells; c++) if (id[c] === g) { const x = Math.floor(c / stride[a]) % T.dims[a]; for (const s of [-1, 1]) if (x + s >= 0 && x + s < T.dims[a]) { const h = id[c + s * stride[a]]; if (h !== g && (to < 0 || size[h] < size[to] || (size[h] === size[to] && h < to))) to = h; } } if (to >= 0) break; }
    if (to < 0) break; const lo = Math.min(g, to), hi = Math.max(g, to); size[lo] += size[hi]; for (let c = 0; c < T.cells; c++) if (id[c] === hi) id[c] = lo; }
  return { id, size };
}
function fit(k, N) {
  const T = DEF[k], { id, size } = poolCells(k, N), S = new Float64Array(N.length), p = new Float64Array(N.length), n = [], pooled = [];
  for (let c = 0; c < T.cells; c++) for (let o = 0; o < T.k; o++) S[id[c] * T.k + o] += N[c * T.k + o];
  const count = new Int32Array(T.cells); for (let c = 0; c < T.cells; c++) count[id[c]]++;
  for (let c = 0; c < T.cells; c++) { const g = id[c]; n.push(cases(k, N, c)); pooled.push(count[g] > 1 ? size[g] : 0);
    if (T.hz) { const sec = S[g * T.k] / 5; let a = 0; for (let o = 1; o < T.k; o++) a += S[g * T.k + o] / sec; const gone = sec ? 1 - Math.exp(-a) : 0; p[c * T.k] = 1 - gone; for (let o = 1; o < T.k; o++) p[c * T.k + o] = a > 0 ? gone * S[g * T.k + o] / sec / a : 0; }
    else { let s = 0; for (let o = 0; o < T.k; o++) s += S[g * T.k + o]; for (let o = 0; o < T.k; o++) p[c * T.k + o] = s ? S[g * T.k + o] / s : 1 / T.k; } }
  return { p, n, pooled, id };
}
const rnd = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// ---- the judge: ten equal groups by predicted odds of outcome o, predicted against real, on games the odds were not made from ----
function judge(ks, o, P, G) {   // ks: one table, or several judged together (every kind of shot)
  const hz = DEF[ks[0]].hz, N = sumAll(ks, G), C = []; let tot = 0; for (const k of ks) for (let c = 0; c < DEF[k].cells; c++) { const w = cases(k, N[k], c); if (w) { C.push([k, c, w, P[k][c * DEF[k].k + o]]); tot += w; } } C.sort((a, b) => a[3] - b[3] || ks.indexOf(a[0]) - ks.indexOf(b[0]) || a[1] - b[1]);
  const share = []; let g = 0, room = tot / 10;   // each cell's cases shared out over the groups in order; a cell on a border is split evenly
  for (const [k, c, w0, p] of C) { let w = w0; while (w > 1e-9) { const u = g === 9 ? w : Math.min(w, room); share.push([g, k, c, u / w0, p]); w -= u; room -= u; if (room <= 1e-9 && g < 9) { g++; room = tot / 10; } } }
  const of = M => { const n = new Float64Array(10), a = new Float64Array(10), e = new Float64Array(10); for (const [q, k, c, u, p] of share) { const w = cases(k, M[k], c) * u; n[q] += w; a[q] += M[k][c * DEF[k].k + o] * u; e[q] += hz ? -Math.log(1 - Math.min(0.999, p)) * w : p * w; }
    return Array.from(n, (w, q) => hz ? { n: w, pred: 1 - Math.exp(-e[q] / w), real: 1 - Math.exp(-a[q] / (w / 5)) } : { n: w, pred: e[q] / w, real: a[q] / w }); };
  const R = of(N), r = rnd(118), boots = Array.from({ length: 10 }, () => []);
  for (let b = 0; b < 200; b++) { const pick = Array.from({ length: G.length }, () => G[Math.floor(r() * G.length)]); of(sumAll(ks, pick)).forEach((x, q) => boots[q].push(x.real - x.pred)); }
  R.forEach((x, q) => { const B = boots[q].filter(isFinite).sort((a, b) => a - b); x.lo = B[Math.floor(B.length * 0.025)]; x.hi = B[Math.ceil(B.length * 0.975) - 1]; x.half = (x.hi - x.lo) / 2; x.off = x.real - x.pred; });
  const in3 = R.filter(x => Math.abs(x.off) <= 0.03).length, worst = Math.max(...R.map(x => Math.abs(x.off)));
  return { R, in3, worst, thin: R.filter(x => x.half > 0.03).length, ok: in3 >= 8 && worst <= 0.06 };
}
const sumAll = (ks, G) => Object.fromEntries(ks.map(k => [k, sumC(G, k)]));
const pc = x => (x * 100).toFixed(1);
function printJudge(ks, o, P, G) { const J = judge(ks, o, P, G), T = DEF[ks[0]];
  console.log(`  ${ks.join(' + ')}: "${T.outcomes[o]}"${T.hz ? ' a second' : ''}: ${J.in3} of 10 groups within 3 points, the worst off by ${pc(J.worst)}: ${J.ok ? 'PASS' : 'FAIL'}${J.thin ? ` (${J.thin} group(s) with a 95% spread wider than 3 points either way: thin data there)` : ''}`);
  console.log('    cases ' + J.R.map(x => Math.round(x.n)).join(' ') + '\n    predicted ' + J.R.map(x => pc(x.pred)).join(' ') + '\n    real      ' + J.R.map(x => pc(x.real)).join(' ') + '\n    95% +/-   ' + J.R.map(x => pc(x.half)).join(' ')); return J; }
// how much better than always saying the average: 1 - (squared error of the odds) / (squared error of the average), on the judged games
function skill(k, o, p, N, avg) { const T = DEF[k]; let a = 0, b = 0; for (let c = 0; c < T.cells; c++) { const w = cases(k, N, c), y = N[c * T.k + o], f = x => y * (1 - x) ** 2 + (w - y) * x * x, per = x => T.hz ? 1 - (1 - x) ** 0.2 : x; a += f(per(p[c * T.k + o])); b += f(per(avg)); } return 1 - a / b; }
function shuffled(k, N, seed) { const T = DEF[k], L = [], r = rnd(seed), S = new Float64Array(N.length);
  if (T.hz) { let tot = 0; const cum = []; for (let c = 0; c < T.cells; c++) { S[c * T.k] = N[c * T.k]; tot += N[c * T.k]; cum.push(tot); } for (let c = 0; c < T.cells; c++) for (let o = 1; o < T.k; o++) for (let w = N[c * T.k + o]; w > 0; w--) { const u = r() * tot; let d = 0; while (cum[d] <= u) d++; S[d * T.k + o]++; } return S; }   // the balls lost dropped on fifths of a second at random
  for (let c = 0; c < T.cells; c++) for (let o = 0; o < T.k; o++) for (let w = N[c * T.k + o]; w > 0; w--) L.push(o);
  for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } let i = 0; for (let c = 0; c < T.cells; c++) for (let w = cases(k, N, c); w > 0; w--) S[c * T.k + L[i++]]++; return S; }
function way(G) { const o = {}; for (const k of ['layup', 'dunk']) { const A = G.flatMap(g => (g.way && g.way[k]) || []); if (A.length) o[k] = Array.from({ length: 11 }, (_, u) => quant(A.map(a => a[u]).sort((x, y) => x - y), 0.5)); o[k + ', cases'] = A.length; } return { ...o, from: 'a layup, a dunk: what share of his way from the start of the gather to where the ball leaves his hand he has done, at 0, 0.1 ... 1 of that time: the middle one' }; }
const LINES = [[['jump', 'layup', 'dunk'], 0], [['pass'], 0], [['dribble'], 2]], MORE = [[['jump'], 0], [['layup'], 0], [['dunk'], 0], [['jump', 'layup', 'dunk'], 1], [['pass'], 1], [['passMid'], 0], [['passMid'], 1], [['throwin'], 0], [['pickup'], 1], [['reboundSide'], 0], [['looseSide'], 1], [['take'], 1]];

// ---- percentiles ----
const quant = (A, u) => A[Math.max(0, Math.min(A.length - 1, Math.round(u * (A.length - 1))))];
function spread(G, k) { const A = []; for (const g of G) if (g.q[k]) for (const v of g.q[k]) A.push(v); A.sort((a, b) => a - b); return { n: A.length, p5: quant(A, 0.05), p25: quant(A, 0.25), p50: quant(A, 0.5), p75: quant(A, 0.75), p95: quant(A, 0.95), max: A[A.length - 1] }; }
function histQ(G, key, us) { const H = new Float64Array(2000); let n = 0; for (const g of G) if (g.h && g.h[key]) for (const b in g.h[key]) { H[b] += g.h[key][b]; n += g.h[key][b]; } const one = u => { let s = 0; for (let b = 0; b < 2000; b++) { s += H[b]; if (s >= u * n) return b / 20; } return null; }; return { n, v: us.map(u => n ? one(u) : null) }; }
function bodies(G) {   // the measurements behind `body`: from the rows alone, five a second, men with both feet on the floor, in play; a shove by another body is in them too
  const B = {}; for (const w of ['without it', 'with the ball']) { const H = (k, c, us) => histQ(G, `${k}|${w}|${c}`, us), sp = H('speed', 0, [0.5, 0.95, 0.99, 0.999]), bend = H('bend', 0, [0.5, 0.9, 0.95]), by = k => Array.from({ length: 7 }, (_, c) => { const x = H(k, c, [0.5, 0.9, 0.95]); return { from: c === 6 ? '6 or more' : c + ' to ' + (c + 1), n: x.n, median: x.v[0], p90: x.v[1], p95: x.v[2] }; });
    const turn = []; for (let a = 0; a < 5; a++) for (let d = 0; d < 6; d++) { const x = H('turn', a * 6 + d, [0.5, 0.9]); turn.push({ from: a === 4 ? '6 or more' : (a + 2) + ' to ' + (a + 3), degrees: ['0-20', '20-45', '45-70', '70-110', '110-150', '150-180'][d], n: x.n, median: x.v[0], 'the best tenth': x.v[1] }); }
    const curve = (k, K2) => Array.from({ length: K2 }, (_, i) => { const x = H(k, i + 1, [0.5, 0.9]); return { after: +((i + 1) * 0.2).toFixed(1), n: x.n, median: x.v[0], 'the best tenth': x.v[1] }; });
    B[w === 'without it' ? 'free' : 'ball'] = { 'speed, m/s': { n: sp.n, median: sp.v[0], p95: sp.v[1], p99: sp.v[2], 'p99.9': sp.v[3] }, 'speed after a standing start, m/s, by seconds': curve('start', 6), 'speed lost when braking from 5.5 m/s or more, m/s, by seconds': curve('stop', 7), 'speeding up in a straight line, m/s each s, by speed': by('gain'), 'braking in a straight line, m/s each s, by speed': by('brake'),
      'bending the run at 4 m/s or more, sideways, m/s each s': { n: bend.n, median: bend.v[0], p90: bend.v[1], p95: bend.v[2] }, 'the lowest share of his speed within 0.6 s of a turn, by speed and degrees': turn }; }
  return B;
}
// the few numbers a simple court asks for, each taken from those measurements by the rule beside it
function body(G, B) { const one = b => ({ top: b['speed, m/s'].p99, accel: +(b['speed after a standing start, m/s, by seconds'][0]['the best tenth'] / 0.2).toFixed(1), decel: b['braking in a straight line, m/s each s, by speed'][5].median, turn: b['bending the run at 4 m/s or more, sideways, m/s each s'].p95 });
  const can = (k, w) => { const v = [], n = []; for (let c = 0; c < SPEEDS.length - 1; c++) { const x = histQ(G, `${k}|${w}|${c}`, [0.95]); v.push(x.v[0]); n.push(x.n); } if (Math.max(...n) < MIN) return null; for (const s of [1, -1]) for (let c = s > 0 ? 1 : SPEEDS.length - 3; c >= 0 && c < v.length; c += s) if (n[c] < MIN && n[c - s] >= MIN) { v[c] = v[c - s]; n[c] = n[c - s]; } return { edges: SPEEDS, v, n }; };   // what legs can do, by speed (M135): 95 in 100 are gentler; a speed with under 100 cases takes its neighbour's
  const brake = { free: can('can brake', 'free'), ball: can('can brake', 'ball'), held: can('can brake', 'held') }, bend = { free: can('can bend', 'free'), ball: can('can bend', 'ball') };
  return { radius: +(spread(G, 'the two nearest men on the floor, middle to middle (m)').p5 / 2).toFixed(2), reach: spread(G, 'a pass caught or stolen: the ball from his middle (m)').p95, free: one(B.free), ball: one(B.ball), ...(Object.values({ ...brake, ...bend }).every(x => x) ? { brake, bend } : {}),
    from: 'brake and bend (M135; they take the place of decel and turn, which stay for a reader that knows only those): by his speed, m/s each s over a tenth of a second, both feet down, nobody within 1 m of him (held: whoever is near). brake: of the moments of a man who is stopping (under half his speed within 0.4 s), 95 in 100 are gentler. bend: sideways, while he does not slow, the same. top: 99 in 100 of his moments are slower. accel: the speed the best tenth of standing starts have after 0.2 s, over 0.2 s. decel: the median braking from 5 to 6 m/s. turn: 95 in 100 bends at 4 m/s or more are gentler. radius: half the distance of the two nearest men on the floor, the 5th in 100. reach: how far the ball is from his middle at a catch, the 95th in 100. The whole measurements: bodies.' }; }
function ballNums(G) { const c = spread(G, 'chest pass: speed over the floor (m/s)'), t = spread(G, 'ball poked away: its speed over the floor, the next fifth of a second (m/s)'); const bo = spread(G, 'bounce pass: speed over the floor (m/s)'); return { pace: [c.p5, c.p95], bounce: [bo.p5, bo.p95], range: spread(G, 'pass caught: how far it was aimed (m)').max, roll: spread(G, 'ball poked away and still loose 1.2 s on: speed lost a second (m/s each s)').p50, tip: [t.p5, t.p95],
  from: 'pace: chest passes over the floor, the 5th and the 95th in 100 (the game throws at one speed, 13 m/s). bounce: bounce passes, the same (M135). range: the longest pass caught. roll: the median of the poked balls still loose 1.2 s later, bounces and what they ran into included. tip: a poked ball over the fifth of a second after, the 5th and the 95th in 100.' }; }

// ---- the folder ----
function files(dirs, lo, hi) { const T = new Map(), L = new Map(), walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) { walk(f); continue; } const m = /^game-5v5-(\d+)\.(tsv|txt)(\.gz)?$/.exec(e.name); if (m && +m[1] >= lo && +m[1] <= hi) (m[2] === 'tsv' ? T : L).set(+m[1], f); } }; dirs.forEach(walk); return [...T.keys()].filter(s => L.has(s)).sort((a, b) => a - b).map(s => [s, T.get(s), L.get(s)]); }
const train = g => Math.floor((g.seed - 1) / 4) % 10 < 7;   // 70%: by seed in fours, so that each half has the night's four explore settings alike

async function main() {
  const av = process.argv.slice(2), arg = (k, d) => { const i = av.indexOf(k); return i >= 0 ? av[i + 1] : d; }, VAL = ['--seeds', '--jobs', '--out', '--judge', '--into', '--only', '--level'], dirs = av.filter((a, i) => !a.startsWith('--') && !VAL.includes(av[i - 1]));
  if (!dirs.length) { console.error('usage: node tools/court/measure.js <folder> [<folder> ...] [--seeds 1-1600] [--jobs 2] [--out FILE | --judge FILE]'); process.exit(2); }
  const [lo, hi] = arg('--seeds', '1-999999').split('-').map(Number), F = files(dirs, lo, hi), jobs = +arg('--jobs', 2); if (!F.length) { console.error('no game there with both its track and its log'); process.exit(2); }
  const G = new Array(F.length); let at = 0;
  await Promise.all(Array.from({ length: Math.min(jobs, F.length) }, () => new Promise((ok, no) => { const w = new WT.Worker(__filename, { workerData: 'court' }), go = () => { if (at >= F.length) { w.terminate(); ok(); return; } const i = at++; w.postMessage([i, F[i][1], F[i][2]]); }; w.on('message', ([i, g]) => { G[i] = g; go(); }); w.on('error', e => no(e)); go(); })));
  const T = G.filter(train), E = G.filter(g => !train(g)), sum = f => G.reduce((a, g) => a + f(g), 0), tot = k => { const a = {}; for (const g of G) for (const x in g[k]) a[x] = (a[x] || 0) + g[k][x]; return Object.fromEntries(Object.entries(a).sort()); };
  console.log(`${G.length} games (seeds ${G[0].seed} to ${G[G.length - 1].seed})`);
  console.log(`A game minute: ${(sum(g => g.poss) / sum(g => g.min)).toFixed(2)} possessions, ${(sum(g => g.pts) / sum(g => g.min)).toFixed(2)} points. A possession: ${(sum(g => g.pts) / sum(g => g.poss)).toFixed(3)} points, ${(sum(g => g.shots) / sum(g => g.poss)).toFixed(3)} shots. (The night's summary, 5,295 games: 8.07 and 8.34 a minute; 1.033 and 0.760.)`);
  console.log('Left out or odd: ' + JSON.stringify(tot('left')) + '\nReading: ' + JSON.stringify(tot('bad')));
  const JF = arg('--judge', null);
  if (JF) { const num = JSON.parse(fs.readFileSync(JF, 'utf8')), P = Object.fromEntries(num.tables.map(t => [t.name, t.p])), [a, b] = num.about.seeds; if (G.some(g => g.seed >= a && g.seed <= b)) console.log(`NOTE: some of these games are among those it was made from (seeds ${a} to ${b})`);
    console.log('Judged on all of these games:'); let ok = true; for (const [k, o] of LINES) ok = printJudge(k, o, P, G).ok && ok; console.log('The rest of the odds:'); for (const [k, o] of MORE) printJudge(k, o, P, G); process.exit(ok ? 0 : 1); }
  if (E.length) {
    console.log(`\nLine 1: made from ${T.length} games, judged on the other ${E.length}`); const FT = {}, FP = {}; for (const k of NAMES) { FT[k] = fit(k, sumC(T, k)); FP[k] = FT[k].p; } for (const [k, o] of LINES) printJudge(k, o, FP, E);
    console.log('The rest of the odds, the same way:'); for (const [k, o] of MORE) printJudge(k, o, FP, E);
    console.log('\nLine 2: better than always saying the average (share of the squared error gone), on the judged games; then with the outcomes shuffled before the tables are made (20 shuffles: mean, best)');
    for (const [[k], o] of [...MORE, ...LINES.slice(1)].filter(x => x[0].length === 1)) { const TK = DEF[k], NT = sumC(T, k), NE = sumC(E, k); let y = 0, w = 0; for (let c = 0; c < TK.cells; c++) { y += NT[c * TK.k + o]; w += cases(k, NT, c); } const avg = TK.hz ? 1 - Math.exp(-y / (w / 5)) : y / w, S = []; for (let s = 1; s <= 20; s++) S.push(skill(k, o, fit(k, shuffled(k, NT, s)).p, NE, avg)); console.log(`  ${k}: "${TK.outcomes[o]}" ${(100 * skill(k, o, FT[k].p, NE, avg)).toFixed(2)}%; shuffled ${(100 * S.reduce((a, b) => a + b, 0) / S.length).toFixed(2)}%, best ${(100 * Math.max(...S)).toFixed(2)}%`); }
    console.log('\nThe same odds by how often the bots tried another choice (explore): predicted and real, all judged games'); for (const [ks, o] of LINES) { const hz = DEF[ks[0]].hz, L = []; for (const x of [...new Set(E.map(g => g.explore))].sort()) { const N = sumAll(ks, E.filter(g => g.explore === x)); let e = 0, y = 0, w = 0; for (const k of ks) for (let c = 0; c < DEF[k].cells; c++) { const m = cases(k, N[k], c), p = FP[k][c * DEF[k].k + o]; w += m; y += N[k][c * DEF[k].k + o]; e += hz ? -Math.log(1 - p) * m : p * m; } L.push(`${x}: ${hz ? pc(1 - Math.exp(-e / w)) + ' ' + pc(1 - Math.exp(-y / (w / 5))) : pc(e / w) + ' ' + pc(y / w)} (${Math.round(w)})`); } console.log(`  ${ks.join(' + ')}: ${L.join('; ')}`); }
  }
  // the file: odds from all the games
  const r4 = x => Math.round(x * 1e4) / 1e4, tables = NAMES.map(k => { const D = DEF[k], N = sumC(G, k), f = fit(k, N), p = []; for (let c = 0; c < D.cells; c++) { const v = []; for (let o = 0; o < D.k; o++) v.push(r4(f.p[c * D.k + o])); const i = v.indexOf(Math.max(...v)); v[i] = r4(v[i] + 1 - v.reduce((a, b) => a + b, 0)); p.push(...v); }
    return { name: k, of: D.of, ...(D.per ? { per: D.per } : {}), outcomes: D.outcomes, ...(D.outcomeEdges ? { outcomeEdges: D.outcomeEdges } : {}), axes: D.axes, p, n: f.n.map(Math.round), pooled: f.pooled.map(Math.round) }; });
  const qs = [...new Set(G.flatMap(g => Object.keys(g.q)))].sort(), all = G.flatMap(g => g.starts), r = rnd(2000), pick = []; { const I = all.map((_, i) => i); for (let i = 0; i < Math.min(2000, I.length); i++) { const j = i + Math.floor(r() * (I.length - i)); [I[i], I[j]] = [I[j], I[i]]; pick.push(I[i]); } pick.sort((a, b) => a - b); }
  const about = { what: 'What really happens in ZBall 5v5, read from recorded games by tools/court/measure.js (M118). Facts and counts only; no code of the game in it.', seeds: [G[0].seed, G[G.length - 1].seed], commit: G[0].commit, players: 'ten alike, 75 overall, 1.98 m: every number holds for them only',
    form: 'as in tools/court/example.py (M119). p: the odds, flat, the last axis fastest, the outcomes last, adding up to 1 a cell. n: the real cases in that cell alone (dribble, pickup: fifths of a second). pooled: 0, or how many cases its odds really come from, when it had under ' + MIN + ' and was joined to neighbours (or took one in). n 0: never seen, its odds are borrowed. An axis has one edge more than cells; a value beyond an end belongs to the end cell.',
    facts: FACTS, court: 'metres and seconds; 28 x 15, middle at 0,0, x along it; rims at x +12.42 and -12.42; home attacks +x', 'left out': 'shots from behind the board (beyond x 12.80): M111. Not looked at: tiredness, and how long a man has held the ball.', 'left out, cases': tot('left') };
  const INTO = arg('--into', null);
  if (INTO) { const only = arg('--only', NAMES.join(',') + ',body,high').split(','), old = JSON.parse(fs.readFileSync(INTO, 'utf8')), src = fs.readFileSync(INTO, 'utf8'), by = `${G.length} games, seeds ${G[0].seed} to ${G[G.length - 1].seed}, ${G[0].commit}`; for (const k of only) if (k !== 'body' && k !== 'high' && !DEF[k]) { console.error('no table ' + k); process.exit(2); }
    const L = old.tables.slice();
    for (const k of arg('--level', '').split(',').filter(Boolean)) { const i = L.findIndex(x => x.name === k), x = L[i], D = DEF[k], K = D.k, N = sumC(G, k); if (!x || D.hz || x.p.length !== N.length) { console.error('cannot level ' + k + ': not in the file in this form'); process.exit(2); }
      const m = new Float64Array(K).fill(1), seen = new Float64Array(K), q = c => { const v = []; let s = 0; for (let o = 0; o < K; o++) s += v[o] = x.p[c * K + o] * m[o]; return v.map(y => y / (s || 1)); }; for (let c = 0; c < D.cells; c++) for (let o = 0; o < K; o++) seen[o] += N[c * K + o];
      for (let r = 0; r < 500; r++) { const e = new Float64Array(K); for (let c = 0; c < D.cells; c++) { const w = cases(k, N, c); if (w) q(c).forEach((y, o) => e[o] += y * w); } for (let o = 0; o < K; o++) if (e[o] > 0 && seen[o] > 0) m[o] *= seen[o] / e[o]; const z = m[K - 1]; for (let o = 0; o < K; o++) m[o] /= z; }
      const p = []; for (let c = 0; c < D.cells; c++) { const v = q(c).map(y => Math.round(y * 1e4) / 1e4), j = v.indexOf(Math.max(...v)); v[j] = Math.round((v[j] + 1 - v.reduce((a, b) => a + b, 0)) * 1e4) / 1e4; p.push(...v); }
      const w = Array.from(seen).reduce((a, b) => a + b, 0); console.log(`  ${k}: level from ${w} cases: ${D.outcomes.map((o, j) => o + ' x ' + m[j].toFixed(2)).join(', ')} (against the last)`); L[i] = { ...x, p, level: `the shape from the games in about, each outcome as often as in ${w} cases of ${by}` }; }
    for (const t of tables) if (only.includes(t.name)) { const i = L.findIndex(x => x.name === t.name), x = { ...t, read: by }; if (i >= 0) L[i] = x; else L.push(x); }
    const a = src.indexOf('"tables": ['), z = src.indexOf('\n],', a), b0 = src.indexOf('\n"body": ') + 1, b1 = src.indexOf('\n"ball": {', b0) + 1; let s = src.slice(0, a) + '"tables": [\n' + L.map(t => JSON.stringify(t)).join(',\n') + src.slice(z);
    if (only.includes('body')) s = s.slice(0, b0) + '"body": ' + JSON.stringify({ ...body(G, bodies(G)), read: by }, null, 1) + ',\n' + s.slice(b1);
    const w = JSON.stringify({ ...way(G), read: by }); s = /\n"way": .*\n/.test(s) ? s.replace(/\n"way": .*\n/, () => '\n"way": ' + w + ',\n') : s.replace('\n"tables": [', () => '\n"way": ' + w + ',\n"tables": [');
    if (only.includes('high')) { const h = JSON.stringify({ read: by, ...HIGH.sum(G.map(g => g.high), G[0].kit) }); s = /\n"high": .*\n/.test(s) ? s.replace(/\n"high": .*\n/, () => '\n"high": ' + h + ',\n') : s.replace('\n"tables": [', () => '\n"high": ' + h + ',\n"tables": ['); }   // M138: height
    JSON.parse(s); const O = arg('--out', INTO); fs.writeFileSync(O, s); console.log(`\n${O}: ${only.join(', ')} and way from ${by}; the rest as it was`); for (const t of tables) if (only.includes(t.name)) console.log(`  ${t.name}: ${t.n.length} cells, ${t.pooled.filter(x => x).length} pooled (${t.n.filter(x => !x).length} never seen), ${t.n.reduce((a, b) => a + b, 0)} cases`); return; }
  const J = JSON.stringify, B = bodies(G), lines = o => '{\n' + Object.entries(o).map(([k, v]) => J(k) + ': ' + (Array.isArray(v) && typeof v[0] === 'object' ? '[\n  ' + v.map(x => J(x)).join(',\n  ') + ']' : J(v))).join(',\n') + '\n}';
  const txt = '{\n"madeUp": false,\n"games": ' + G.length + ',\n"about": ' + J(about, null, 1) + ',\n"body": ' + J(body(G, B), null, 1) + ',\n"ball": ' + J(ballNums(G), null, 1) + ',\n"way": ' + J(way(G)) + ',\n"tables": [\n' + tables.map(t => J(t)).join(',\n') + '\n],\n"spreads": ' + lines(Object.fromEntries(qs.map(k => [k, spread(G, k)]))) + ',\n"bodies": {"free": ' + lines(B.free) + ',\n"ball": ' + lines(B.ball) + '},\n"startsOf": ' + all.length + ',\n"starts": [\n' + pick.map(i => J(all[i])).join(',\n') + '\n]\n}\n';
  const O = arg('--out', path.join(__dirname, 'numbers.json')); fs.writeFileSync(O, txt); console.log(`\n${O}: ${(txt.length / 1024).toFixed(0)} KB, ${tables.length} tables, sha256 ${require('crypto').createHash('sha256').update(txt).digest('hex').slice(0, 16)}`);
  for (const t of tables) console.log(`  ${t.name}: ${t.n.length} cells, ${t.pooled.filter(x => x).length} pooled (${t.n.filter(x => !x).length} never seen), ${t.n.reduce((a, b) => a + b, 0)} cases`);
}
if (require.main !== module && WT.workerData !== 'court') module.exports = { aimed, events, track, full, SEATS, readZ, files, RIM, BOARD, HAND };
else if (WT.isMainThread) main().catch(e => { console.error(e); process.exit(1); });
else if (WT.workerData === 'court') WT.parentPort.on('message', ([i, t, l]) => { const g = game(readZ(t), readZ(l)); WT.parentPort.postMessage([i, g]); });
