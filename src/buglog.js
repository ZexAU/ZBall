// buglog.js: THE BUG LOG. A recorder that is always on, so a glitch can be read afterwards instead of guessed at
// (docs/bug-log.md says how to read a file). About 60 times a second it writes one row: every player's role,
// controller, position, speed and speed cap, stance, crouch, heights (build, capsule, the drawn model) and the input
// driving them, plus the ball, the local pad and the online link. It keeps the last 60 s. Changes (a role, a controller,
// a height, a setting, possession) are also noted as events, so they can be found without scanning rows.
//
// MARK: the touchpad click or both sticks clicked in (N on the keyboard) tags the moment a glitch happens. Five seconds
// later the 25 s before the mark and those 5 s after are set aside, so the moment is kept however long play goes on.
// EXPORT: the game menu, the session log (L) and the online panel each have Export bug log (Shift+N too): one
// file (JSON, gzipped) with the marked moments and the last 60 s.
//
// ONLINE it records on both screens. The host also sends its newest row with each snapshot, so the guest's file holds
// what the host's game said (hostRows) beside what the guest's screen drew (rows). A mark on one screen marks both.
//
// It only reads the game: no Math.random, no session log lines from the frame, and nothing in the physics step calls
// it, so the headless sim and the regression baseline are untouched. Rows are not written while the game is paused.
'use strict';

const BUG = { hz: 60, secs: 60, before: 25, after: 5, maxClips: 4, maxEvents: 3000 };
const BUG_IDS = ['h1', 'a1', 'h2', 'a2'];   // the players in src/players.js order: home 1 (you), away 1, home 2, away 2
const BUG_G = ['t', 'sim', 'frameMs', 'steps', 'poss', 'ball', 'phase', 'ballX', 'ballY', 'ballZ', 'ballSpeed',
  'netRole', 'netMode', 'netHandler', 'snapN', 'snapAgeMs', 'rttMs', 'padX', 'padY', 'padL2', 'padR2', 'padRsX', 'padRsY', 'padBtn', 'hCaught', 'hDead', 'hPivot'];
const BUG_P = ['on', 'role', 'ctrl', 'x', 'y', 'z', 'yaw', 'speed', 'cap', 'stance', 'l2', 'crouch', 'air',
  'kitH', 'offH', 'defH', 'capsuleH', 'drawnH', 'meshScale', 'inX', 'inY', 'inL2', 'inR2'];
const BUG_COLS = BUG_G.concat(...BUG_IDS.map(id => BUG_P.map(c => id + '.' + c)));
const BUG_NC = BUG_COLS.length, BUG_CAP = BUG.secs * 75;
const BUG_STR = new Set(['poss', 'ball', 'phase', 'netRole', 'netMode', 'netHandler', 'role', 'ctrl', 'stance']);   // columns that hold a word
const BUG_WATCH = new Set(['on', 'kitH', 'offH', 'defH', 'capsuleH', 'drawnH', 'meshScale']);                      // numbers whose change is an event
const BUG_IS_STR = BUG_COLS.map(c => BUG_STR.has(c.split('.').pop())), BUG_IS_WATCH = BUG_COLS.map(c => BUG_WATCH.has(c.split('.').pop()));
const BUG_BTN = ['jump', 'pass', 'shoot', 'lob', 'bounce', 'dribble'];   // padBtn bits 1, 2, 4, 8, 16, 32 (dribble = Circle): pressed since the last row (a press between two rows is kept)

const bug = {
  rows: null, head: 0, count: 0,                                  // a ring of rows, made on the first row (the headless sim never needs it)
  words: [''], wordIx: new Map([['', 0]]),                       // words are kept as numbers in the ring
  hostRows: [],             // guest: the host's rows as they arrived, [arrival time, ...row]
  events: [], marks: [], clips: [], pending: null,
  pad: null, btn: 0, lastT: -1, lastP: null, pT: 0, gapOn: false, padWas: false,
};
const bugNow = () => window.__log.now ? window.__log.now() : performance.now() / 1000;   // the session log's clock, so rows and log lines line up
const bugWord = s => { s = s == null ? '' : String(s); let i = bug.wordIx.get(s); if (i === undefined) { i = bug.words.length; bug.words.push(s); bug.wordIx.set(s, i); } return i; };
const bugNum = v => typeof v === 'number' ? v : v === true ? 1 : v === false ? 0 : NaN;
const bugFmt = v => typeof v === 'number' ? +v.toFixed(3) : v;
function bugEvent(type, msg, t) {
  bug.events.push({ t: +(t === undefined ? bugNow() : t).toFixed(3), type, msg });
  if (bug.events.length > BUG.maxEvents) bug.events.splice(0, bug.events.length - BUG.maxEvents);
}
// the local pad this frame, as sampled (src/loop.js on the host and offline, src/net.js on the guest); passes it on
function bugPad(inp) { bug.pad = inp; if (inp) BUG_BTN.forEach((k, n) => { if (inp[k]) bug.btn |= 1 << n; }); return inp; }

// One player's columns. The bound names (pl, def, mate, ...) are the truth for the players of the current matchup.
function bugPlayer(p, r, o) {
  const role = p.role, att = role === 'att', dfn = role === 'dfn', off = role === 'off';
  const t = p.body.translation();
  const PL = p === CTX.att ? pl : p.o.pl, ST = p === CTX.att ? stance : p.o.stance, D = p === CTX.dfn ? def : p.d.def;
  const M = att ? PL : dfn ? D : off ? (p === CTX.off ? mate : p.f.mate) : p.h;
  const inp = att ? (p === CTX.att ? frameInput : p.o.frameInput) : dfn ? D.input : off ? (p === CTX.off ? CTX.offIn : null) : p === CTX.help ? CTX.helpIn : null;
  const mesh = att ? p.o.mesh && p.o.mesh.body : off ? null : p.d.mesh && p.d.mesh.defBodyMesh;
  r[o] = playerOn(p) ? 1 : 0; r[o + 1] = bugWord(role); r[o + 2] = bugWord(p.ctrl);
  // off the ball and helping, the role's own state has the position (the guest's copy never moves those bodies)
  r[o + 3] = att || dfn ? t.x : bugNum(M.x); r[o + 4] = t.y; r[o + 5] = att || dfn ? t.z : bugNum(M.z); r[o + 6] = bugNum(M.yaw);
  r[o + 7] = Math.hypot(M.vx || 0, M.vz || 0);
  r[o + 8] = off ? NaN : bugNum(M.cap);                                  // the top speed this step allowed (stashed by the step)
  r[o + 9] = bugWord(att ? ST.mode : dfn ? D.stance : off ? '' : M.open === false ? 'stance' : 'open');
  r[o + 10] = att ? +(ST.mode === 'protect') : dfn ? +!!D.stanceOn : off ? 0 : +(M.open === false);
  r[o + 11] = p.anim ? bugNum(p.anim.crouch) : NaN;                      // how deep the drawn body sits (src/anim.js)
  r[o + 12] = att || dfn ? +!M.grounded : 0;
  r[o + 13] = att && p === CTX.att ? P.plHeight : dfn && p === CTX.dfn ? P.defHeight : off ? PL_REF.h : p.kit.def.defHeight || PL_REF.h;   // the height they are meant to be drawn at in this role
  r[o + 14] = bugNum(p.kit.off.plHeight); r[o + 15] = bugNum(p.kit.def.defHeight);
  r[o + 16] = 2 * (p.ph + PR);                                           // the capsule the ball hits
  r[o + 17] = bugNum(p.skel && p.skel.H);                                // the skeleton as last drawn (src/skeleton.js skelDraw)
  r[o + 18] = mesh ? mesh.scale.y : 1;
  r[o + 19] = inp ? bugNum(inp.x) : NaN; r[o + 20] = inp ? bugNum(inp.y) : NaN; r[o + 21] = inp ? +!!inp.protect : NaN; r[o + 22] = inp ? +!!inp.sprint : NaN;
}
function bugSample(t, frameMs, steps) {
  const r = bug.rows || (bug.rows = new Float64Array(BUG_CAP * BUG_NC)), o = bug.head * BUG_NC, was = bug.count ? ((bug.head + BUG_CAP - 1) % BUG_CAP) * BUG_NC : -1;
  const b = ballBody.translation(), v = ballBody.linvel(), pad = bug.pad, guest = net.role === 'guest';
  let i = o;
  r[i++] = t; r[i++] = simTime; r[i++] = frameMs; r[i++] = steps;
  r[i++] = bugWord(roles.pl); r[i++] = bugWord(ctl.state); r[i++] = bugWord(rules.phase);
  r[i++] = b.x; r[i++] = b.y; r[i++] = b.z; r[i++] = guest ? NaN : Math.hypot(v.x, v.y, v.z);
  r[i++] = bugWord(net.role); r[i++] = bugWord(net.role === 'off' ? '' : net.mode); r[i++] = bugWord(net.role === 'off' ? '' : net.handler);
  r[i++] = guest ? (net.rx ? net.rx.n : NaN) : net.role === 'host' ? net.snapSeq : NaN;
  r[i++] = guest && net.rx ? performance.now() - net.rxAt : NaN;
  r[i++] = net.link && net.rtt != null ? net.rtt : NaN;
  if (pad) {
    const rs = pad.rs || { x: 0, y: 0 }; const bits = bug.btn; bug.btn = 0;
    r[i++] = bugNum(pad.x); r[i++] = bugNum(pad.y); r[i++] = +!!pad.protect; r[i++] = +!!pad.sprint; r[i++] = bugNum(rs.x); r[i++] = bugNum(rs.y); r[i++] = bits;
  } else for (let k = 0; k < 7; k++) r[i++] = NaN;
  // the ball handler's hold: a caught ball (Circle starts a dribble), a dead one (no dribble), and the pivot foot (-1 left, 1 right, 0 both down, NaN none)
  r[i++] = guest ? NaN : +!!ctl.caught; r[i++] = guest ? NaN : +!!ctl.dead; r[i++] = guest || !ctl.pivot ? NaN : ctl.pivot.foot;
  for (const p of players) { bugPlayer(p, r, i); i += BUG_P.length; }
  // what changed since the last row: words (roles, controllers, stances, possession) and the watched numbers (heights)
  if (was >= 0) for (let c = 4; c < BUG_NC; c++) {
    const a = r[was + c], n = r[o + c];
    if (BUG_IS_STR[c]) { if (a !== n) bugEvent('change', BUG_COLS[c] + ': ' + (bug.words[a] || '-') + ' → ' + (bug.words[n] || '-'), t); }
    else if (BUG_IS_WATCH[c] && Math.abs(a - n) > 0.004) bugEvent('change', BUG_COLS[c] + ': ' + bugFmt(a) + ' → ' + bugFmt(n), t);
  }
  bug.head = (bug.head + 1) % BUG_CAP; if (bug.count < BUG_CAP) bug.count++;
}
// Twice a second: which settings changed. P also changes when the matchup does (each player's own ratings are loaded
// into it, src/players.js), so a change of possession shows here too.
function bugSettings(t) {
  const last = bug.lastP, now = {}, diff = [];
  for (const k in P) { const v = P[k]; if (v === null || typeof v !== 'object') { now[k] = v; if (last && last[k] !== v) diff.push(k + ' ' + bugFmt(last[k]) + ' → ' + bugFmt(v)); } }
  bug.lastP = now;
  if (diff.length) bugEvent('settings', diff.slice(0, 14).join(', ') + (diff.length > 14 ? ' and ' + (diff.length - 14) + ' more' : ''), t);
}
// the row at ring position k (0 = oldest) as plain values: words back in, numbers rounded, missing as null
function bugRowOut(src, at) {
  const out = new Array(BUG_NC);
  for (let c = 0; c < BUG_NC; c++) { const v = src[at + c]; out[c] = BUG_IS_STR[c] ? bug.words[v] || '' : Number.isFinite(v) ? +v.toFixed(3) : null; }
  return out;
}
// the rows from time t0 on, oldest first, copied out of the ring
function bugCopy(t0) {
  if (!bug.rows) return new Float64Array(0);
  const n = bug.count, start = (bug.head + BUG_CAP - n) % BUG_CAP, out = new Float64Array(n * BUG_NC); let m = 0;
  for (let k = 0; k < n; k++) { const at = ((start + k) % BUG_CAP) * BUG_NC; if (bug.rows[at] < t0) continue; out.set(bug.rows.subarray(at, at + BUG_NC), m * BUG_NC); m++; }
  return out.subarray(0, m * BUG_NC);
}
// HOST: the newest row, for the guest's file (src/net.js sends it with each snapshot)
function bugNetRow() { return bug.count ? bugRowOut(bug.rows, ((bug.head + BUG_CAP - 1) % BUG_CAP) * BUG_NC) : null; }
// GUEST: a host row arrived
function bugNetGot(row) {
  if (!Array.isArray(row)) return;
  bug.hostRows.push([+bugNow().toFixed(3)].concat(row));
  if (bug.hostRows.length > BUG.secs * 32) bug.hostRows.splice(0, bug.hostRows.length - BUG.secs * 32);
}

/* ---------------- marks ---------------- */
// by: 'you', or 'friend' when the other screen marked it (then it is not sent back).
function bugMark(by = 'you') {
  const t = bugNow();
  bug.marks.push({ t: +t.toFixed(3), by });
  bugEvent('mark', 'MARK by ' + by, t);
  log('MARK', 'Moment marked for the bug log' + (by === 'you' ? '' : ' (by your ' + by + ')'));
  if (bug.pending) bug.pending.until = Math.min(t + BUG.after, bug.pending.t0 + 20);   // marks close together share one clip
  else bug.pending = { t0: t, until: t + BUG.after };
  if (by === 'you' && net.link) net.link.send({ k: 'mark' });
  toast(by === 'you' ? 'Marked for the bug log' : 'Your friend marked a moment');
}
const bugSpan = (list, t0, t1) => list.filter(e => e.t >= t0 && e.t <= t1);
const bugLogLines = (t0, t1) => (window.__log.lines ? window.__log.lines() : window.__log.text().split('\n')).filter(l => { const t = parseFloat(l); return t >= t0 && t <= t1; });
function bugClip() {
  const p = bug.pending, t0 = p.t0 - BUG.before, t1 = bugNow(); bug.pending = null;
  bug.clips.push({ name: 'mark', t0, t1, marks: bugSpan(bug.marks, t0, t1), raw: bugCopy(t0),
    hostRows: bug.hostRows.filter(r => r[0] >= t0), events: bugSpan(bug.events, t0, t1), log: bugLogLines(t0, t1) });
  if (bug.clips.length > BUG.maxClips) bug.clips.shift();
}

/* ---------------- once a frame (src/loop.js) ---------------- */
function bugFrame(dt, steps) {
  // the mark buttons: the touchpad click (17), or both sticks clicked in together (10 + 11)
  let down = false;
  for (const g of navigator.getGamepads ? navigator.getGamepads() : []) {
    if (!g || !g.connected) continue;
    const b = i => !!(g.buttons[i] && g.buttons[i].pressed);
    if (b(17) || (b(10) && b(11))) down = true;
  }
  if (down && !bug.padWas) bugMark();
  bug.padWas = down;
  const t = bugNow();
  if (bug.pending && t >= bug.pending.until) bugClip();
  if (gameMenu.open || (typeof statsView !== 'undefined' && statsView.open)) return;   // paused: nothing to record
  if (net.role === 'guest' && net.rx) {   // the host's snapshots stopped coming for a moment
    const late = performance.now() - net.rxAt > 250;
    if (late && !bug.gapOn) bugEvent('net', 'No snapshot for 250 ms (last was ' + net.rx.n + ')', t);
    if (!late && bug.gapOn) bugEvent('net', 'Snapshots are back (' + net.rx.n + ')', t);
    bug.gapOn = late;
  }
  if (t - bug.lastT < 1 / BUG.hz - 0.004) return;
  bug.lastT = t;
  bugSample(t, dt * 1000, steps);
  if (t - bug.pT >= 0.5) { bug.pT = t; bugSettings(t); }
}

/* ---------------- export ---------------- */
function bugSegment(name, t0, t1, raw, hostRows, events, logLines, marks) {
  const rows = []; for (let at = 0; at < raw.length; at += BUG_NC) rows.push(bugRowOut(raw, at));
  return { name, from: +t0.toFixed(3), to: +t1.toFixed(3), marks, events, log: logLines, rows, hostRows };
}
function bugData() {
  const t1 = bugNow(), t0 = t1 - BUG.secs;
  const segments = bug.clips.map((c, i) => bugSegment('mark ' + (i + 1), c.t0, c.t1, c.raw, c.hostRows, c.events, c.log, c.marks));
  segments.push(bugSegment('last ' + BUG.secs + ' s', t0, t1, bugCopy(t0), bug.hostRows.filter(r => r[0] >= t0), bugSpan(bug.events, t0, t1), bugLogLines(t0, t1), bugSpan(bug.marks, t0, t1)));
  return {
    zballBugLog: 1, readme: 'How to read this: docs/bug-log.md in the ZBall repo, or run node tools/buglog.js <this file>.',
    exported: new Date().toISOString(), clock: +t1.toFixed(3), page: typeof location !== 'undefined' ? location.host + location.pathname : '', userAgent: navigator.userAgent,
    net: { role: net.role, mode: net.mode, handler: net.handler, linked: !!net.link, rttMs: net.rtt == null ? null : Math.round(net.rtt), snapshots: net.role === 'guest' ? (net.rx ? net.rx.n : 0) : net.snapSeq },
    game: { teamSize: twoOn() ? 2 : 1, rules: P.rulesMode, watchBots: watch.on, camera: camMode, bodyView: VIEW.body, localPlayer: (localPlayer() || {}).id || null },
    players: players.map((p, i) => ({ col: BUG_IDS[i], id: p.id, team: p.team, name: p.name, ctrl: p.ctrl, role: p.role, on: playerOn(p), kit: p.kit })),
    marks: bug.marks, cols: BUG_COLS, hostRowCols: ['rxT'].concat(BUG_COLS), padBtnBits: BUG_BTN,
    segments, settings: Object.assign({}, P),
  };
}
// The file is gzipped where the browser can (rows of numbers shrink about tenfold); tools/buglog.js reads both.
async function bugExport() {
  const d = bugData(), z = n => String(n).padStart(2, '0'), now = new Date();
  let name = 'zball-buglog-' + now.getFullYear() + z(now.getMonth() + 1) + z(now.getDate()) + '-' + z(now.getHours()) + z(now.getMinutes()) + z(now.getSeconds()) + (net.role === 'off' ? '' : '-' + net.role) + '.json';
  let blob = new Blob([JSON.stringify(d)], { type: 'application/json' });
  const done = () => {
    const n = d.segments.reduce((s, g) => s + g.rows.length, 0);
    log('MARK', 'Bug log exported: ' + name + ' (' + d.segments.length + ' part' + (d.segments.length === 1 ? '' : 's') + ', ' + n + ' rows, ' + bug.marks.length + ' mark' + (bug.marks.length === 1 ? '' : 's') + ')');
    toast('Bug log saved: send the file in the chat');
    return name;
  };
  // The claude.ai play link runs in a frame that refuses a page's own downloads: there the file goes through the
  // platform's downloads capability, which asks you to confirm and takes plain .json (not .gz).
  if (window.claude && typeof window.claude.use === 'function') {
    const dl = await Promise.race([window.claude.use('downloads'), new Promise(ok => setTimeout(() => ok(null), 5000))]).catch(() => null);
    if (dl) {
      try { await dl.save({ filename: name, data: blob }); return done(); }
      catch (e) { log('MARK', 'Bug log not saved: ' + (e && (e.code || e.message) || e)); toast(e && e.code === 'declined' ? 'Bug log not saved' : 'Could not save here: export from the GitHub Pages site'); return null; }
    }
  }
  if (typeof CompressionStream === 'function') {
    try { blob = await new Response(blob.stream().pipeThrough(new CompressionStream('gzip'))).blob(); blob = new Blob([blob], { type: 'application/gzip' }); name += '.gz'; } catch (e) {}
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  return done();
}
window.__buglog = { data: bugData, mark: bugMark, export: bugExport, state: bug };

// N marks, Shift+N exports. Not while typing in a box (chat, room code, sliders, the log).
addEventListener('keydown', e => {
  if (e.code !== 'KeyN' || e.repeat || (e.target && e.target.closest && e.target.closest('.lil-gui, #logp, input, textarea'))) return;
  if (e.shiftKey) bugExport(); else bugMark();
});
{ const b = $('logexport'); if (b && b.addEventListener) b.addEventListener('click', () => { bugExport(); canvas.focus(); }); }
